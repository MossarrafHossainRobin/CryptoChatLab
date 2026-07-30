"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Binary, Braces, KeyRound, MessageCircleMore } from "lucide-react";
import AuthCard from "@/components/auth/AuthCard";
import { useAuth } from "@/contexts/AuthContext";

export default function LoginScreen({ nextPath = "/chat" }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  useEffect(() => { if (!loading && user) router.replace(nextPath); }, [loading, user, router, nextPath]);
  return (
    <main className="relative min-h-screen overflow-hidden bg-black px-4 py-8 sm:px-8">
      <div className="absolute inset-0 opacity-50 [background-image:radial-gradient(circle_at_20%_20%,#5b5ce2_0,transparent_32%),radial-gradient(circle_at_80%_20%,#06b6d4_0,transparent_27%),radial-gradient(circle_at_50%_100%,#7c3aed_0,transparent_35%)]" />
      <div className="relative mx-auto grid min-h-[calc(100vh-4rem)] max-w-7xl items-center gap-10 lg:grid-cols-[1.1fr_.9fr]">
        <section className="hidden text-white lg:block"><span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-bold ring-1 ring-white/20"><MessageCircleMore size={18} /> Messenger-style cryptography classroom</span><h1 className="mt-6 max-w-3xl text-6xl font-black leading-[1.05]">Chat in real time. Watch encryption defeat the attacker.</h1><p className="mt-5 max-w-2xl text-lg leading-8 text-green-700">Learning and simulation remain public. Sign in when you need saved progress, challenges and private chat.</p><div className="mt-8 grid max-w-2xl grid-cols-3 gap-4">{[[KeyRound,"11 algorithms"],[Binary,"Live simulation"],[Braces,"JavaScript engine"]].map(([Icon,label]) => <div key={label} className="rounded-3xl bg-white/10 p-4 ring-1 ring-white/10"><Icon className="text-green-300" /><div className="mt-3 font-bold">{label}</div></div>)}</div></section>
        <div className="flex justify-center"><AuthCard nextPath={nextPath} /></div>
      </div>
    </main>
  );
}
