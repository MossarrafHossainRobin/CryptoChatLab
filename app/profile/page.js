"use client";

import { CalendarClock, LogOut, MonitorSmartphone, Save, ShieldCheck, UserRound } from "lucide-react";
import AppShell from "@/components/layout/AppShell";
import Avatar from "@/components/common/Avatar";
import { useAuth } from "@/contexts/AuthContext";
import { useAppState } from "@/contexts/AppStateContext";

export default function ProfilePage() {
  const { user, logout, expiresAt } = useAuth();
  const { state, patchState } = useAppState();
  const used = Object.values(state.progress || {}).reduce((sum, item) => sum + (item.attempts || 0), 0);
  return (
    <AppShell requireAuth title="Profile & Device State" subtitle="Your learning preferences are restored across sessions">
      <div className="mx-auto grid max-w-5xl gap-5 lg:grid-cols-[320px_minmax(0,1fr)]">
        <aside className="rounded-[30px] bg-white p-6 text-center shadow-sm"><Avatar user={user} size="lg" online className="mx-auto w-fit" /><h2 className="mt-4 text-xl font-black">{user?.displayName || "Learner"}</h2><p className="text-sm text-black">{user?.email}</p><span className="mt-3 inline-flex items-center gap-1 rounded-full bg-green-50 px-3 py-1 text-xs font-bold text-green-700"><ShieldCheck size={14} />Authenticated student</span><div className="mt-6 grid grid-cols-2 gap-2"><div className="rounded-2xl bg-green-50 p-3"><div className="text-2xl font-black text-green-600">{Object.keys(state.progress || {}).length}</div><div className="text-[10px] uppercase text-black">Algorithms</div></div><div className="rounded-2xl bg-green-50 p-3"><div className="text-2xl font-black text-green-600">{used}</div><div className="text-[10px] uppercase text-black">Attempts</div></div></div><button onClick={logout} className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-green-50 py-3 font-bold text-black"><LogOut size={18} />Log out</button></aside>
        <section className="space-y-5"><div className="rounded-[30px] bg-white p-6 shadow-sm"><div className="flex items-start gap-3"><span className="grid h-11 w-11 place-items-center rounded-2xl bg-green-50 text-green-600"><CalendarClock /></span><div><h3 className="font-black">Six-month remembered login</h3><p className="mt-1 text-sm leading-6 text-black">Firebase local persistence keeps the authenticated device signed in, while the application expiry guard ends the remembered session after 180 days.</p><div className="mt-3 rounded-2xl bg-green-50 p-3 text-sm"><strong>Session expiry:</strong> {expiresAt ? new Date(expiresAt).toLocaleString() : "Session-only login"}</div></div></div></div>
          <div className="rounded-[30px] bg-white p-6 shadow-sm"><div className="mb-4 flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-2xl bg-green-50 text-green-700"><MonitorSmartphone /></span><div><h3 className="font-black">Remember my learning state</h3><p className="text-sm text-black">These settings are saved locally and in Firestore.</p></div></div><div className="space-y-3"><label className="flex items-center justify-between rounded-2xl bg-green-50 p-4"><span><strong className="block text-sm">Show sender–hacker animation</strong><small className="text-black">Replay the encrypted packet journey in chat.</small></span><input type="checkbox" checked={state.showTransmission} onChange={(e) => patchState({ showTransmission: e.target.checked })} className="h-5 w-5 accent-green-600" /></label><label className="block rounded-2xl bg-green-50 p-4"><span className="mb-2 block text-sm font-bold">Default algorithm</span><select value={state.selectedAlgorithm} onChange={(e) => patchState({ selectedAlgorithm: e.target.value })} className="w-full rounded-xl border border-green-100 bg-white p-3"><option value="caesar">Caesar Cipher</option><option value="vigenere">Vigenère Cipher</option><option value="aes">AES-GCM</option><option value="rsa">RSA-OAEP</option></select></label></div><div className="mt-4 flex items-center gap-2 text-xs text-green-700"><Save size={15} />Changes save automatically.</div></div>
          <div className="rounded-[30px] border border-green-100 bg-green-50 p-6"><div className="flex gap-3"><UserRound className="shrink-0 text-green-600" /><div><h3 className="font-black text-green-950">Privacy note</h3><p className="mt-1 text-sm leading-6 text-green-800">Encrypted chat documents store ciphertext and algorithm metadata, not the plaintext or shared key. All algorithm calculations run locally in your browser with JavaScript. Firestore stores chat ciphertext and learning progress only.</p></div></div></div></section>
      </div>
    </AppShell>
  );
}
