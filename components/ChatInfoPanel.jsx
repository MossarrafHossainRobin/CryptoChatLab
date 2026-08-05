"use client";
import {
  CheckCircle2,
  KeyRound,
  LockKeyhole,
  ShieldCheck,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import Avatar from "./Avatar";
import { getDisplayName } from "../lib/format";

export default function ChatInfoPanel({
  otherUser,
  conversation,
  onSave,
  onClose,
  saving,
}) {
  const [algorithm, setAlgorithm] = useState("caesar");
  const [secretKey, setSecretKey] = useState("CRYPTO");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setAlgorithm(conversation?.algorithm || "caesar");
    setSecretKey(conversation?.secretKey || "CRYPTO");
  }, [conversation?.algorithm, conversation?.secretKey]);

  async function save() {
    await onSave({ algorithm, secretKey });
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1400);
  }

  return (
    <aside className="flex h-full flex-col overflow-y-auto rounded-l-[26px] bg-white p-5">
      <div className="flex justify-end lg:hidden">
        <button
          type="button"
          onClick={onClose}
          className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-600"
        >
          <X size={17} />
        </button>
      </div>

      <div className="text-center">
        <div className="mx-auto w-fit">
          <Avatar user={otherUser} size="h-20 w-20" showOnline />
        </div>
        <h2 className="mb-0 mt-3 text-lg font-black text-slate-950">
          {getDisplayName(otherUser)}
        </h2>
        <p className="mb-0 mt-1 text-xs font-semibold text-green-700">
          Shared crypto learning room
        </p>
      </div>

      <div className="mt-6 rounded-3xl border border-green-100 bg-green-50/60 p-4">
        <div className="flex items-center gap-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-green-700 text-white">
            <KeyRound size={18} />
          </span>
          <div>
            <p className="mb-0 text-sm font-black text-slate-950">
              Shared secret key
            </p>
            <p className="mb-0 text-[11px] text-slate-500">
              Both students use the same key
            </p>
          </div>
        </div>

        <label className="mt-4 block text-[10px] font-black uppercase tracking-wider text-slate-500">
          Algorithm
        </label>
        <select
          value={algorithm}
          onChange={(event) => setAlgorithm(event.target.value)}
          className="mt-1.5 h-11 w-full rounded-xl border border-green-200 bg-white px-3 text-sm font-bold text-green-800 outline-none"
        >
          <option value="caesar">Caesar Cipher</option>
          <option value="vigenere">Vigenère Cipher</option>
        </select>

        <label className="mt-4 block text-[10px] font-black uppercase tracking-wider text-slate-500">
          Secret key
        </label>
        <input
          value={secretKey}
          maxLength={24}
          onChange={(event) =>
            setSecretKey(
              event.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "")
            )
          }
          className="mt-1.5 h-11 w-full rounded-xl border border-green-200 bg-white px-3 font-mono text-sm font-black tracking-wider text-slate-900 outline-none focus:ring-4 focus:ring-green-100"
        />

        <button
          type="button"
          onClick={save}
          disabled={saving || !secretKey.trim()}
          className="mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-green-700 text-sm font-black text-white hover:bg-green-800 disabled:bg-green-300"
        >
          {saved ? <CheckCircle2 size={17} /> : <LockKeyhole size={17} />}
          {saved ? "Secret saved" : saving ? "Saving..." : "Save shared secret"}
        </button>
      </div>

      <div className="mt-4 flex items-start gap-2 rounded-2xl bg-amber-50 p-4 text-amber-900">
        <ShieldCheck size={17} className="mt-0.5 shrink-0" />
        <p className="mb-0 text-xs leading-5">
          Messages appear as ciphertext first. Use the shared key to decrypt.
          This is a teaching simulation, not production end-to-end encryption.
        </p>
      </div>
    </aside>
  );
}
