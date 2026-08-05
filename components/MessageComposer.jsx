"use client";
import { Send, Smile } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const EMOJIS = ["😀", "😂", "😍", "👍", "❤️", "🎉", "🔐", "💡"];

export default function MessageComposer({
  disabled,
  sending,
  onSend,
  onTyping,
}) {
  const [text, setText] = useState("");
  const [emojiOpen, setEmojiOpen] = useState(false);
  const timer = useRef(null);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  function update(value) {
    setText(value);
    onTyping(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => onTyping(false), 1200);
  }

  async function submit(event) {
    event.preventDefault();
    const clean = text.trim();
    if (!clean || disabled || sending) return;

    setText("");
    setEmojiOpen(false);
    onTyping(false);

    try {
      await onSend(clean);
    } catch {
      setText(clean);
    }
  }

  return (
    <div className="relative shrink-0 rounded-t-[24px] border-t border-slate-100 bg-white px-2 py-2.5 shadow-[0_-8px_24px_rgba(15,23,42,.04)] sm:px-3">
      {emojiOpen && (
        <div className="absolute bottom-[68px] left-3 z-30 grid grid-cols-4 gap-1 rounded-2xl bg-white p-2 shadow-xl ring-1 ring-black/5">
          {EMOJIS.map((emoji) => (
            <button
              key={emoji}
              type="button"
              onClick={() => {
                update(`${text}${emoji}`);
                setEmojiOpen(false);
              }}
              className="flex h-10 w-10 items-center justify-center rounded-xl text-xl hover:bg-green-50"
            >
              {emoji}
            </button>
          ))}
        </div>
      )}

      <form onSubmit={submit} className="flex items-end gap-2">
        <button
          type="button"
          onClick={() => setEmojiOpen((value) => !value)}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-green-700 hover:bg-green-50"
        >
          <Smile size={21} />
        </button>

        <div className="flex min-h-11 min-w-0 flex-1 items-end rounded-[24px] bg-[#f0f2f5] px-4 py-2.5">
          <textarea
            rows={1}
            value={text}
            onChange={(event) => update(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                submit(event);
              }
            }}
            disabled={disabled}
            placeholder="Write a message"
            className="max-h-28 min-h-6 min-w-0 flex-1 resize-none border-0 bg-transparent p-0 text-[14px] leading-6 text-slate-950 outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={disabled || sending || !text.trim()}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-green-700 text-white shadow-md hover:bg-green-800 disabled:bg-green-200"
        >
          <Send size={19} />
        </button>
      </form>
    </div>
  );
}
