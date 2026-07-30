"use client";

import { CheckCircle2, KeyRound, Trophy } from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { runCrypto } from "@/lib/api";
import { useAppState } from "@/contexts/AppStateContext";
import { useAuth } from "@/contexts/AuthContext";

const challenges = [
  { id: "c1", title: "Caesar Rescue", description: "Decrypt KHOOR ZRUOG using key 3.", algorithm: "caesar", key: "3", cipher: "KHOOR ZRUOG", answer: "HELLO WORLD", points: 100 },
  { id: "c2", title: "Vigenère Dawn", description: "Recover the famous message using keyword LEMON.", algorithm: "vigenere", key: "LEMON", cipher: "LXFOPV EF RNHR", answer: "ATTACK AT DAWN", points: 180 },
  { id: "c3", title: "Rail Fence Intercept", description: "Decrypt the intercepted three-rail packet.", algorithm: "railfence", key: "3", cipher: "WECRLTEERDSOEEFEAOCAIVDEN", answer: "WEAREDISCOVEREDFLEEATONCE", points: 220 }
];

export default function ChallengeBoard() {
  const { state, patchState } = useAppState();
  const { user } = useAuth();
  const router = useRouter();
  const [answers, setAnswers] = useState({});
  const [feedback, setFeedback] = useState({});
  const solve = async (challenge) => {
    if (!user) {
      router.push(`/login?next=${encodeURIComponent("/challenges")}`);
      return;
    }
    try {
      const result = await runCrypto({ algorithm: challenge.algorithm, operation: "decrypt", text: challenge.cipher, key: challenge.key, params: {} });
      const userAnswer = (answers[challenge.id] || "").replace(/\s+/g, "").toUpperCase();
      const expected = challenge.answer.replace(/\s+/g, "").toUpperCase();
      const correct = userAnswer === expected;
      setFeedback((current) => ({ ...current, [challenge.id]: correct ? `Correct! Backend result: ${result.output}` : "Not correct yet. Review the algorithm steps and try again." }));
      if (correct && !state.completedChallenges.includes(challenge.id)) patchState({ completedChallenges: [...state.completedChallenges, challenge.id] });
    } catch (error) { setFeedback((current) => ({ ...current, [challenge.id]: error.message })); }
  };
  const score = challenges.filter((item) => state.completedChallenges.includes(item.id)).reduce((sum, item) => sum + item.points, 0);
  return (
    <div className="mx-auto max-w-5xl"><div className="mb-6 flex flex-col justify-between gap-4 rounded-[30px] bg-black p-6 text-white sm:flex-row sm:items-center"><div><span className="text-xs font-bold uppercase tracking-widest text-green-300">Challenge arena</span><h2 className="mt-1 text-3xl font-black">Decrypt. Explain. Master.</h2><p className="mt-2 text-sm text-green-700">Browse freely. Log in only when you check an answer so your score and progress can be saved.</p></div><div className="rounded-3xl bg-white/10 px-6 py-4 text-center"><Trophy className="mx-auto text-amber-300" /><div className="mt-1 text-2xl font-black">{score}</div><div className="text-[10px] uppercase tracking-wider text-green-700">Total points</div></div></div>
      <div className="space-y-4">{challenges.map((challenge, index) => { const complete = state.completedChallenges.includes(challenge.id); return <article key={challenge.id} className="rounded-[28px] border border-green-100 bg-white p-5 shadow-sm"><div className="flex flex-wrap items-start justify-between gap-3"><div className="flex gap-3"><span className={`grid h-11 w-11 place-items-center rounded-2xl font-black ${complete ? "bg-green-100 text-green-700" : "bg-green-50 text-green-600"}`}>{complete ? <CheckCircle2 /> : index + 1}</span><div><h3 className="font-black">{challenge.title}</h3><p className="mt-1 text-sm text-black">{challenge.description}</p></div></div><span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-black text-amber-700">+{challenge.points} pts</span></div><div className="mt-4 rounded-2xl bg-black p-4 font-mono text-sm text-green-100"><div className="mb-1 text-[10px] uppercase tracking-widest text-black">Intercepted ciphertext</div>{challenge.cipher}</div><div className="mt-3 flex flex-col gap-2 sm:flex-row"><div className="flex flex-1 items-center gap-2 rounded-2xl border border-green-100 px-3"><KeyRound size={17} className="text-black" /><input value={answers[challenge.id] || ""} onChange={(e) => setAnswers({ ...answers, [challenge.id]: e.target.value })} className="w-full py-3 outline-none" placeholder="Type recovered plaintext" /></div><button onClick={() => solve(challenge)} className="rounded-2xl bg-green-600 px-5 py-3 font-black text-white">Check answer</button></div>{feedback[challenge.id] && <div className={`mt-3 rounded-2xl p-3 text-sm ${complete ? "bg-green-50 text-green-700" : "bg-amber-50 text-amber-800"}`}>{feedback[challenge.id]}</div>}</article>; })}</div>
    </div>
  );
}
