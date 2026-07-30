"use client";

import Link from "next/link";
import { ArrowRight, BookOpen, CheckCircle2, Search, ShieldCheck } from "lucide-react";
import { useMemo, useState } from "react";
import { ALGORITHMS, ALGORITHM_DESCRIPTIONS } from "@/lib/constants";
import { useAppState } from "@/contexts/AppStateContext";
import { useAuth } from "@/contexts/AuthContext";

export default function LearningDashboard() {
  const { state, patchState } = useAppState();
  const { user } = useAuth();
  const [search, setSearch] = useState("");
  const filtered = useMemo(() => ALGORITHMS.filter((item) => `${item.name} ${item.category}`.toLowerCase().includes(search.toLowerCase())), [search]);
  const practiced = Object.keys(state.progress || {}).length;
  return (
    <div className="mx-auto max-w-[1400px]">
      <section className="brand-gradient relative overflow-hidden rounded-[32px] p-6 text-white shadow-xl sm:p-9"><div className="absolute -right-10 -top-20 h-72 w-72 rounded-full bg-white/10" /><div className="relative max-w-3xl"><span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-bold"><ShieldCheck size={15} />Interactive Cryptography Course</span><h2 className="mt-4 text-3xl font-black sm:text-5xl">Learn algorithms by sending real messages.</h2><p className="mt-4 max-w-2xl text-sm leading-7 text-green-100 sm:text-base">Learn and simulate without an account. Log in only when you want to solve challenges, save progress or chat with classmates.</p><div className="mt-6 flex flex-wrap gap-3"><Link href="/lab" className="rounded-2xl bg-white px-5 py-3 font-black text-green-700 no-underline">Open algorithm lab</Link><Link href={user ? "/chat" : "/login?next=%2Fchat"} className="rounded-2xl bg-white/10 px-5 py-3 font-black text-white no-underline ring-1 ring-white/30">{user ? "Open real-time chat" : "Log in for chat & progress"}</Link></div></div></section>
      <section className="mt-6 grid gap-4 sm:grid-cols-3"><div className="rounded-3xl bg-white p-5 shadow-sm"><span className="text-xs font-bold uppercase text-black">Algorithms</span><div className="mt-1 text-3xl font-black">{ALGORITHMS.length}</div></div><div className="rounded-3xl bg-white p-5 shadow-sm"><span className="text-xs font-bold uppercase text-black">Practised</span><div className="mt-1 text-3xl font-black text-green-600">{practiced}</div></div><div className="rounded-3xl bg-white p-5 shadow-sm"><span className="text-xs font-bold uppercase text-black">Course progress</span><div className="mt-2 h-3 overflow-hidden rounded-full bg-green-50"><div className="h-full rounded-full bg-green-500" style={{ width: `${Math.round((practiced / ALGORITHMS.length) * 100)}%` }} /></div><div className="mt-1 text-xs text-black">{Math.round((practiced / ALGORITHMS.length) * 100)}%</div></div></section>
      <div className="mt-7 flex flex-col justify-between gap-3 sm:flex-row sm:items-center"><div><h3 className="text-2xl font-black">Course modules</h3><p className="text-sm text-black">Classical substitution, transposition and modern cryptography.</p></div><div className="flex items-center gap-2 rounded-2xl bg-white px-3 shadow-sm"><Search size={18} className="text-black" /><input value={search} onChange={(e) => setSearch(e.target.value)} className="bg-transparent py-3 outline-none" placeholder="Search algorithms" /></div></div>
      <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">{filtered.map((item, index) => { const done = state.progress?.[item.id]?.attempts > 0; return <article key={item.id} className="group rounded-[28px] border border-green-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"><div className="flex items-start justify-between"><span className="grid h-12 w-12 place-items-center rounded-2xl bg-green-50 font-black text-green-600">{String(index + 1).padStart(2, "0")}</span>{done && <span className="flex items-center gap-1 rounded-full bg-green-50 px-2 py-1 text-[10px] font-black text-green-700"><CheckCircle2 size={13} />Practised</span>}</div><span className="mt-5 block text-[10px] font-bold uppercase tracking-widest text-green-500">{item.category} · {item.level}</span><h4 className="mt-1 text-lg font-black">{item.name}</h4><p className="mt-2 min-h-16 text-sm leading-6 text-black">{ALGORITHM_DESCRIPTIONS[item.id]}</p><Link href="/lab" onClick={() => patchState({ selectedAlgorithm: item.id })} className="mt-4 flex items-center justify-between rounded-2xl bg-green-50 px-4 py-3 font-bold text-black no-underline group-hover:bg-green-600 group-hover:text-white"><span className="flex items-center gap-2"><BookOpen size={17} />Open lesson</span><ArrowRight size={17} /></Link></article>; })}</div>
    </div>
  );
}
