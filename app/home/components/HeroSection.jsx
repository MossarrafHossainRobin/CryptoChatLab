"use client";

import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  KeyRound,
  Sparkles,
  Shield,
  Lock,
  Cpu,
  Network,
  Binary,
  Layers,
  Zap,
  ChevronRight,
  Play,
} from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { useMemo } from "react";

// Algorithm data for visualization
const ALGORITHMS = [
  { name: "AES", fullName: "Advanced Encryption Standard", color: "from-blue-500 to-blue-700", icon: Lock, difficulty: "Beginner" },
  { name: "RSA", fullName: "Rivest–Shamir–Adleman", color: "from-indigo-500 to-indigo-700", icon: Shield, difficulty: "Intermediate" },
  { name: "Playfair", fullName: "Playfair Cipher", color: "from-sky-500 to-sky-700", icon: KeyRound, difficulty: "Beginner" },
  { name: "DES", fullName: "Data Encryption Standard", color: "from-blue-600 to-blue-800", icon: Cpu, difficulty: "Intermediate" },
  { name: "SHA-256", fullName: "Secure Hash Algorithm", color: "from-cyan-500 to-cyan-700", icon: Binary, difficulty: "Advanced" },
];

// Animated background patterns
const GRID_PATTERNS = [
  { pattern: "▀", x: "5%", y: "10%", size: "text-7xl", opacity: 0.08, delay: 0 },
  { pattern: "▄", x: "15%", y: "70%", size: "text-6xl", opacity: 0.06, delay: 0.5 },
  { pattern: "█", x: "25%", y: "30%", size: "text-8xl", opacity: 0.05, delay: 1 },
  { pattern: "▀", x: "35%", y: "85%", size: "text-5xl", opacity: 0.07, delay: 1.5 },
  { pattern: "▄", x: "45%", y: "15%", size: "text-7xl", opacity: 0.06, delay: 2 },
  { pattern: "█", x: "55%", y: "65%", size: "text-6xl", opacity: 0.08, delay: 0.8 },
  { pattern: "▀", x: "65%", y: "45%", size: "text-8xl", opacity: 0.05, delay: 1.2 },
  { pattern: "▄", x: "75%", y: "20%", size: "text-5xl", opacity: 0.07, delay: 0.3 },
  { pattern: "█", x: "85%", y: "75%", size: "text-7xl", opacity: 0.06, delay: 1.8 },
  { pattern: "▀", x: "92%", y: "50%", size: "text-6xl", opacity: 0.08, delay: 2.5 },
];

// Algorithm cards for visual showcase
const ALGORITHM_CARDS = [
  { name: "Playfair Cipher", description: "Classic digraph substitution cipher", icon: KeyRound, color: "bg-sky-100 text-sky-700", border: "border-sky-200", difficulty: "Easy" },
  { name: "AES Encryption", description: "Industry-standard symmetric encryption", icon: Lock, color: "bg-blue-100 text-blue-700", border: "border-blue-200", difficulty: "Medium" },
  { name: "RSA Algorithm", description: "Public-key cryptosystem for secure data", icon: Shield, color: "bg-indigo-100 text-indigo-700", border: "border-indigo-200", difficulty: "Hard" },
  { name: "SHA-256 Hash", description: "Cryptographic hash function for integrity", icon: Binary, color: "bg-cyan-100 text-cyan-700", border: "border-cyan-200", difficulty: "Medium" },
  { name: "DES Cipher", description: "Data Encryption Standard legacy system", icon: Cpu, color: "bg-blue-100 text-blue-800", border: "border-blue-300", difficulty: "Easy" },
  { name: "Diffie-Hellman", description: "Key exchange protocol for secure communication", icon: Network, color: "bg-sky-100 text-sky-800", border: "border-sky-300", difficulty: "Hard" },
];

function AnimatedGridPattern({ pattern, x, y, size, opacity, delay }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ 
        opacity: [opacity, opacity * 1.5, opacity],
        scale: [1, 1.1, 1],
        rotate: [0, 3, 0]
      }}
      transition={{
        duration: 8,
        repeat: Infinity,
        delay,
        ease: "easeInOut"
      }}
      className={`absolute font-mono font-black text-blue-900 select-none pointer-events-none ${size}`}
      style={{ left: x, top: y }}
    >
      {pattern}
    </motion.div>
  );
}

function FloatingAlgorithmIcon({ algorithm, index, reduceMotion }) {
  const positions = [
    { left: "10%", top: "20%", duration: 12, delay: 0 },
    { left: "85%", top: "15%", duration: 10, delay: 1 },
    { left: "75%", top: "75%", duration: 14, delay: 2 },
    { left: "15%", top: "80%", duration: 11, delay: 0.5 },
    { left: "50%", top: "10%", duration: 13, delay: 1.5 },
  ];

  const pos = positions[index % positions.length];
  const Icon = algorithm.icon;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0 }}
      animate={reduceMotion ? { opacity: 0.4, scale: 1 } : {
        opacity: [0.3, 0.6, 0.3],
        scale: [1, 1.15, 1],
        y: [0, -20, 0],
        x: [0, 15, 0]
      }}
      transition={{
        duration: pos.duration,
        repeat: reduceMotion ? 0 : Infinity,
        delay: pos.delay,
        ease: "easeInOut"
      }}
      className="absolute hidden md:flex items-center justify-center"
      style={{ left: pos.left, top: pos.top }}
    >
      <div className={`p-4 rounded-2xl bg-gradient-to-br ${algorithm.color} shadow-2xl backdrop-blur`}>
        <Icon size={32} className="text-white" />
      </div>
    </motion.div>
  );
}

function AlgorithmCard({ algorithm, index }) {
  const Icon = algorithm.icon;
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      whileHover={{ scale: 1.05, rotate: -1 }}
      className="group relative overflow-hidden rounded-2xl bg-white shadow-lg border border-blue-100 hover:shadow-2xl transition-all duration-300"
    >
      <div className={`absolute inset-0 bg-gradient-to-br ${algorithm.color} opacity-0 group-hover:opacity-5 transition-opacity`} />
      <div className="relative p-6">
        <div className="flex items-start justify-between mb-4">
          <div className={`p-3 rounded-xl ${algorithm.color.replace('from-', 'bg-').replace('to-', 'to-')}`}>
            <Icon size={28} className="text-white" />
          </div>
          <span className="text-xs font-bold px-3 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
            {algorithm.difficulty}
          </span>
        </div>
        <h3 className="text-xl font-black text-slate-900 mb-1">{algorithm.name}</h3>
        <p className="text-sm text-slate-600 mb-4">{algorithm.description}</p>
        <Link 
          href={`/learn/${algorithm.name.toLowerCase().replace(/\s+/g, '-')}`}
          className="inline-flex items-center gap-1 text-sm font-bold text-blue-700 hover:text-blue-900 transition-colors"
        >
          Learn more <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>
    </motion.div>
  );
}

function HeroMainContent() {
  return (
    <div className="relative z-20 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className="text-center py-12 sm:py-20">
        {/* Animated badge */}
        <motion.div
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: "spring", stiffness: 200, damping: 20 }}
          className="inline-flex items-center gap-2 rounded-full bg-white/90 backdrop-blur px-4 py-2 shadow-lg border border-blue-200"
        >
          <Zap size={16} className="text-blue-600" />
          <span className="text-sm font-black text-blue-800">Cryptography Learning Platform</span>
        </motion.div>

        {/* Main headline */}
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          className="mt-8 text-5xl sm:text-6xl lg:text-7xl font-black tracking-tight"
        >
          <span className="text-slate-900">Master </span>
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="bg-gradient-to-r from-blue-600 via-sky-600 to-cyan-600 bg-clip-text text-transparent"
          >
            Cryptographic Algorithms
          </motion.span>
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mt-6 text-lg sm:text-xl text-slate-600 max-w-3xl mx-auto leading-relaxed"
        >
          Interactive visualizations and hands-on exercises for AES, RSA, Playfair, 
          and more. Built for university students to understand complex encryption concepts.
        </motion.p>

        {/* CTA Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="mt-10 flex flex-col sm:flex-row gap-4 justify-center"
        >
          <Link
            href="/learn"
            className="group relative inline-flex items-center justify-center gap-3 rounded-2xl bg-gradient-to-r from-blue-600 to-blue-700 px-8 py-4 text-base font-black text-white shadow-xl shadow-blue-600/30 transition-all hover:shadow-2xl hover:shadow-blue-700/40 hover:scale-105"
          >
            <BookOpen size={20} />
            Start Learning
            <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
          </Link>
          
          <Link
            href="/algorithms"
            className="inline-flex items-center justify-center gap-3 rounded-2xl bg-white/90 backdrop-blur px-8 py-4 text-base font-black text-blue-700 border-2 border-blue-200 shadow-lg transition-all hover:bg-blue-50 hover:border-blue-400 hover:scale-105"
          >
            <Play size={20} />
            View Algorithms
          </Link>
        </motion.div>

        {/* Algorithm quick links */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="mt-12 flex flex-wrap justify-center gap-3"
        >
          {ALGORITHMS.map((algo, idx) => (
            <motion.div
              key={algo.name}
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.8 + idx * 0.1, type: "spring", stiffness: 200 }}
            >
              <Link
                href={`/learn/${algo.name.toLowerCase()}`}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/80 backdrop-blur border border-blue-100 text-sm font-bold text-blue-800 hover:bg-blue-50 hover:border-blue-300 transition-all hover:scale-105"
              >
                <algo.icon size={16} className="text-blue-600" />
                {algo.name}
              </Link>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </div>
  );
}

function AlgorithmShowcase() {
  return (
    <section className="relative z-10 bg-gradient-to-b from-white via-blue-50/50 to-white py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900">
            Explore <span className="text-blue-700">Core Algorithms</span>
          </h2>
          <p className="mt-4 text-slate-600 max-w-2xl mx-auto">
            Interactive lessons designed for university-level cryptography courses
          </p>
        </motion.div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {ALGORITHM_CARDS.map((algo, idx) => (
            <AlgorithmCard key={algo.name} algorithm={algo} index={idx} />
          ))}
        </div>
      </div>
    </section>
  );
}

export default function HeroSection() {
  const reduceMotion = useReducedMotion();

  return (
    <div className="relative overflow-hidden bg-gradient-to-b from-blue-50 via-white to-blue-50/30">
      {/* Animated background layers */}
      <div className="absolute inset-0 pointer-events-none">
        {/* Grid patterns */}
        {GRID_PATTERNS.map((pattern, idx) => (
          <AnimatedGridPattern key={idx} {...pattern} />
        ))}
        
        {/* Gradient blobs */}
        <motion.div
          animate={reduceMotion ? {} : {
            scale: [1, 1.2, 1],
            rotate: [0, 45, 0]
          }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          className="absolute -top-40 -left-40 h-[500px] w-[500px] rounded-full bg-blue-200/40 blur-3xl"
        />
        <motion.div
          animate={reduceMotion ? {} : {
            scale: [1, 1.3, 1],
            rotate: [0, -30, 0]
          }}
          transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
          className="absolute -bottom-40 -right-40 h-[600px] w-[600px] rounded-full bg-sky-200/30 blur-3xl"
        />
      </div>

      {/* Floating algorithm icons */}
      {ALGORITHMS.slice(0, 4).map((algo, idx) => (
        <FloatingAlgorithmIcon 
          key={algo.name} 
          algorithm={algo} 
          index={idx} 
          reduceMotion={reduceMotion} 
        />
      ))}

      {/* Main hero content */}
      <HeroMainContent />
      
      {/* Algorithm showcase section */}
      <AlgorithmShowcase />
      
      {/* Bottom fade */}
      <div className="pointer-events-none absolute bottom-0 inset-x-0 h-32 bg-gradient-to-t from-white to-transparent" />
    </div>
  );
}