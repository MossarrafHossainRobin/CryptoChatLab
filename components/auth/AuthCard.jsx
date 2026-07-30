"use client";

import { useState } from "react";
import { Eye, EyeOff, LockKeyhole, Mail, UserRound } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

export default function AuthCard({ nextPath = "/chat" }) {
  const { login, register, loginWithGoogle, resetPassword, authError, setAuthError } = useAuth();
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "", remember: true });
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true); setAuthError(""); setNotice("");
    try {
      if (mode === "register") await register(form); else await login(form);
      window.location.assign(nextPath);
    } catch (error) {
      setAuthError(error.message || "Authentication failed.");
    } finally { setBusy(false); }
  };

  const google = async () => {
    setBusy(true); setAuthError("");
    try {
      const result = await loginWithGoogle();
      if (result) window.location.assign(nextPath);
    } catch (error) { setAuthError(error.message || "Google sign-in failed."); }
    finally { setBusy(false); }
  };

  const forgot = async () => {
    if (!form.email) { setAuthError("Enter your email first."); return; }
    try { await resetPassword(form.email); setNotice("Password reset email sent."); }
    catch (error) { setAuthError(error.message || "Could not send reset email."); }
  };

  return (
    <div className="glass-card w-full max-w-md rounded-[30px] p-6 sm:p-8">
      <div className="mb-6 text-center">
        <div className="brand-gradient mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl text-2xl font-black text-white">C</div>
        <h1 className="text-2xl font-black text-black">{mode === "login" ? "Welcome back" : "Create learner account"}</h1>
        <p className="mt-2 text-sm text-black">One login keeps your chat, algorithm history and course progress available for up to six months.</p>
      </div>

      <button type="button" onClick={google} disabled={busy} className="btn flex w-full items-center justify-center gap-3 rounded-2xl border border-green-100 bg-white py-3 font-semibold text-black shadow-sm hover:bg-green-50">
        <span className="grid h-7 w-7 place-items-center rounded-full bg-white text-lg font-black text-green-600">G</span>
        Continue with Google
      </button>

      <div className="my-5 flex items-center gap-3 text-xs uppercase tracking-[.2em] text-black"><span className="h-px flex-1 bg-slate-200" />or email<span className="h-px flex-1 bg-slate-200" /></div>

      <form onSubmit={submit} className="space-y-4">
        {mode === "register" && (
          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold text-black">Full name</span>
            <div className="flex items-center gap-2 rounded-2xl border border-green-100 bg-white px-3 focus-within:border-green-500 focus-within:ring-4 focus-within:ring-green-100">
              <UserRound size={18} className="text-black" />
              <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full bg-transparent py-3 outline-none" placeholder="Your name" />
            </div>
          </label>
        )}
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold text-black">Email address</span>
          <div className="flex items-center gap-2 rounded-2xl border border-green-100 bg-white px-3 focus-within:border-green-500 focus-within:ring-4 focus-within:ring-green-100">
            <Mail size={18} className="text-black" />
            <input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full bg-transparent py-3 outline-none" placeholder="student@example.com" />
          </div>
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold text-black">Password</span>
          <div className="flex items-center gap-2 rounded-2xl border border-green-100 bg-white px-3 focus-within:border-green-500 focus-within:ring-4 focus-within:ring-green-100">
            <LockKeyhole size={18} className="text-black" />
            <input required minLength={6} type={showPassword ? "text" : "password"} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="w-full bg-transparent py-3 outline-none" placeholder="Minimum 6 characters" />
            <button type="button" onClick={() => setShowPassword((value) => !value)} className="text-black">{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button>
          </div>
        </label>
        <div className="flex items-center justify-between gap-3 text-sm">
          <label className="flex items-center gap-2 text-black"><input type="checkbox" checked={form.remember} onChange={(e) => setForm({ ...form, remember: e.target.checked })} className="h-4 w-4 rounded accent-green-600" />Remember this device</label>
          {mode === "login" && <button type="button" onClick={forgot} className="font-semibold text-green-600 hover:text-green-800">Forgot password?</button>}
        </div>
        {authError && <div className="rounded-2xl bg-green-50 px-4 py-3 text-sm text-red-700">{authError}</div>}
        {notice && <div className="rounded-2xl bg-green-50 px-4 py-3 text-sm text-green-700">{notice}</div>}
        <button disabled={busy} className="btn brand-gradient w-full rounded-2xl border-0 py-3 font-bold text-white shadow-lg shadow-green-200 disabled:opacity-60">{busy ? "Please wait…" : mode === "login" ? "Log in" : "Create account"}</button>
      </form>

      <p className="mt-6 text-center text-sm text-black">
        {mode === "login" ? "New to CryptoChat?" : "Already registered?"}{" "}
        <button onClick={() => { setMode(mode === "login" ? "register" : "login"); setAuthError(""); }} className="font-bold text-green-600">{mode === "login" ? "Create account" : "Log in"}</button>
      </p>
    </div>
  );
}
