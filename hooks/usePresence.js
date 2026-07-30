"use client";

import { useEffect, useMemo, useState } from "react";
import { collection, doc, onSnapshot, serverTimestamp, setDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/contexts/AuthContext";

const ONLINE_WINDOW_MS = 70_000;
const HEARTBEAT_MS = 45_000;

function toMillis(value) {
  if (!value) return 0;
  if (typeof value.toMillis === "function") return value.toMillis();
  if (typeof value.seconds === "number") return value.seconds * 1000;
  return Number(value) || 0;
}

export function usePresence() {
  const { user } = useAuth();
  const [presenceDocs, setPresenceDocs] = useState({});
  const [clock, setClock] = useState(Date.now());

  useEffect(() => {
    if (!user) { setPresenceDocs({}); return undefined; }
    return onSnapshot(collection(db, "presence"), (snapshot) => {
      const next = {};
      snapshot.forEach((item) => { next[item.id] = item.data(); });
      setPresenceDocs(next);
    }, () => setPresenceDocs({}));
  }, [user]);

  useEffect(() => {
    const timer = window.setInterval(() => setClock(Date.now()), 15_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!user) return undefined;
    const presenceRef = doc(db, "presence", user.uid);
    const writeHeartbeat = () => setDoc(presenceRef, {
      uid: user.uid,
      state: "online",
      lastActiveAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      device: "web"
    }, { merge: true }).catch(() => {});

    writeHeartbeat();
    const interval = window.setInterval(writeHeartbeat, HEARTBEAT_MS);
    const activity = () => writeHeartbeat();
    window.addEventListener("focus", activity);
    document.addEventListener("visibilitychange", activity);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener("focus", activity);
      document.removeEventListener("visibilitychange", activity);
      setDoc(presenceRef, { state: "offline", lastActiveAt: serverTimestamp(), updatedAt: serverTimestamp() }, { merge: true }).catch(() => {});
    };
  }, [user]);

  return useMemo(() => {
    const next = {};
    Object.entries(presenceDocs).forEach(([uid, value]) => {
      const lastChanged = value.lastActiveAt || value.updatedAt || null;
      const fresh = clock - toMillis(lastChanged) <= ONLINE_WINDOW_MS;
      next[uid] = { ...value, state: value.state === "online" && fresh ? "online" : "offline", lastChanged };
    });
    return next;
  }, [presenceDocs, clock]);
}
