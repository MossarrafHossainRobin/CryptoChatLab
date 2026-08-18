"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  browserLocalPersistence,
  browserSessionPersistence,
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  onAuthStateChanged,
  sendPasswordResetEmail,
  setPersistence,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut as firebaseSignOut,
  updateProfile,
} from "firebase/auth";

import {
  doc,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";

import {
  auth,
  db,
  initializeUserWorkspace,
} from "@/lib/firebase";

import {
  SESSION_DAYS,
} from "@/lib/constants";

const AuthContext =
  createContext(null);

const EXPIRY_KEY =
  "cryptochat.session.expiresAt";

const workspaceInitialized =
  new Set();

function sixMonthsFromNow() {
  return (
    Date.now() +
    SESSION_DAYS *
      24 *
      60 *
      60 *
      1000
  );
}

async function upsertUser(
  user,
  extra = {}
) {
  if (!user) {
    return;
  }

  await setDoc(
    doc(
      db,
      "users",
      user.uid
    ),
    {
      uid:
        user.uid,

      displayName:
        user.displayName ||
        extra.displayName ||
        user.email?.split(
          "@"
        )[0] ||
        "Learner",

      email:
        user.email || "",

      photoURL:
        user.photoURL || "",

      role:
        "student",

      provider:
        user.providerData?.[0]
          ?.providerId ||
        "password",

      lastLoginAt:
        serverTimestamp(),

      updatedAt:
        serverTimestamp(),

      ...extra,
    },
    {
      merge: true,
    }
  );
}

async function initializeWorkspaceOnce(
  user
) {
  if (
    !user?.uid ||
    workspaceInitialized.has(
      user.uid
    )
  ) {
    return;
  }

  workspaceInitialized.add(
    user.uid
  );

  try {
    await initializeUserWorkspace(
      user
    );
  } catch (error) {
    workspaceInitialized.delete(
      user.uid
    );

    throw error;
  }
}

export function AuthProvider({
  children,
}) {
  const [
    user,
    setUser,
  ] = useState(null);

  const [
    loading,
    setLoading,
  ] = useState(true);

  const [
    authError,
    setAuthError,
  ] = useState("");

  const rememberSession =
    useCallback(
      async (
        remember = true
      ) => {
        await setPersistence(
          auth,
          remember
            ? browserLocalPersistence
            : browserSessionPersistence
        );

        if (remember) {
          localStorage.setItem(
            EXPIRY_KEY,
            String(
              sixMonthsFromNow()
            )
          );
        } else {
          localStorage.removeItem(
            EXPIRY_KEY
          );
        }
      },
      []
    );

  useEffect(() => {
    const unsubscribe =
      onAuthStateChanged(
        auth,
        async (
          nextUser
        ) => {
          try {
            const expiry =
              Number(
                localStorage.getItem(
                  EXPIRY_KEY
                ) || 0
              );

            if (
              nextUser &&
              expiry &&
              Date.now() >
                expiry
            ) {
              await firebaseSignOut(
                auth
              );

              localStorage.removeItem(
                EXPIRY_KEY
              );

              setUser(null);

              return;
            }

            setUser(nextUser);

            if (nextUser) {
              await initializeWorkspaceOnce(
                nextUser
              );
            }
          } catch (error) {
            console.error(
              "[auth initialization failed]",
              error
            );

            setAuthError(
              error?.message ||
              "Firestore setup failed."
            );
          } finally {
            setLoading(false);
          }
        }
      );

    return unsubscribe;
  }, []);

  const login =
    useCallback(
      async ({
        email,
        password,
        remember = true,
      }) => {
        setAuthError("");

        await rememberSession(
          remember
        );

        const result =
          await signInWithEmailAndPassword(
            auth,
            email,
            password
          );

        return result.user;
      },
      [
        rememberSession,
      ]
    );

  const register =
    useCallback(
      async ({
        name,
        email,
        password,
        remember = true,
      }) => {
        setAuthError("");

        await rememberSession(
          remember
        );

        const result =
          await createUserWithEmailAndPassword(
            auth,
            email,
            password
          );

        await updateProfile(
          result.user,
          {
            displayName:
              name,
          }
        );

        await upsertUser(
          result.user,
          {
            displayName:
              name,

            createdAt:
              serverTimestamp(),
          }
        );

        return result.user;
      },
      [
        rememberSession,
      ]
    );

  const loginWithGoogle =
    useCallback(
      async () => {
        setAuthError("");

        try {
          await rememberSession(
            true
          );

          const provider =
            new GoogleAuthProvider();

          provider.setCustomParameters({
            prompt:
              "select_account",
          });

          const result =
            await signInWithPopup(
              auth,
              provider
            );

          return result.user;
        } catch (error) {
          const friendly =
            error?.code ===
            "auth/configuration-not-found"
              ? "Google sign-in is not enabled for this Firebase project."
              : error?.code ===
                  "auth/unauthorized-domain"
                ? "This domain is not authorized in Firebase Authentication."
                : error?.message ||
                  "Google sign-in failed.";

          setAuthError(
            friendly
          );

          throw new Error(
            friendly
          );
        }
      },
      [
        rememberSession,
      ]
    );

  const resetPassword =
    useCallback(
      (
        email
      ) =>
        sendPasswordResetEmail(
          auth,
          email
        ),
      []
    );

  const logout =
    useCallback(
      async () => {
        localStorage.removeItem(
          EXPIRY_KEY
        );

        if (user?.uid) {
          workspaceInitialized.delete(
            user.uid
          );
        }

        await firebaseSignOut(
          auth
        );
      },
      [
        user?.uid,
      ]
    );

  const expiresAt =
    typeof window !==
    "undefined"
      ? Number(
          localStorage.getItem(
            EXPIRY_KEY
          ) || 0
        )
      : 0;

  const value = useMemo(
    () => ({
      user,
      loading,
      authLoading:
        loading,
      authError,
      setAuthError,
      login,
      register,
      loginWithGoogle,
      resetPassword,
      logout,
      expiresAt,
    }),
    [
      user,
      loading,
      authError,
      login,
      register,
      loginWithGoogle,
      resetPassword,
      logout,
      expiresAt,
    ]
  );

  return (
    <AuthContext.Provider
      value={value}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context =
    useContext(
      AuthContext
    );

  if (!context) {
    throw new Error(
      "useAuth must be used inside AuthProvider"
    );
  }

  return context;
}
