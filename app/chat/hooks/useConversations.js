"use client";

import {
  doc,
  onSnapshot,
} from "firebase/firestore";

import {
  useEffect,
  useState,
} from "react";

import {
  db,
} from "@/lib/firebase";

export default function useConversation(
  conversationId
) {
  const [
    conversation,
    setConversation,
  ] = useState(null);

  const [
    loading,
    setLoading,
  ] = useState(
    Boolean(conversationId)
  );

  const [
    error,
    setError,
  ] = useState("");

  useEffect(() => {
    if (!conversationId) {
      setConversation(null);
      setLoading(false);
      setError("");

      return undefined;
    }

    setLoading(true);
    setError("");

    const conversationReference =
      doc(
        db,
        "conversations",
        conversationId
      );

    const unsubscribe =
      onSnapshot(
        conversationReference,

        (snapshot) => {
          if (
            snapshot.exists()
          ) {
            setConversation({
              id:
                snapshot.id,

              ...snapshot.data(),
            });
          } else {
            setConversation(null);
          }

          setLoading(false);
          setError("");
        },

        (snapshotError) => {
          console.error(
            "[conversation listener failed]",
            {
              conversationId,

              code:
                snapshotError?.code,

              message:
                snapshotError?.message,
            }
          );

          setConversation(null);

          setError(
            snapshotError?.code ===
              "permission-denied"
              ? "Conversation permission denied."
              : snapshotError
                  ?.message ||
                "Conversation could not be loaded."
          );

          setLoading(false);
        }
      );

    return unsubscribe;
  }, [conversationId]);

  return {
    conversation,
    loading,
    error,
  };
}