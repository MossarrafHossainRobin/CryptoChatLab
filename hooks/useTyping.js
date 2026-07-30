"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { collection, deleteDoc, doc, onSnapshot, serverTimestamp, setDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/contexts/AuthContext";

export function useTyping(conversationId) {
  const { user } = useAuth();
  const [typingUsers, setTypingUsers] = useState([]);
  const timer = useRef(null);

  useEffect(() => {
    if (!conversationId) return undefined;
    return onSnapshot(collection(db, "conversations", conversationId, "typing"), (snapshot) => {
      const now = Date.now();
      setTypingUsers(snapshot.docs.map((item) => item.data()).filter((item) => item.uid !== user?.uid && now - (item.updatedAt?.toMillis?.() || 0) < 8000));
    });
  }, [conversationId, user]);

  const setTyping = async (active) => {
    if (!conversationId || !user) return;
    const typingRef = doc(db, "conversations", conversationId, "typing", user.uid);
    clearTimeout(timer.current);
    if (!active) return deleteDoc(typingRef).catch(() => {});
    await setDoc(typingRef, { uid: user.uid, displayName: user.displayName || "Learner", updatedAt: serverTimestamp() });
    timer.current = setTimeout(() => deleteDoc(typingRef).catch(() => {}), 4500);
  };

  useEffect(() => () => clearTimeout(timer.current), []);
  return useMemo(() => ({ typingUsers, setTyping }), [typingUsers]);
}
