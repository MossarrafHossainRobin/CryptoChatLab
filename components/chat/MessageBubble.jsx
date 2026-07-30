"use client";

import { CheckCheck, KeyRound, Reply, SmilePlus } from "lucide-react";
import { useState } from "react";
import { runCrypto } from "@/lib/api";

const EMOJIS = ["👍", "❤️", "😂", "😮"];

export default function MessageBubble({ message, mine, onReply, onReact, currentUid, onInspect }) {
  const [showReactions, setShowReactions] = useState(false);
  const [decrypting, setDecrypting] = useState(false);
  const [key, setKey] = useState("");
  const [decrypted, setDecrypted] = useState("");
  const [error, setError] = useState("");
  const encrypted = ["encrypted", "bot_crypto"].includes(message.type);

  const decrypt = async () => {
    setDecrypting(true); setError("");
    try {
      const result = await runCrypto({ algorithm: message.algorithm, operation: "decrypt", text: message.type === "bot_crypto" ? message.cryptoOutput : message.text, key, params: message.cryptoMeta || {} });
      setDecrypted(result.output); onInspect?.(result);
    } catch (err) { setError(err.message); }
    finally { setDecrypting(false); }
  };

  return (
    <div className={`group flex ${mine ? "justify-end" : "justify-start"}`}>
      <div className="relative">
        <div className={`message-bubble ${mine ? "message-mine" : "message-theirs"}`}>
          {message.replyTo && <div className={`mb-2 rounded-xl border-l-4 px-2 py-1 text-[11px] ${mine ? "border-white/50 bg-white/10" : "border-green-400 bg-green-50"}`}>{message.replyTo.preview}</div>}
          {encrypted && <button onClick={() => onInspect?.({ algorithm: message.algorithm, output: message.type === "bot_crypto" ? message.cryptoOutput : message.text, metadata: message.cryptoMeta, steps: [] })} className={`mb-2 flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-black uppercase tracking-wide ${mine ? "bg-white/15 text-white" : "bg-green-50 text-green-700"}`}><KeyRound size={12} />{message.algorithm} encrypted</button>}
          <div className="whitespace-pre-wrap break-words text-sm">{message.text}</div>
          {message.type === "bot_crypto" && <div className="mt-2 break-all rounded-xl bg-black/10 p-2 font-mono text-[10px]">{message.cryptoOutput}</div>}
          {decrypted && <div className={`mt-2 rounded-xl p-2 text-xs font-semibold ${mine ? "bg-white/15" : "bg-green-50 text-green-800"}`}>Plaintext: {decrypted}</div>}
          {encrypted && !decrypted && <div className="mt-2 flex gap-1"><input value={key} onChange={(e) => setKey(e.target.value)} className={`min-w-0 flex-1 rounded-xl border px-2 py-1.5 text-xs outline-none ${mine ? "border-white/20 bg-white/10 placeholder:text-white/60" : "border-green-100 bg-white"}`} placeholder={message.algorithm === "rsa" ? "Paste private PEM" : "Enter key"} /><button onClick={decrypt} disabled={decrypting} className={`rounded-xl px-2 py-1 text-[11px] font-bold ${mine ? "bg-white text-green-700" : "bg-green-600 text-white"}`}>{decrypting ? "…" : "Decrypt"}</button></div>}
          {error && <div className="mt-1 text-[10px] text-red-300">{error}</div>}
          <div className={`mt-1 flex items-center justify-end gap-1 text-[9px] ${mine ? "text-white/65" : "text-black"}`}><span>{message.createdAt?.toDate?.()?.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) || "sending"}</span>{mine && <CheckCheck size={13} className={(message.seenBy || []).some((uid) => uid !== currentUid) ? "text-green-200" : ""} />}</div>
        </div>
        <div className={`absolute top-1/2 hidden -translate-y-1/2 items-center gap-1 group-hover:flex ${mine ? "right-full mr-2" : "left-full ml-2"}`}><button onClick={() => onReply(message)} className="grid h-8 w-8 place-items-center rounded-full bg-white text-black shadow"><Reply size={15} /></button><button onClick={() => setShowReactions((value) => !value)} className="grid h-8 w-8 place-items-center rounded-full bg-white text-black shadow"><SmilePlus size={15} /></button></div>
        {showReactions && <div className={`absolute top-full z-20 mt-1 flex rounded-full bg-white p-1 shadow-xl ${mine ? "right-0" : "left-0"}`}>{EMOJIS.map((emoji) => <button key={emoji} onClick={() => { onReact(message, emoji); setShowReactions(false); }} className="grid h-8 w-8 place-items-center rounded-full hover:bg-green-50">{emoji}</button>)}</div>}
        {!!Object.keys(message.reactions || {}).length && <div className={`absolute -bottom-3 flex gap-0.5 rounded-full bg-white px-1.5 py-0.5 text-[11px] shadow ${mine ? "right-2" : "left-2"}`}>{Object.entries(message.reactions).map(([emoji, uids]) => <span key={emoji}>{emoji}<small>{uids.length}</small></span>)}</div>}
      </div>
    </div>
  );
}
