"use client";

import { useEffect, useRef } from "react";
import MessageBubble from "@/components/chat/MessageBubble";

export default function MessageList({
  messages = [],
  currentUid,
  onReply,
  onReact,
  onInspect,
  typingUsers = [],
}) {
  const endRef = useRef(null);

  useEffect(() => {
    if (!endRef.current) return;

    endRef.current.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });
  }, [messages, typingUsers]);

  return (
    <div className="panel-scroll min-h-0 flex-1 space-y-3 bg-[radial-gradient(circle_at_top,#f8f8ff,#f4f6fb_42%,#f7f8fc)] px-3 py-4 sm:px-6">
      {messages.map((message) => (
        <MessageBubble
          key={message.id}
          message={message}
          mine={message.senderId === currentUid}
          currentUid={currentUid}
          onReply={onReply}
          onReact={onReact}
          onInspect={onInspect}
        />
      ))}

      {typingUsers.length > 0 && (
        <div className="flex">
          <div className="rounded-2xl rounded-bl-md bg-white px-4 py-2 text-sm text-black shadow-sm">
            <span className="inline-flex gap-1">
              <i className="h-2 w-2 animate-bounce rounded-full bg-slate-400" />
              <i className="h-2 w-2 animate-bounce rounded-full bg-slate-400 [animation-delay:120ms]" />
              <i className="h-2 w-2 animate-bounce rounded-full bg-slate-400 [animation-delay:240ms]" />
            </span>
          </div>
        </div>
      )}

      <div ref={endRef} />
    </div>
  );
}