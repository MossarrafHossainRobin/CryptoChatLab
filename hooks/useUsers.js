"use client";
import { useEffect, useMemo, useState } from "react";
import { collection, onSnapshot, orderBy, query } from "firebase/firestore";
import { db, getFirebaseSetupMessage } from "@/lib/firebase";
import { useAuth } from "@/contexts/AuthContext";
import { usePresence } from "@/hooks/usePresence";

export function useUsers() {
  const { user } = useAuth();
  const statuses = usePresence();
  const [users, setUsers] = useState([]);
  const [error, setError] = useState("");
  useEffect(() => {
    if (!user?.uid) return undefined;
    const q = query(collection(db, "users"), orderBy("displayName"));
    return onSnapshot(q, (snapshot) => {
      setUsers(snapshot.docs.map((item) => ({ id: item.id, ...item.data() })));
      setError("");
    }, (e) => setError(getFirebaseSetupMessage(e)));
  }, [user?.uid]);
  const people = useMemo(() => users.filter((item) => item.uid && item.uid !== user?.uid).map((item) => ({ ...item, presence: statuses[item.uid]?.state || "offline", lastChanged: statuses[item.uid]?.lastChanged || null })), [users, statuses, user?.uid]);
  return { users: people, error };
}
