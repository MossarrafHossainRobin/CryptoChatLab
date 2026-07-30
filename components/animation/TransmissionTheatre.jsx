"use client";

import { LockKeyhole, Play, RotateCcw } from "lucide-react";
import { useEffect, useState } from "react";

export default function TransmissionTheatre({ algorithm = "AES", pulse = 0, compact = false }) {
  const [runId, setRunId] = useState(0);
  useEffect(() => { if (pulse) setRunId((value) => value + 1); }, [pulse]);
  return (
    <section className={compact ? "p-2" : "p-3 sm:p-4"}>
      <div key={runId} className={`transmission-stage ${runId ? "is-running" : ""}`}>
        <div className="transmission-wire" />
        <div className="device-node sender"><div className="device-phone"><span className="screen-dot" /></div>Sender device</div>
        <div className="transmission-packet"><LockKeyhole size={15} /><span>{algorithm.toUpperCase()}</span></div>
        <div className="crypto-shield">CRYPTO<br />SLAP!</div>
        <div className="hacker-character" aria-label="Attacker cannot read the encrypted packet">
          <span className="hacker-tear one" /><span className="hacker-tear two" />
          <div className="hacker-head">🥷</div><div className="hacker-body" />
          <div className="mt-1 text-[10px] font-black text-black">Hacker 😭</div>
        </div>
        <div className="device-node receiver"><div className="device-phone"><span className="screen-dot" /></div>Receiver device</div>
        <button onClick={() => setRunId((value) => value + 1)} className="absolute right-3 top-3 z-10 flex items-center gap-1 rounded-full bg-white/90 px-3 py-1.5 text-[11px] font-bold text-green-600 shadow-sm">
          {runId ? <RotateCcw size={13} /> : <Play size={13} />} Replay
        </button>
      </div>
      {!compact && <p className="mt-2 text-center text-xs text-black">The attacker sees ciphertext on the wire; the receiver uses the correct key to recover the message.</p>}
    </section>
  );
}
