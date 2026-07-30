"use client";

import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import { doc, onSnapshot, serverTimestamp, setDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/contexts/AuthContext";

const AppStateContext = createContext(null);
const LOCAL_KEY = "cryptochat.guest.preferences";
const DEFAULT_STATE = {
  selectedConversationId: "",
  selectedAlgorithm: "caesar",
  showTransmission: true,
  animationSpeed: "normal",
  progress: {},
  completedChallenges: [],
  theme: "light"
};

const GUEST_KEYS = ["selectedAlgorithm", "showTransmission", "animationSpeed", "theme"];
function guestState(state) {
  return GUEST_KEYS.reduce((result, key) => ({ ...result, [key]: state[key] }), {});
}

export function AppStateProvider({ children }) {
  const { user } = useAuth();
  const [state, setState] = useState(DEFAULT_STATE);
  const [hydrated, setHydrated] = useState(false);
  const remoteLoaded = useRef(false);

  useEffect(() => {
    const stored = localStorage.getItem(LOCAL_KEY);
    if (stored) {
      try { setState((current) => ({ ...current, ...JSON.parse(stored) })); } catch { /* ignore invalid cache */ }
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!user) {
      remoteLoaded.current = false;
      setState((current) => ({ ...current, progress: {}, completedChallenges: [], selectedConversationId: "" }));
      return undefined;
    }
    return onSnapshot(doc(db, "userStates", user.uid), (snapshot) => {
      if (snapshot.exists()) {
        const { updatedAt, ...savedState } = snapshot.data();
        setState((current) => ({ ...current, ...savedState }));
      }
      remoteLoaded.current = true;
    });
  }, [user]);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(LOCAL_KEY, JSON.stringify(guestState(state)));
    if (!user || !remoteLoaded.current) return;
    const timer = setTimeout(() => {
      setDoc(doc(db, "userStates", user.uid), { ...state, updatedAt: serverTimestamp() }, { merge: true }).catch(() => {});
    }, 500);
    return () => clearTimeout(timer);
  }, [state, user, hydrated]);

  const patchState = (patch) => setState((current) => ({ ...current, ...(typeof patch === "function" ? patch(current) : patch) }));
  const markAlgorithmUsed = (algorithm) => {
    if (!user) return false;
    patchState((current) => ({
      progress: {
        ...current.progress,
        [algorithm]: {
          attempts: (current.progress?.[algorithm]?.attempts || 0) + 1,
          lastUsedAt: Date.now()
        }
      }
    }));
    return true;
  };

  const value = useMemo(() => ({ state, patchState, markAlgorithmUsed, hydrated, trackingEnabled: Boolean(user) }), [state, hydrated, user]);
  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

export function useAppState() {
  const context = useContext(AppStateContext);
  if (!context) throw new Error("useAppState must be used inside AppStateProvider");
  return context;
}
