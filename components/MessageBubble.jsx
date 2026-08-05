"use client";
import {
  CheckCheck,
  Eye,
  EyeOff,
  LockKeyhole,
  SmilePlus,
} from "lucide-react";
import { useMemo, useState } from "react";
import { decryptEducationalMessage } from "../lib/cryptoEngine";
import { formatMessageTime } from "../lib/format";

const REACTIONS = ["👍", "❤️", "😂", "😮"];

export default function MessageBubble({
  message,
  mine,
  onReact,
  cryptoConfig,
}) {
  const [decrypted, setDecrypted] = useState(mine);
  const [reactionsOpen, setReactionsOpen] = useState(false);

  const decryptedText = useMemo(
    () => decryptEducationalMessage(message.ciphertext || "", cryptoConfig),
    [message.ciphertext, cryptoConfig]
  );

  const keyMatches = decryptedText === message.text;
  const visibleText =
    decrypted && keyMatches ? decryptedText : message.ciphertext;

  return (
    <div className={`group flex ${mine ? "justify-end" : "justify-start"}`}>
      <div className="relative max-w-[86%] sm:max-w-[72%]">
        <div
          className={`rounded-[22px] px-3.5 py-2.5 shadow-sm ${
            mine
              ? "rounded-br-md bg-green-700 text-white"
              : "rounded-bl-md bg-[#f0f2f5] text-slate-950"
          }`}
        >
          <p
            className={`mb-0 break-words text-[14px] leading-5 ${
              decrypted && keyMatches ? "" : "font-mono tracking-wide"
            }`}
          >
            {visibleText || "Encrypted message"}
          </p>

          <div
            className={`mt-1.5 flex items-center gap-2 text-[9px] ${
              mine ? "justify-end text-green-100" : "text-slate-500"
            }`}
          >
            <button
              type="button"
              onClick={() => setDecrypted((value) => !value)}
              className={`inline-flex items-center gap-1 font-black ${
                mine ? "" : "text-green-700"
              }`}
            >
              {decrypted && keyMatches ? <EyeOff size={11} /> : <Eye size={11} />}
              {decrypted && keyMatches ? "Cipher" : "Decrypt"}
            </button>

            <span className="inline-flex items-center gap-1">
              <LockKeyhole size={10} />
              {message.crypto?.algorithmLabel || "Cipher"}
            </span>

            <span>{formatMessageTime(message.createdAt)}</span>
            {mine && <CheckCheck size={12} />}
          </div>

          {decrypted && !keyMatches && (
            <p className="mb-0 mt-2 rounded-lg bg-red-50 px-2 py-1.5 text-[10px] font-bold text-red-700">
              Wrong shared key. The message cannot be decrypted.
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={() => setReactionsOpen((value) => !value)}
          className={`absolute top-1/2 hidden h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white text-slate-500 shadow-sm ring-1 ring-black/5 group-hover:flex ${
            mine ? "-left-10" : "-right-10"
          }`}
        >
          <SmilePlus size={16} />
        </button>

        {reactionsOpen && (
          <div
            className={`absolute top-1/2 z-20 flex -translate-y-1/2 gap-1 rounded-full bg-white p-1.5 shadow-lg ring-1 ring-black/5 ${
              mine ? "right-[calc(100%+8px)]" : "left-[calc(100%+8px)]"
            }`}
          >
            {REACTIONS.map((emoji) => (
              <button
                key={emoji}
                type="button"
                onClick={() => {
                  onReact(message, emoji);
                  setReactionsOpen(false);
                }}
                className="flex h-8 w-8 items-center justify-center rounded-full text-lg hover:bg-slate-100"
              >
                {emoji}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
