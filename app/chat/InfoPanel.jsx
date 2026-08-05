"use client";

import { CheckCircle2, KeyRound, ShieldCheck, X } from "lucide-react";
import { useEffect, useState } from "react";
import { getInitials, getName } from "./lib/chat";

export default function InfoPanel({ activeUser, conversation, saving, onSave, onClose }) {
  const [algorithm, setAlgorithm] = useState("caesar");
  const [secretKey, setSecretKey] = useState("CRYPTO");

  useEffect(() => {
    setAlgorithm(conversation?.algorithm || "caesar");
    setSecretKey(conversation?.secretKey || "CRYPTO");
  }, [conversation?.algorithm, conversation?.secretKey]);

  if (!activeUser) {
    return (
      <aside className="flex h-full items-center justify-center rounded-[28px] bg-white px-6 text-center">
        <p className="text-sm font-bold text-slate-500">Conversation info</p>
      </aside>
    );
  }

  return (
    <aside className="h-full overflow-y-auto rounded-[28px] bg-white p-5">
      <div className="flex justify-end lg:hidden">
        <button onClick={onClose}>
          <X size={17} />
        </button>
      </div>

      <div className="text-center">
        <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-700 text-lg font-black text-white">
          {getInitials(activeUser)}
        </span>
        <h2 className="mt-3 text-lg font-black text-slate-950">{getName(activeUser)}</h2>
        <p className="text-xs font-semibold text-green-700">Shared crypto room</p>
      </div>

      <div className="mt-6 rounded-3xl border border-green-100 bg-green-50/60 p-4">
        <div className="flex items-center gap-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-green-700 text-white">
            <KeyRound size={18} />
          </span>
          <div>
            <p className="mb-0 text-sm font-black text-slate-950">Shared secret</p>
            <p className="mb-0 text-[11px] text-slate-500">Both students use this key</p>
          </div>
        </div>

        <label className="mt-4 block text-[10px] font-black uppercase text-slate-500">Algorithm</label>
        <select
          value={algorithm}
          onChange={(e) => setAlgorithm(e.target.value)}
          className="mt-1.5 h-11 w-full rounded-xl border border-green-200 bg-white px-3 text-sm font-bold text-green-800"
        >
          <option value="caesar">Caesar Cipher</option>
          <option value="vigenere">Vigenère Cipher</option>
        </select>

        <label className="mt-4 block text-[10px] font-black uppercase text-slate-500">Secret key</label>
        <input
          value={secretKey}
          maxLength={24}
          onChange={(e) =>
            setSecretKey(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""))
          }
          className="mt-1.5 h-11 w-full rounded-xl border border-green-200 bg-white px-3 font-mono text-sm font-black"
        />

        <button
          onClick={() => onSave({ algorithm, secretKey })}
          disabled={saving || !secretKey.trim()}
          className="mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-green-700 text-sm font-black text-white disabled:bg-green-300"
        >
          <CheckCircle2 size={17} />
          {saving ? "Saving..." : "Save secret"}
        </button>
      </div>

      <div className="mt-4 flex gap-2 rounded-2xl bg-amber-50 p-4 text-amber-900">
        <ShieldCheck size={17} className="shrink-0" />
        <p className="mb-0 text-xs leading-5">
          Educational simulation, not real end-to-end encryption.
        </p>
      </div>
    </aside>
  );
}
