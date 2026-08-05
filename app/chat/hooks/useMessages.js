"use client";

import {
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  writeBatch,
} from "firebase/firestore";
import { useEffect, useState } from "react";
import { db } from "@/lib/firebase";

export default function useMessages(conversationId, userId) {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!conversationId || !userId) {
      setMessages([]);
      setLoading(false);
      return undefined;
    }

    setLoading(true);

    const messagesQuery = query(
      collection(db, "conversations", conversationId, "messages"),
      orderBy("createdAt", "asc")
    );

    return onSnapshot(
      messagesQuery,
      async (snapshot) => {
        const nextMessages = snapshot.docs.map((item) => ({
          id: item.id,
          ...item.data(),
        }));

        setMessages(nextMessages);
        setLoading(false);

        const unread = nextMessages.filter(
          (message) =>
            message.senderId !== userId &&
            !message.deletedForEveryone &&
            !message.seenBy?.includes(userId)
        );

        if (unread.length > 0) {
          const batch = writeBatch(db);

          unread.forEach((message) => {
            batch.update(
              doc(
                db,
                "conversations",
                conversationId,
                "messages",
                message.id
              ),
              {
                seenBy: [...(message.seenBy || []), userId],
                deliveredTo: Array.from(
                  new Set([...(message.deliveredTo || []), userId])
                ),
              }
            );
          });

          try {
            await batch.commit();
          } catch (error) {
            console.error("Could not mark messages seen:", error);
          }
        }
      },
      (error) => {
        console.error(error);
        setLoading(false);
      }
    );
  }, [conversationId, userId]);

  return { messages, loading };
}
