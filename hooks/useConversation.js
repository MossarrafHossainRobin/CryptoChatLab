"use client";
import { doc, onSnapshot } from "firebase/firestore";
import { useEffect, useState } from "react";
import { db } from "@/lib/firebase";

export default function useConversation(conversationId) {
  const [conversation, setConversation] = useState(null);

  useEffect(() => {
    if (!conversationId) {
      setConversation(null);
      return undefined;
    }

    return onSnapshot(
      doc(db, "conversations", conversationId),
      (snapshot) =>
        setConversation(
          snapshot.exists()
            ? { id: snapshot.id, ...snapshot.data() }
            : null
        ),
      (error) => console.error("[conversation]", error)
    );
  }, [conversationId]);

  return conversation;
}
