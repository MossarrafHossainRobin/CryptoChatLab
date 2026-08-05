"use client";
import { useEffect, useRef } from "react";
import MessageBubble from "./MessageBubble";

export default function MessageList({
  messages,
  loading,
  currentUserId,
  onReact,
  cryptoConfig,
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

  return (
    <div className="min-h-0 flex-1 overflow-y-auto bg-white px-3 py-4 sm:px-5">
      {messages.length === 0 ? (
        <div className="flex h-full items-center justify-center text-center">
          <div>
            <p className="mb-0 text-lg font-black text-slate-900">
              Send your first encrypted message
            </p>
            <p className="mx-auto mt-2 max-w-sm text-sm text-slate-500">
              The receiver sees ciphertext first and uses the shared key to
              decrypt it.
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-2.5">
          {messages.map((message) => (
            <MessageBubble
              key={message.id}
              message={message}
              mine={message.senderId === currentUserId}
              onReact={onReact}
              cryptoConfig={cryptoConfig}
            />
          ))}
          <div ref={bottomRef} />
        </div>
      )}
    </div>
  );
}
