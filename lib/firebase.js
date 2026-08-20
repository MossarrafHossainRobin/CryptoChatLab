"use client";

import { initializeApp, getApps, getApp } from "firebase/app";
import { getAnalytics, isSupported } from "firebase/analytics";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  setPersistence,
  browserLocalPersistence,
} from "firebase/auth";
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  serverTimestamp,
  writeBatch,
  arrayUnion,
  increment,
} from "firebase/firestore";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);
const db = getFirestore(app);
const googleProvider = new GoogleAuthProvider();

// Configure Google provider
googleProvider.setCustomParameters({ prompt: "select_account" });

// Initialize Analytics only on client and if supported
let analytics = null;
if (typeof window !== "undefined") {
  isSupported().then((supported) => {
    if (supported) analytics = getAnalytics(app);
  });
}

// Set auth persistence
if (typeof window !== "undefined") {
  setPersistence(auth, browserLocalPersistence).catch(() => {});
}

// Toggle this to true to temporarily stop all Firestore writes
const DISABLE_FIRESTORE_WRITES = false;

export function getFirebaseSetupMessage(error) {
  const message = String(error?.message || "");
  if (message.includes("Database '(default)' not found"))
    return "Create the (default) Cloud Firestore database in Firebase Console.";
  if (error?.code === "permission-denied")
    return "Firestore permissions blocked this action. Publish the rules included in SETUP.md.";
  return message || "Firestore is temporarily unavailable.";
}

// Check if document exists
async function documentExists(collectionName, docId) {
  const ref = doc(db, collectionName, docId);
  const snap = await getDoc(ref);
  return snap.exists();
}

/**
 * Initialize user workspace only once.
 * Uses a batch write and an existence check to prevent duplicate writes.
 */
export async function initializeUserWorkspace(user) {
  if (!user?.uid) return { ready: false, message: "User is not signed in." };
  if (DISABLE_FIRESTORE_WRITES) return { ready: true, message: "" };

  try {
    const userRef = doc(db, "users", user.uid);
    const userSnap = await getDoc(userRef);
    const userData = userSnap.exists() ? userSnap.data() : null;

    // Already initialized? skip
    if (userData?.workspaceInitialized) {
      return { ready: true, message: "" };
    }

    const profile = {
      uid: user.uid,
      displayName: user.displayName || user.email?.split("@")[0] || "Learner",
      email: user.email || "",
      photoURL: user.photoURL || "",
      role: "student",
      provider: user.providerData?.[0]?.providerId || "password",
      updatedAt: serverTimestamp(),
      workspaceInitialized: true,
    };

    const batch = writeBatch(db);

    // Update user document with workspace flag
    batch.set(userRef, profile, { merge: true });

    // Create presence doc only if not already existing (avoid overwrite)
    const presenceRef = doc(db, "presence", user.uid);
    batch.set(presenceRef, {
      uid: user.uid,
      state: "online",
      lastActiveAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    }, { merge: true });

    // Create userStates doc
    const stateRef = doc(db, "userStates", user.uid);
    batch.set(stateRef, {
      selectedAlgorithm: "caesar",
      completedChallenges: [],
      progress: {},
      theme: "green",
      initializedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    }, { merge: true });

    await batch.commit();
    return { ready: true, message: "" };
  } catch (error) {
    return { ready: false, message: getFirebaseSetupMessage(error), error };
  }
}

/**
 * Update user presence only on explicit sign-in/out.
 */
export async function updateUserPresence(uid, isOnline) {
  if (!uid || DISABLE_FIRESTORE_WRITES) return;
  try {
    const presenceRef = doc(db, "presence", uid);
    await setDoc(presenceRef, {
      uid,
      state: isOnline ? "online" : "offline",
      lastActiveAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    }, { merge: true });
  } catch (error) {
    console.error("Error updating presence:", error);
  }
}

/**
 * Authentication functions
 */
export async function signInWithGoogle() {
  const result = await signInWithPopup(auth, googleProvider);
  await initializeUserWorkspace(result.user);
  await updateUserPresence(result.user.uid, true);
  return result.user;
}

export async function signUpWithEmail(email, password, name) {
  const result = await createUserWithEmailAndPassword(auth, email, password);
  await initializeUserWorkspace(result.user);
  await updateUserPresence(result.user.uid, true);
  return result.user;
}

export async function signInWithEmail(email, password) {
  const result = await signInWithEmailAndPassword(auth, email, password);
  await updateUserPresence(result.user.uid, true);
  return result.user;
}

export async function logoutUser() {
  if (auth.currentUser) {
    await updateUserPresence(auth.currentUser.uid, false);
  }
  await signOut(auth);
}

// ============================================================
//  NEW: Progress & Points Functions
// ============================================================

/**
 * Fetch user progress (points, completed algorithms)
 */
export async function getUserProgress(uid) {
  if (!uid) return { points: 0, completedAlgorithms: [] };
  try {
    const stateRef = doc(db, "userStates", uid);
    const stateSnap = await getDoc(stateRef);
    if (stateSnap.exists()) {
      return {
        points: stateSnap.data().points || 0,
        completedAlgorithms: stateSnap.data().completedAlgorithms || [],
      };
    }
    return { points: 0, completedAlgorithms: [] };
  } catch (error) {
    console.error("Error fetching user progress:", error);
    return { points: 0, completedAlgorithms: [] };
  }
}

/**
 * Mark an algorithm as completed and award points.
 * Prevents duplicate completion.
 */
export async function completeAlgorithm(uid, algorithmId, pointsAward = 10) {
  if (!uid || !algorithmId || DISABLE_FIRESTORE_WRITES) {
    return { success: false, message: "Invalid parameters or writes disabled." };
  }
  try {
    const stateRef = doc(db, "userStates", uid);
    const stateSnap = await getDoc(stateRef);
    if (!stateSnap.exists()) {
      // If userStates doesn't exist, create it with initial completion
      await setDoc(stateRef, {
        points: pointsAward,
        completedAlgorithms: [algorithmId],
        updatedAt: serverTimestamp(),
      }, { merge: true });
      return { success: true, message: "Progress saved." };
    }

    const data = stateSnap.data();
    const completedAlgorithms = data.completedAlgorithms || [];
    if (completedAlgorithms.includes(algorithmId)) {
      return { success: false, message: "Already completed." };
    }

    await updateDoc(stateRef, {
      points: increment(pointsAward),
      completedAlgorithms: arrayUnion(algorithmId),
      updatedAt: serverTimestamp(),
    });
    return { success: true, message: "Points awarded." };
  } catch (error) {
    console.error("Error completing algorithm:", error);
    return { success: false, message: getFirebaseSetupMessage(error) };
  }
}

/**
 * Get total points for a user (convenience)
 */
export async function getUserPoints(uid) {
  const progress = await getUserProgress(uid);
  return progress.points;
}

export { app, auth, db, googleProvider, analytics };