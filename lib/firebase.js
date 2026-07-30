"use client";

import { getApp, getApps, initializeApp } from "firebase/app";
import {
  browserLocalPersistence,
  getAuth,
  setPersistence,
} from "firebase/auth";
import {
  doc,
  getFirestore,
  serverTimestamp,
  setDoc,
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

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);

if (typeof window !== "undefined") {
  setPersistence(auth, browserLocalPersistence).catch(() => {});
}

export function getFirebaseSetupMessage(error) {
  const message = String(error?.message || "");

  if (message.includes("Database '(default)' not found")) {
    return "Create the (default) Cloud Firestore database in Firebase Console.";
  }

  if (error?.code === "permission-denied") {
    return "Firestore permissions blocked this action. Publish the rules included in SETUP.md.";
  }

  return message || "Firestore is temporarily unavailable.";
}

export async function initializeUserWorkspace(user) {
  if (!user?.uid) {
    return { ready: false, message: "User is not signed in." };
  }

  const profile = {
    uid: user.uid,
    displayName:
      user.displayName ||
      user.email?.split("@")[0] ||
      "Learner",
    email: user.email || "",
    photoURL: user.photoURL || "",
    role: "student",
    provider: user.providerData?.[0]?.providerId || "password",
    lastLoginAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await Promise.all([
      setDoc(doc(db, "users", user.uid), profile, { merge: true }),

      setDoc(
        doc(db, "presence", user.uid),
        {
          uid: user.uid,
          state: "online",
          lastActiveAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      ),

      setDoc(
        doc(db, "userStates", user.uid),
        {
          selectedAlgorithm: "caesar",
          completedChallenges: [],
          progress: {},
          theme: "green",
          initializedAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      ),
    ]);

    return {
      ready: true,
      message: "",
    };
  } catch (error) {
    return {
      ready: false,
      message: getFirebaseSetupMessage(error),
      error,
    };
  }
}

export default app;