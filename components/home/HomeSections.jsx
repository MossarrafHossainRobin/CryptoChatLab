import Link from "next/link";
import { ArrowRight, BookOpen, FlaskConical, LockKeyhole, MessageCircle, ShieldCheck, Trophy } from "lucide-react";
import TransmissionTheatre from "@/components/animation/TransmissionTheatre";
import PublicCryptoBot from "@/components/home/PublicCryptoBot";

const cards = [
  { icon: BookOpen, title: "Learn visually", text: "Understand classical and modern cryptography through clear explanations.", href: "/learn" },
  { icon: FlaskConical, title: "Test algorithms", text: "Encrypt, decrypt and inspect every transformation step in JavaScript.", href: "/algorithm" },
  { icon: Trophy, title: "Solve challenges", text: "Practice with structured tasks and save progress after signing in.", href: "/challenges" }
];

export default function HomeSections() {
  return <div className="home-stack">
    <section className="hero-section home-section">
      <div><span className="eyebrow">Secure learning made visual</span><h1>Learn cryptography by seeing every message move.</h1><p>Explore algorithms, experiment with encryption and chat in a clean Messenger-style learning environment.</p><div className="hero-actions"><Link href="/algorithm" className="primary-button">Explore Algorithms <ArrowRight size={18}/></Link><Link href="/learn" className="secondary-button">Start Learning</Link></div></div>
      <div className="hero-shield"><ShieldCheck size={78}/><span>Protected</span></div>
    </section>

    <section className="home-section"><div className="section-heading"><span className="eyebrow">What you can do</span><h2>Three ways to master cryptography</h2></div><div className="feature-grid">{cards.map(({icon: Icon,...card})=><Link key={card.title} href={card.href} className="feature-card"><Icon/><h3>{card.title}</h3><p>{card.text}</p><span>Explore <ArrowRight size={16}/></span></Link>)}</div></section>

    <section className="home-section split-section"><div><span className="eyebrow">Live security story</span><h2>The hacker captures only ciphertext</h2><p>The sender encrypts the message, the attacker fails to read it and the receiver safely decrypts it.</p><div className="security-points"><span><LockKeyhole/> Key-based protection</span><span><MessageCircle/> Real message flow</span></div></div><TransmissionTheatre algorithm="AES" pulse={1}/></section>

    <section className="home-section"><div className="section-heading"><span className="eyebrow">Messenger-style tutor</span><h2>Ask CryptoBot without logging in</h2></div><PublicCryptoBot/></section>

    <section className="home-section cta-section"><div><span className="eyebrow light">Ready to practice?</span><h2>Build confidence through challenges and secure chat.</h2><p>Sign in once to create your Firestore profile, state, presence and chat workspace automatically.</p></div><Link href="/login" className="white-button">Create free account <ArrowRight size={18}/></Link></section>
  </div>;
}
