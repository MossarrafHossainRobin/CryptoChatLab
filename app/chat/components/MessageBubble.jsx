"use client";

import { CheckCheck, LockKeyhole, SmilePlus } from "lucide-react";
import { useState } from "react";
import EncryptionPanel from "./EncryptionPanel";
import { formatMessageTime } from "../lib/format";

const QUICK_REACTIONS = ["👍", "❤️", "😂", "😮"];

export default function MessageBubble({
  message,
  mine,
  currentUserId,
  onReact,
}) {
  const [showCrypto, setShowCrypto] = useState(false);
  const [showReactions, setShowReactions] = useState(false);

  if (message.deletedForEveryone) {
    return (
      <div className={`flex ${mine ? "justify-end" : "justify-start"}`}>
        <div className="rounded-2xl bg-slate-100 px-4 py-2 text-xs italic text-slate-500">
          Message removed
        </div>
      </div>
    );
  }

  const reactionEntries = Object.entries(message.reactions || {}).filter(
    ([, users]) => Array.isArray(users) && users.length > 0
  );

  return (
    <div className={`group flex ${mine ? "justify-end" : "justify-start"}`}>
      <div className={`relative max-w-[82%] sm:max-w-[72%] ${mine ? "text-right" : ""}`}>
        <div className="relative">
          <div
            className={`rounded-[20px] px-3.5 py-2.5 text-left ${
              mine
                ? "rounded-br-md bg-green-700 text-white"
                : "rounded-bl-md bg-[#e4e6eb] text-[#050505]"
            }`}
          >
            <p className="mb-0 whitespace-pre-wrap break-words text-[14px] leading-5">
              {message.text}
            </p>

            <div
              className={`mt-1.5 flex items-center gap-1.5 text-[9px] ${
                mine ? "justify-end text-green-100" : "text-slate-500"
              }`}
            >
              <button
                type="button"
                onClick={() => setShowCrypto((value) => !value)}
                className={`inline-flex items-center gap-1 font-bold ${
                  mine ? "hover:text-white" : "text-green-700 hover:text-green-800"
                }`}
              >
                <LockKeyhole size={10} />
                {message.crypto?.algorithmLabel || "Cipher"}
              </button>

              <span>{formatMessageTime(message.createdAt)}</span>

              {mine && (
                <CheckCheck
                  size={12}
                  className={
                    message.seenBy?.length > 1 ? "text-cyan-200" : "text-green-200"
                  }
                />
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowReactions((value) => !value)}
            className={`absolute top-1/2 hidden h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white text-slate-500 shadow-sm ring-1 ring-black/5 group-hover:flex ${
              mine ? "-left-10" : "-right-10"
            }`}
            aria-label="React to message"
          >
            <SmilePlus size={16} />
          </button>

          {showReactions && (
            <div
              className={`absolute top-1/2 z-20 flex -translate-y-1/2 gap-1 rounded-full bg-white p-1.5 shadow-lg ring-1 ring-black/5 ${
                mine ? "right-[calc(100%+8px)]" : "left-[calc(100%+8px)]"
              }`}
            >
              {QUICK_REACTIONS.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => {
                    onReact(message, emoji);
                    setShowReactions(false);
                  }}
                  className="flex h-8 w-8 items-center justify-center rounded-full text-lg hover:bg-slate-100"
                >
                  {emoji}
                </button>
              ))}
            </div>
          )}
        </div>

        {reactionEntries.length > 0 && (
          <div
            className={`-mt-1 inline-flex items-center gap-1 rounded-full bg-white px-2 py-1 text-xs shadow-sm ring-1 ring-black/5 ${
              mine ? "mr-2" : "ml-2"
            }`}
          >
            {reactionEntries.map(([emoji, users]) => (
              <span key={emoji}>
                {emoji}
                <small className="ml-0.5 text-[9px] text-slate-500">
                  {users.length}
                </small>
              </span>
            ))}
          </div>
        )}

        {showCrypto && <EncryptionPanel message={message} />}
      </div>
    </div>
  );
}
