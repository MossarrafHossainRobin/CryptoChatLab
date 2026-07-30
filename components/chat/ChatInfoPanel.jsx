"use client";

import { AlertTriangle, BookOpen, CheckCircle2, KeyRound, Shield, X } from "lucide-react";
import { ALGORITHMS, ALGORITHM_DESCRIPTIONS } from "@/lib/constants";
import TransmissionTheatre from "@/components/animation/TransmissionTheatre";

export default function ChatInfoPanel({ algorithmId, inspection, animationPulse, onClose, mobile = false }) {
  const algorithm = ALGORITHMS.find((item) => item.id === algorithmId) || ALGORITHMS[0];
  return (
    <aside className={`${mobile ? "fixed inset-0 z-[70] flex" : "hidden lg:flex"} min-h-0 flex-col border-l border-green-100 bg-white`}>
      <div className="flex h-[68px] items-center justify-between border-b border-green-100 px-4"><div><h3 className="font-black">Algorithm inspector</h3><p className="text-xs text-black">Live learning details</p></div>{mobile && <button onClick={onClose} className="grid h-10 w-10 place-items-center rounded-full bg-green-50"><X size={18} /></button>}</div>
      <div className="panel-scroll min-h-0 flex-1 p-3">
        <TransmissionTheatre algorithm={algorithm.id} pulse={animationPulse} compact />
        <div className="mt-3 rounded-3xl border border-green-100 bg-green-50 p-4"><div className="flex items-start gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-green-600 text-white"><BookOpen size={19} /></span><div><div className="text-xs font-bold uppercase tracking-wider text-green-500">Selected algorithm</div><h4 className="mt-0.5 font-black text-green-950">{algorithm.name}</h4><p className="mt-1 text-xs leading-5 text-green-800">{ALGORITHM_DESCRIPTIONS[algorithm.id]}</p></div></div></div>
        <div className="mt-3 grid grid-cols-2 gap-2 text-xs"><div className="rounded-2xl bg-green-50 p-3"><span className="text-black">Category</span><strong className="mt-1 block">{algorithm.category}</strong></div><div className="rounded-2xl bg-green-50 p-3"><span className="text-black">Security</span><strong className={`mt-1 block ${algorithm.status === "Modern" ? "text-green-600" : algorithm.status === "Legacy" ? "text-black" : "text-amber-600"}`}>{algorithm.status}</strong></div></div>
        {algorithm.status !== "Modern" && <div className="mt-3 flex gap-2 rounded-2xl bg-amber-50 p-3 text-xs leading-5 text-amber-800"><AlertTriangle size={18} className="mt-0.5 shrink-0" /><span>Use this cipher for coursework simulation only, not to protect sensitive information.</span></div>}
        {inspection ? <div className="mt-4"><div className="mb-2 flex items-center gap-2"><Shield size={17} className="text-green-600" /><h4 className="font-black">Latest simulation</h4></div><div className="rounded-2xl bg-black p-3 text-xs text-white"><div className="mb-1 text-[10px] uppercase tracking-widest text-green-300">Output</div><div className="max-h-28 overflow-auto break-all font-mono">{inspection.output}</div></div><div className="mt-3 space-y-2">{(inspection.steps || []).map((item, index) => <div key={`${item.title}-${index}`} className="rounded-2xl border border-green-100 p-3"><div className="flex items-start gap-2"><CheckCircle2 size={16} className="mt-0.5 shrink-0 text-green-500" /><div><div className="text-sm font-bold">{item.title}</div><p className="mt-1 text-xs leading-5 text-black">{item.description}</p>{item.formula && <code className="mt-2 block rounded-lg bg-green-50 px-2 py-1 text-[10px] text-green-700">{item.formula}</code>}</div></div></div>)}</div></div> : <div className="mt-4 rounded-3xl border border-dashed border-green-100 p-5 text-center"><KeyRound className="mx-auto text-green-700" /><p className="mt-2 text-sm font-bold text-black">Send or decrypt a message</p><p className="mt-1 text-xs text-black">The calculation steps will appear here.</p></div>}
      </div>
    </aside>
  );
}
