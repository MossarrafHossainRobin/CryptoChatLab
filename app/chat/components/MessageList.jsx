"use client";

import { useEffect, useRef } from "react";
import MessageBubble from "./MessageBubble";

export default function MessageList({
  messages,
  loading,
  currentUserId,
  onReact,
}) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  if (loading) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-green-100 border-t-green-700" />
      </div>
    );
  }

  if (messages.length === 0) {
    return (
      <div className="flex flex-1 items-center justify-center px-6 text-center">
        <div>
          <p className="mb-0 text-lg font-black text-slate-900">
            Start a secure learning conversation
          </p>
          <p className="mx-auto mt-2 max-w-sm text-sm text-slate-500">
            Send a message, then open the lock icon to see how plaintext becomes
            ciphertext and returns through decryption.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-0 flex-1 overflow-y-auto bg-white px-3 py-4 sm:px-5">
      <div className="space-y-2">
        {messages.map((message) => (
          <MessageBubble
            key={message.id}
            message={message}
            mine={message.senderId === currentUserId}
            currentUserId={currentUserId}
            onReact={onReact}
          />
        ))}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}
