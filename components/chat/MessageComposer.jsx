"use client";

import { KeyRound, Lock, Send, ShieldCheck, Smile, X } from "lucide-react";
import { useEffect, useState } from "react";
import { ALGORITHMS } from "@/lib/constants";

export default function MessageComposer({ onSend, onTyping, replyTo, onCancelReply, selectedAlgorithm, onAlgorithmChange, busy }) {
  const selected = ALGORITHMS.find((item) => item.id === selectedAlgorithm) || ALGORITHMS[0];
  const [text, setText] = useState("");
  const [key, setKey] = useState(selected.defaultKey);
  const [encrypt, setEncrypt] = useState(true);
  useEffect(() => setKey(selected.defaultKey), [selected.id, selected.defaultKey]);

  const submit = async () => {
    if (!text.trim() || busy) return;
    const sentText = text.trim();
    setText(""); onTyping(false);
    await onSend({ text: sentText, key, algorithm: selected.id, encrypt });
  };
  return (
    <div className="shrink-0 border-t border-green-100 bg-white p-2 sm:p-3">
      {replyTo && <div className="mb-2 flex items-center rounded-xl bg-green-50 px-3 py-2 text-xs"><span className="min-w-0 flex-1 truncate">Replying to: {replyTo.text}</span><button onClick={onCancelReply}><X size={16} /></button></div>}
      <div className="mb-2 flex gap-2 overflow-x-auto pb-1">
        <select value={selected.id} onChange={(e) => onAlgorithmChange(e.target.value)} className="min-w-[170px] rounded-xl border border-green-100 bg-green-50 px-3 py-2 text-xs font-bold outline-none focus:border-green-500">{ALGORITHMS.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select>
        <div className="flex min-w-[160px] items-center gap-2 rounded-xl border border-green-100 bg-green-50 px-3"><KeyRound size={15} className="text-black" /><input value={key} onChange={(e) => setKey(e.target.value)} className="min-w-0 flex-1 bg-transparent py-2 text-xs outline-none" placeholder={selected.keyLabel} /></div>
        <button onClick={() => setEncrypt((value) => !value)} className={`flex shrink-0 items-center gap-1 rounded-xl px-3 py-2 text-xs font-bold ${encrypt ? "bg-green-50 text-green-700" : "bg-green-50 text-black"}`}>{encrypt ? <ShieldCheck size={15} /> : <Lock size={15} />}{encrypt ? "Encrypt on" : "Plain text"}</button>
      </div>
      <div className="flex items-end gap-2 rounded-[22px] bg-green-50 p-2"><button className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-black hover:bg-white"><Smile size={20} /></button><textarea rows={1} value={text} onChange={(e) => { setText(e.target.value); onTyping(Boolean(e.target.value)); }} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); submit(); } }} className="max-h-28 min-h-10 flex-1 resize-none bg-transparent py-2 outline-none" placeholder="Write a message and watch it travel securely…" /><button onClick={submit} disabled={!text.trim() || busy} className="brand-gradient grid h-11 w-11 shrink-0 place-items-center rounded-full text-white shadow-lg disabled:opacity-40"><Send size={19} /></button></div>
    </div>
  );
}
