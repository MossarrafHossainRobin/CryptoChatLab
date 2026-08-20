"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { 
  Binary, 
  BookOpen, 
  KeyRound, 
  ShieldCheck,
  Lock,
  Mail,
  ArrowRight,
  Sparkles,
  Cpu,
  Network,
  Fingerprint,
  GraduationCap,
  Layers,
} from "lucide-react";
import AuthCard from "./AuthCard";
import { useAuth } from "@/contexts/AuthContext";

export default function LoginScreen({ nextPath = "/learn" }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  
  useEffect(() => { 
    if (!loading && user) router.replace(nextPath); 
  }, [loading, user, router, nextPath]);
  
  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-100 p-3 sm:p-6">
      <div className="mx-auto grid min-h-[calc(100vh-1.5rem)] max-w-7xl overflow-hidden rounded-[34px] border border-blue-200 bg-white shadow-2xl shadow-blue-900/10 lg:min-h-[calc(100vh-3rem)] lg:grid-cols-[1.15fr_.85fr]">
        {/* Left Panel - Visual Showcase */}
        <section className="relative hidden overflow-hidden bg-gradient-to-br from-blue-900 via-blue-800 to-blue-900 p-10 text-white lg:flex lg:flex-col lg:justify-between">
          {/* Decorative background elements */}
          <div className="absolute -right-28 -top-28 h-80 w-80 rounded-full bg-blue-600/30 blur-3xl" />
          <div className="absolute -bottom-28 -left-28 h-80 w-80 rounded-full bg-cyan-500/20 blur-3xl" />
          <div className="absolute top-1/2 left-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-500/10 blur-2xl" />
          
          {/* Animated grid pattern */}
          <div className="absolute inset-0 opacity-5">
            <div className="absolute inset-0" style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)", backgroundSize: "40px 40px" }} />
          </div>

          <div className="relative">
            <span className="inline-flex items-center gap-2 rounded-full border border-blue-400/40 bg-blue-500/20 px-4 py-2 text-sm font-black text-blue-100 backdrop-blur">
              <ShieldCheck size={18} />
              Cryptography Learning Platform
            </span>
            
            <h1 className="mt-7 max-w-2xl text-6xl font-black leading-[1.02]">
              Master the Art of{" "}
              <span className="bg-gradient-to-r from-blue-300 to-cyan-300 bg-clip-text text-transparent">
                Encryption
              </span>
            </h1>
            
            <p className="mt-5 max-w-xl text-lg leading-8 text-blue-100">
              Continue with Google in one click or use email. Your journey into 
              cryptographic algorithms starts here.
            </p>
          </div>

          <div className="relative grid grid-cols-3 gap-4">
            {[
              { icon: Cpu, label: "AES & RSA", sub: "Modern ciphers" },
              { icon: Fingerprint, label: "Playfair", sub: "Classic cipher" },
              { icon: Network, label: "Hash Functions", sub: "SHA & MD5" },
            ].map(({ icon: Icon, label, sub }) => (
              <div key={label} className="rounded-3xl border border-white/10 bg-white/5 p-4 backdrop-blur">
                <Icon className="text-blue-300" size={24} />
                <p className="mt-3 text-sm font-black">{label}</p>
                <p className="mt-1 text-xs text-blue-300">{sub}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Right Panel - Auth Form */}
        <section className="flex items-center justify-center p-4 sm:p-8 lg:p-12">
          <AuthCard nextPath={nextPath} />
        </section>
      </div>
    </main>
  );
}