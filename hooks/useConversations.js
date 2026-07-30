"use client";
import { useEffect, useMemo, useState } from "react";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { db, getFirebaseSetupMessage } from "@/lib/firebase";
import { useAuth } from "@/contexts/AuthContext";

export function useConversations() {
  const { user } = useAuth();
  const [direct, setDirect] = useState([]);
  const [community, setCommunity] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    if (!user?.uid) return undefined;
    let count = 0;
    const ready = () => { count += 1; if (count >= 2) setLoading(false); };
    const fail = (e) => { setError(getFirebaseSetupMessage(e)); setLoading(false); };
    const unsubDirect = onSnapshot(query(collection(db, "conversations"), where("participants", "array-contains", user.uid)), (snapshot) => { setDirect(snapshot.docs.map((item) => ({ id: item.id, ...item.data() }))); ready(); }, fail);
    const unsubCommunity = onSnapshot(query(collection(db, "conversations"), where("type", "==", "community")), (snapshot) => { setCommunity(snapshot.docs.map((item) => ({ id: item.id, ...item.data() }))); ready(); }, fail);
    return () => { unsubDirect(); unsubCommunity(); };
  }, [user?.uid]);
  const conversations = useMemo(() => [...new Map([...community, ...direct].map((item) => [item.id, item])).values()].sort((a, b) => (b.updatedAt?.toMillis?.() || 0) - (a.updatedAt?.toMillis?.() || 0)), [direct, community]);
  return { conversations, loading, error };
}
