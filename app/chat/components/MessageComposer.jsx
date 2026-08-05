"use client";

import {
  ImagePlus,
  Mic,
  Plus,
  Send,
  Smile,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import AlgorithmSelector from "./AlgorithmSelector";

export default function MessageComposer({
  disabled,
  sending,
  onSend,
  onTyping,
  cryptoConfig,
  onCryptoChange,
}) {
  const [text, setText] = useState("");
  const typingTimer = useRef(null);

  useEffect(() => {
    return () => window.clearTimeout(typingTimer.current);
  }, []);

  function handleChange(event) {
    const next = event.target.value;
    setText(next);
    onTyping(true);

    window.clearTimeout(typingTimer.current);
    typingTimer.current = window.setTimeout(() => onTyping(false), 1300);
  }

  async function submit(event) {
    event.preventDefault();
    const clean = text.trim();

    if (!clean || disabled || sending) return;

    setText("");
    onTyping(false);
    window.clearTimeout(typingTimer.current);

    try {
      await onSend(clean);
    } catch {
      setText(clean);
    }
  }

  return (
    <div className="shrink-0">
      <AlgorithmSelector
        config={cryptoConfig}
        onChange={onCryptoChange}
      />

      <form
        onSubmit={submit}
        className="flex items-end gap-1.5 border-t border-slate-100 bg-white px-2 py-2.5 sm:px-3"
      >
        <button
          type="button"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-green-700 hover:bg-green-50"
          aria-label="More actions"
        >
          <Plus size={21} />
        </button>

        <button
          type="button"
          className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-full text-green-700 hover:bg-green-50 sm:flex"
          aria-label="Choose image"
        >
          <ImagePlus size={20} />
        </button>

        <div className="flex min-h-10 min-w-0 flex-1 items-end gap-2 rounded-[22px] bg-[#f0f2f5] px-3 py-2">
          <textarea
            rows={1}
            value={text}
            onChange={handleChange}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                submit(event);
              }
            }}
            disabled={disabled}
            placeholder={disabled ? "Select a student" : "Aa"}
            className="max-h-28 min-h-6 min-w-0 flex-1 resize-none border-0 bg-transparent p-0 text-[14px] leading-6 text-slate-950 outline-none placeholder:text-slate-500"
          />

          <button
            type="button"
            className="flex h-6 w-6 items-center justify-center text-green-700"
            aria-label="Emoji"
          >
            <Smile size={18} />
          </button>
        </div>

        {text.trim() ? (
          <button
            type="submit"
            disabled={disabled || sending}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-green-700 hover:bg-green-50 disabled:opacity-40"
            aria-label="Send message"
          >
            <Send size={21} />
          </button>
        ) : (
          <button
            type="button"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-green-700 hover:bg-green-50"
            aria-label="Voice message"
          >
            <Mic size={21} />
          </button>
        )}
      </form>
    </div>
  );
}
