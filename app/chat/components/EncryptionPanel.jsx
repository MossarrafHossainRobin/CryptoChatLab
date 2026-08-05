"use client";

import {
  ArrowDown,
  CheckCircle2,
  KeyRound,
  LockKeyhole,
  UnlockKeyhole,
} from "lucide-react";

export default function EncryptionPanel({ message }) {
  const crypto = message.crypto;

  if (!crypto) return null;

  return (
    <div className="mt-2 overflow-hidden rounded-2xl border border-green-200 bg-white text-left shadow-sm">
      <div className="flex items-center justify-between border-b border-green-100 bg-green-50 px-3 py-2">
        <span className="flex items-center gap-2 text-[11px] font-black uppercase tracking-wider text-green-800">
          <LockKeyhole size={14} />
          Encryption journey
        </span>
        <span className="text-[10px] font-bold text-green-700">
          {crypto.algorithmLabel}
        </span>
      </div>

      <div className="space-y-3 p-3">
        <div>
          <p className="mb-1 text-[9px] font-black uppercase tracking-wider text-slate-400">
            Plaintext
          </p>
          <p className="mb-0 break-words text-xs font-bold text-slate-900">
            {message.text}
          </p>
        </div>

        <div className="flex items-center gap-2 text-[10px] font-bold text-green-700">
          <KeyRound size={13} />
          {crypto.keyLabel}
          <ArrowDown size={13} />
        </div>

        <div>
          <p className="mb-1 text-[9px] font-black uppercase tracking-wider text-slate-400">
            Ciphertext
          </p>
          <p className="mb-0 break-all font-mono text-xs font-black tracking-wider text-green-800">
            {crypto.ciphertext}
          </p>
        </div>

        {crypto.steps?.length > 0 && (
          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
            {crypto.steps.slice(0, 6).map((step) => (
              <div
                key={`${step.index}-${step.plain}`}
                className="rounded-lg bg-slate-50 px-2 py-1.5 text-center"
              >
                <p className="mb-0 font-mono text-[10px] font-black text-slate-700">
                  {step.operation}
                </p>
                <p className="mb-0 mt-0.5 font-mono text-[10px] font-black text-green-700">
                  → {step.cipher}
                </p>
              </div>
            ))}
          </div>
        )}

        <div className="flex items-center gap-2 text-[10px] font-bold text-green-700">
          <UnlockKeyhole size={13} />
          Receiver decrypts successfully
        </div>

        <div className="flex items-start gap-2 rounded-xl bg-green-50 p-2.5">
          <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-green-700" />
          <p className="mb-0 text-[10px] leading-4 text-green-900">
            {crypto.note}
          </p>
        </div>
      </div>
    </div>
  );
}
