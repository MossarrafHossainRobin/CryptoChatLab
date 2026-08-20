"use client";

import { createContext, useContext, useEffect, useState, useRef } from "react";
import { auth, initializeUserWorkspace, updateUserPresence } from "@/lib/firebase";
import { onAuthStateChanged } from "firebase/auth";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [initializing, setInitializing] = useState(false);

  // Keep track of initialized users to prevent duplicate workspace writes
  const workspaceInitializedRef = useRef(new Set());

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (authUser) => {
      setUser(authUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Initialize workspace once per user session
  useEffect(() => {
    if (!user) return;
    const uid = user.uid;

    if (workspaceInitializedRef.current.has(uid)) return;
    workspaceInitializedRef.current.add(uid);

    async function initWorkspace() {
      setInitializing(true);
      try {
        await initializeUserWorkspace(user);
      } catch (error) {
        console.error("Workspace init error:", error);
      } finally {
        setInitializing(false);
      }
    }

    initWorkspace();
  }, [user]);

  // Update presence only on sign-in and sign-out
  useEffect(() => {
    if (!user) return;

    const setOnline = async () => {
      try {
        await updateUserPresence(user.uid, true);
      } catch (error) {
        console.error("Presence error:", error);
      }
    };

    setOnline();

    const handleBeforeUnload = () => {
      updateUserPresence(user.uid, false).catch(() => {});
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [user]);

  const value = {
    user,
    loading,
    initializing,
    isAuthenticated: !!user,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === null) throw new Error("useAuth must be used within AuthProvider");
  return context;
}