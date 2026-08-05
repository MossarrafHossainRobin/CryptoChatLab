"use client";

import { collection, onSnapshot } from "firebase/firestore";
import { useEffect, useState } from "react";
import { db } from "@/lib/firebase";
import { getDisplayName } from "../lib/format";

export default function useChatUsers(currentUser) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!currentUser?.uid) {
      setUsers([]);
      setLoading(false);
      return undefined;
    }

    const unsubscribe = onSnapshot(
      collection(db, "users"),
      (snapshot) => {
        const nextUsers = snapshot.docs
          .map((item) => ({
            uid: item.id,
            ...item.data(),
          }))
          .filter((item) => item.uid !== currentUser.uid)
          .sort((first, second) =>
            getDisplayName(first).localeCompare(getDisplayName(second))
          );

        setUsers(nextUsers);
        setLoading(false);
        setError("");
      },
      (snapshotError) => {
        console.error(snapshotError);
        setError("Could not load users. Check Firestore rules.");
        setLoading(false);
      }
    );

    return unsubscribe;
  }, [currentUser?.uid]);

  return { users, loading, error };
}
