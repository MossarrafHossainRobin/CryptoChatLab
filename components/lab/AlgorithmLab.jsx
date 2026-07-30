"use client";

import { Clipboard, KeyRound, Play, RotateCcw, ShieldAlert } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { ALGORITHMS, ALGORITHM_DESCRIPTIONS } from "@/lib/constants";
import { runCrypto } from "@/lib/api";
import { useAppState } from "@/contexts/AppStateContext";
import TransmissionTheatre from "@/components/animation/TransmissionTheatre";

export default function AlgorithmLab() {
  const { state, patchState, markAlgorithmUsed } = useAppState();
  const algorithm = useMemo(() => ALGORITHMS.find((item) => item.id === state.selectedAlgorithm) || ALGORITHMS[0], [state.selectedAlgorithm]);
  const [operation, setOperation] = useState("encrypt");
  const [text, setText] = useState("HELLO CRYPTOGRAPHY");
  const [key, setKey] = useState(algorithm.defaultKey);
  const [params, setParams] = useState({});
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [pulse, setPulse] = useState(0);
  useEffect(() => { setKey(algorithm.defaultKey); setResult(null); setParams({}); }, [algorithm]);

  const run = async () => {
    setBusy(true); setError("");
    try {
      const data = await runCrypto({ algorithm: algorithm.id, operation, text, key, params });
      setResult(data); setPulse((value) => value + 1); markAlgorithmUsed(algorithm.id);
      if (operation === "encrypt" && algorithm.id === "rsa" && data.metadata?.private_key_pem) setParams({ private_key_pem: data.metadata.private_key_pem });
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  };

  const useOutput = () => { if (!result) return; setText(result.output); setOperation(operation === "encrypt" ? "decrypt" : "encrypt"); if (algorithm.id === "rsa" && result.metadata?.private_key_pem) setKey(result.metadata.private_key_pem); };
  return (
    <div className="mx-auto grid max-w-[1500px] gap-5 xl:grid-cols-[360px_minmax(0,1fr)]">
      <aside className="rounded-[28px] border border-green-100 bg-white p-4 shadow-sm">
        <div className="mb-4"><h2 className="text-lg font-black">Algorithm controls</h2><p className="text-xs text-black">Every calculation runs directly in your browser with JavaScript.</p></div>
        <label className="mb-4 block"><span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-black">Algorithm</span><select value={algorithm.id} onChange={(e) => patchState({ selectedAlgorithm: e.target.value })} className="w-full rounded-2xl border border-green-100 bg-green-50 p-3 font-bold outline-none focus:border-green-500">{ALGORITHMS.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
        <div className="mb-4 grid grid-cols-2 rounded-2xl bg-green-50 p-1"><button onClick={() => setOperation("encrypt")} className={`rounded-xl py-2 text-sm font-bold ${operation === "encrypt" ? "bg-white text-green-600 shadow" : "text-black"}`}>Encrypt</button><button onClick={() => setOperation("decrypt")} className={`rounded-xl py-2 text-sm font-bold ${operation === "decrypt" ? "bg-white text-green-600 shadow" : "text-black"}`}>Decrypt</button></div>
        <label className="mb-4 block"><span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-black">Input</span><textarea value={text} onChange={(e) => setText(e.target.value)} rows={7} className="panel-scroll w-full resize-none rounded-2xl border border-green-100 bg-white p-3 font-mono text-sm outline-none focus:border-green-500 focus:ring-4 focus:ring-green-50" placeholder="Enter plaintext or ciphertext" /></label>
        <label className="mb-4 block"><span className="mb-1.5 flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-black"><KeyRound size={13} />{algorithm.id === "rsa" && operation === "decrypt" ? "Private PEM key" : algorithm.keyLabel}</span>{algorithm.id === "rsa" && operation === "decrypt" ? <textarea value={key} onChange={(e) => setKey(e.target.value)} rows={5} className="panel-scroll w-full resize-none rounded-2xl border border-green-100 bg-green-50 p-3 font-mono text-[10px] outline-none focus:border-green-500" placeholder="-----BEGIN PRIVATE KEY-----" /> : <input value={key} onChange={(e) => setKey(e.target.value)} className="w-full rounded-2xl border border-green-100 bg-green-50 p-3 outline-none focus:border-green-500" placeholder={algorithm.keyLabel} />}</label>
        {algorithm.status !== "Modern" && <div className="mb-4 flex gap-2 rounded-2xl bg-amber-50 p-3 text-xs leading-5 text-amber-800"><ShieldAlert size={17} className="mt-0.5 shrink-0" />Educational/legacy cipher; do not use for sensitive data.</div>}
        {error && <div className="mb-4 rounded-2xl bg-green-50 p-3 text-sm text-red-700">{error}</div>}
        <button onClick={run} disabled={busy || !text.trim()} className="btn brand-gradient flex w-full items-center justify-center gap-2 rounded-2xl border-0 py-3 font-black text-white shadow-lg disabled:opacity-50"><Play size={18} />{busy ? "Calculating…" : `Run ${operation}`}</button>
      </aside>

      <section className="min-w-0 space-y-5">
        <TransmissionTheatre algorithm={algorithm.id} pulse={pulse} />
        <div className="rounded-[28px] border border-green-100 bg-white p-5 shadow-sm"><div className="flex flex-wrap items-start justify-between gap-3"><div><span className="text-xs font-bold uppercase tracking-wider text-green-500">{algorithm.category} · {algorithm.level}</span><h2 className="mt-1 text-2xl font-black">{algorithm.name}</h2><p className="mt-2 max-w-3xl text-sm leading-6 text-black">{ALGORITHM_DESCRIPTIONS[algorithm.id]}</p></div><span className={`rounded-full px-3 py-1 text-xs font-black ${algorithm.status === "Modern" ? "bg-green-50 text-green-700" : algorithm.status === "Legacy" ? "bg-green-50 text-red-700" : "bg-amber-50 text-amber-700"}`}>{algorithm.status}</span></div></div>
        {result ? <>
          <div className="rounded-[28px] bg-black p-5 text-white shadow-xl"><div className="mb-3 flex items-center justify-between"><div><span className="text-[10px] font-bold uppercase tracking-[.2em] text-green-300">Output</span><h3 className="font-black">{result.operation === "encrypt" ? "Ciphertext" : "Recovered plaintext"}</h3></div><div className="flex gap-2"><button onClick={() => navigator.clipboard.writeText(result.output)} className="grid h-10 w-10 place-items-center rounded-full bg-white/10 hover:bg-white/20"><Clipboard size={17} /></button><button onClick={useOutput} className="flex items-center gap-1 rounded-full bg-white/10 px-3 text-xs font-bold hover:bg-white/20"><RotateCcw size={14} />Reverse it</button></div></div><pre className="panel-scroll max-h-56 whitespace-pre-wrap break-all rounded-2xl bg-white/5 p-4 font-mono text-sm text-green-50">{result.output}</pre>{result.warning && <p className="mt-3 text-xs leading-5 text-amber-300">{result.warning}</p>}</div>
          {result.metadata?.private_key_pem && <div className="rounded-[28px] border border-amber-200 bg-amber-50 p-5"><h3 className="font-black text-amber-900">Educational RSA private key</h3><p className="my-2 text-xs text-amber-800">Save it locally for the reverse step. Never publish real private keys.</p><pre className="panel-scroll max-h-48 whitespace-pre-wrap break-all rounded-2xl bg-white p-3 font-mono text-[10px]">{result.metadata.private_key_pem}</pre></div>}
          <div className="rounded-[28px] border border-green-100 bg-white p-5 shadow-sm"><h3 className="mb-4 text-lg font-black">Step-by-step simulation</h3><div className="space-y-3">{result.steps.map((item, index) => <article key={`${item.title}-${index}`} className="grid grid-cols-[38px_minmax(0,1fr)] gap-3"><span className="grid h-9 w-9 place-items-center rounded-full bg-green-600 text-sm font-black text-white">{index + 1}</span><div className="rounded-2xl bg-green-50 p-4"><h4 className="font-black">{item.title}</h4><p className="mt-1 text-sm leading-6 text-black">{item.description}</p>{item.formula && <code className="mt-2 block rounded-xl bg-green-50 px-3 py-2 text-xs font-bold text-green-700">{item.formula}</code>}{item.output && <pre className="panel-scroll mt-2 max-h-36 whitespace-pre-wrap break-all rounded-xl bg-white p-3 text-xs">{item.output}</pre>}</div></article>)}</div></div>
        </> : <div className="rounded-[28px] border border-dashed border-slate-300 bg-white p-12 text-center"><Play className="mx-auto text-green-700" size={36} /><h3 className="mt-3 font-black">Ready to simulate</h3><p className="mt-1 text-sm text-black">Choose an operation, enter a message and run the JavaScript implementation.</p></div>}
      </section>
    </div>
  );
}
