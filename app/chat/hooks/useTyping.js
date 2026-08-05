"use client";

import {
  collection,
  onSnapshot,
} from "firebase/firestore";
import { useEffect, useState } from "react";
import { db } from "@/lib/firebase";

export default function useTyping(conversationId, currentUserId) {
  const [typingUsers, setTypingUsers] = useState([]);

  useEffect(() => {
    if (!conversationId) {
      setTypingUsers([]);
      return undefined;
    }

    return onSnapshot(
      collection(db, "conversations", conversationId, "typing"),
      (snapshot) => {
        const now = Date.now();

        const next = snapshot.docs
          .map((item) => item.data())
          .filter((item) => {
            if (!item.isTyping || item.uid === currentUserId) return false;

            const updatedAt =
              typeof item.updatedAt?.toDate === "function"
                ? item.updatedAt.toDate().getTime()
                : now;

            return now - updatedAt < 8000;
          });

        setTypingUsers(next);
      }
    );
  }, [conversationId, currentUserId]);

  return typingUsers;
}
