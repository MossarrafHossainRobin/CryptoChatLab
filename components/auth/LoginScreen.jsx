"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Binary, BookOpen, KeyRound, MessageCircleMore, ShieldCheck } from "lucide-react";
import AuthCard from "@/components/auth/AuthCard";
import { useAuth } from "@/contexts/AuthContext";

export default function LoginScreen({ nextPath = "/chat" }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  useEffect(() => { if (!loading && user) router.replace(nextPath); }, [loading, user, router, nextPath]);
  return <main className="min-h-screen bg-green-50 p-3 sm:p-6">
    <div className="mx-auto grid min-h-[calc(100vh-1.5rem)] max-w-7xl overflow-hidden rounded-[34px] border border-green-200 bg-white shadow-2xl lg:min-h-[calc(100vh-3rem)] lg:grid-cols-[1.15fr_.85fr]">
      <section className="relative hidden overflow-hidden bg-black p-10 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="absolute -right-28 -top-28 h-80 w-80 rounded-full bg-green-700/40 blur-3xl"/><div className="absolute -bottom-28 -left-28 h-80 w-80 rounded-full bg-green-500/20 blur-3xl"/>
        <div className="relative"><span className="inline-flex items-center gap-2 rounded-full border border-green-500/40 bg-green-500/10 px-4 py-2 text-sm font-black text-green-200"><ShieldCheck size={18}/>One-tap learning account</span><h1 className="mt-7 max-w-2xl text-6xl font-black leading-[1.02]">A landscape gateway to chat, simulate and learn.</h1><p className="mt-5 max-w-xl text-lg leading-8 text-green-50">Continue with Google in one click or use email. Local persistence remembers this device, while Firestore creates the learner workspace after the first successful login.</p></div>
        <div className="relative grid grid-cols-3 gap-4">{[[MessageCircleMore,"Messenger chat"],[Binary,"11 simulators"],[BookOpen,"Saved progress"]].map(([Icon,label])=><div key={label} className="rounded-3xl border border-white/10 bg-white/5 p-4"><Icon className="text-green-300"/><p className="mt-3 text-sm font-black">{label}</p></div>)}</div>
      </section>
      <section className="flex items-center justify-center p-4 sm:p-8 lg:p-12"><AuthCard nextPath={nextPath}/></section>
    </div>
  </main>;
}
