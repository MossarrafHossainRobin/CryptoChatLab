"use client";

import { ArrowLeft, CheckCheck, Eye, EyeOff, Info, Send, Smile } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { decryptText, formatTime, getInitials, getName } from "./lib/chat";

const EMOJIS = ["😀", "😂", "😍", "👍", "❤️", "🎉", "🔐", "💡"];

function Bubble({ message, mine, algorithm, secretKey }) {
  const [open, setOpen] = useState(mine);

  const plain = useMemo(
    () => decryptText(message.ciphertext || "", message.algorithm || algorithm, secretKey),
    [message.ciphertext, message.algorithm, algorithm, secretKey]
  );

  const valid = plain === message.text;
  const shown = open && valid ? plain : message.ciphertext;

  return (
    <div className={`flex ${mine ? "justify-end" : "justify-start"}`}>
      <div className={`max-w-[86%] rounded-[22px] px-3.5 py-2.5 shadow-sm sm:max-w-[72%] ${
        mine ? "rounded-br-md bg-green-700 text-white" : "rounded-bl-md bg-[#f0f2f5] text-slate-950"
      }`}>
        <p className={`mb-0 break-words text-[14px] ${open && valid ? "" : "font-mono tracking-wide"}`}>
          {shown || "Encrypted message"}
        </p>
        <div className={`mt-1.5 flex items-center gap-2 text-[9px] ${
          mine ? "justify-end text-green-100" : "text-slate-500"
        }`}>
          <button
            onClick={() => setOpen((v) => !v)}
            className={`inline-flex items-center gap-1 font-black ${mine ? "" : "text-green-700"}`}
          >
            {open && valid ? <EyeOff size={11} /> : <Eye size={11} />}
            {open && valid ? "Cipher" : "Decrypt"}
          </button>
          <span>{formatTime(message.createdAt)}</span>
          {mine && <CheckCheck size={12} />}
        </div>
        {open && !valid && (
          <p className="mt-2 rounded-lg bg-red-50 px-2 py-1.5 text-[10px] font-bold text-red-700">
            Wrong secret key.
          </p>
        )}
      </div>
    </div>
  );
}

export default function ChatBar({
  currentUser, activeUser, conversation, messages, typingUsers,
  sending, onSend, onTyping, onBack, onOpenInfo
}) {
  const [text, setText] = useState("");
  const [emojiOpen, setEmojiOpen] = useState(false);
  const bottom = useRef(null);
  const typingTimer = useRef(null);

  const algorithm = conversation?.algorithm || "caesar";
  const secretKey = conversation?.secretKey || "CRYPTO";

  useEffect(() => {
    bottom.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  useEffect(() => () => clearTimeout(typingTimer.current), []);

  const updateText = (value) => {
    setText(value);
    onTyping(true);
    clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(() => onTyping(false), 1200);
  };

  const submit = async (event) => {
    event.preventDefault();
    const clean = text.trim();
    if (!clean || sending) return;
    setText("");
    setEmojiOpen(false);
    onTyping(false);
    try { await onSend(clean); } catch { setText(clean); }
  };

  if (!activeUser) {
    return (
      <section className="flex h-full items-center justify-center rounded-[28px] bg-white">
        <p className="text-sm font-bold text-slate-500">Select a conversation</p>
      </section>
    );
  }

  return (
    <section className="flex h-full min-h-0 flex-col overflow-hidden rounded-[28px] bg-white">
      <header className="flex h-[72px] items-center justify-between border-b border-slate-100 px-3 sm:px-4">
        <div className="flex items-center gap-2.5">
          <button onClick={onBack} className="lg:hidden">
            <ArrowLeft size={21} className="text-green-700" />
          </button>
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-green-700 text-xs font-black text-white">
            {getInitials(activeUser)}
          </span>
          <div>
            <p className="mb-0 text-[15px] font-black text-slate-950">{getName(activeUser)}</p>
            <p className="mb-0 text-[11px] font-semibold text-green-700">
              {algorithm === "vigenere" ? "Vigenère" : "Caesar"} encrypted chat
            </p>
          </div>
        </div>

        <button onClick={onOpenInfo} className="lg:hidden">
          <Info size={20} className="text-green-700" />
        </button>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto px-3 py-4 sm:px-5">
        <div className="space-y-2.5">
          {messages.map((m) => (
            <Bubble
              key={m.id}
              message={m}
              mine={m.senderId === currentUser.uid}
              algorithm={algorithm}
              secretKey={secretKey}
            />
          ))}
          <div ref={bottom} />
        </div>
      </div>

      {typingUsers.length > 0 && (
        <div className="px-4 pb-2 text-xs text-slate-500">
          {typingUsers[0].displayName} is typing...
        </div>
      )}

      <div className="relative border-t border-slate-100 px-2 py-2.5 sm:px-3">
        {emojiOpen && (
          <div className="absolute bottom-[68px] left-3 grid grid-cols-4 gap-1 rounded-2xl bg-white p-2 shadow-xl">
            {EMOJIS.map((emoji) => (
              <button
                key={emoji}
                onClick={() => {
                  updateText(`${text}${emoji}`);
                  setEmojiOpen(false);
                }}
                className="h-10 w-10 rounded-xl text-xl hover:bg-green-50"
              >
                {emoji}
              </button>
            ))}
          </div>
        )}

        <form onSubmit={submit} className="flex items-end gap-2">
          <button type="button" onClick={() => setEmojiOpen((v) => !v)}>
            <Smile size={21} className="text-green-700" />
          </button>

          <div className="flex min-h-11 flex-1 rounded-[24px] bg-[#f0f2f5] px-4 py-2.5">
            <textarea
              rows={1}
              value={text}
              onChange={(e) => updateText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  submit(e);
                }
              }}
              placeholder="Write a message"
              className="max-h-28 min-h-6 flex-1 resize-none bg-transparent text-[14px] outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={sending || !text.trim()}
            className="flex h-11 w-11 items-center justify-center rounded-full bg-green-700 text-white disabled:bg-green-200"
          >
            <Send size={19} />
          </button>
        </form>
      </div>
    </section>
  );
}
