import {
  BellOff,
  BookOpen,
  Search,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import Avatar from "./Avatar";
import { getDisplayName } from "../lib/format";

export default function ChatInfoPanel({ otherUser, algorithmLabel }) {
  return (
    <aside className="flex h-full flex-col bg-white p-5">
      <div className="text-center">
        <div className="mx-auto w-fit">
          <Avatar user={otherUser} size="h-20 w-20" showOnline />
        </div>
        <h2 className="mb-0 mt-3 text-lg font-black text-slate-950">
          {getDisplayName(otherUser)}
        </h2>
        <p className="mb-0 mt-1 text-xs font-semibold text-green-700">
          Active now
        </p>
      </div>

      <div className="mt-5 grid grid-cols-3 gap-2">
        {[
          [UserRound, "Profile"],
          [BellOff, "Mute"],
          [Search, "Search"],
        ].map(([Icon, label]) => (
          <button
            key={label}
            type="button"
            className="flex flex-col items-center gap-1.5 rounded-xl p-2 text-xs font-bold text-slate-600 hover:bg-slate-100"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#f0f2f5] text-slate-700">
              <Icon size={18} />
            </span>
            {label}
          </button>
        ))}
      </div>

      <div className="mt-6 rounded-2xl border border-green-100 bg-green-50 p-4">
        <p className="mb-0 flex items-center gap-2 text-xs font-black uppercase tracking-wider text-green-800">
          <BookOpen size={15} />
          Learning mode
        </p>
        <p className="mb-0 mt-2 text-sm font-bold text-slate-900">
          {algorithmLabel}
        </p>
        <p className="mb-0 mt-1 text-xs leading-5 text-slate-500">
          Open the lock under any message to inspect plaintext, key,
          ciphertext, and decryption.
        </p>
      </div>

      <div className="mt-3 flex items-start gap-2 rounded-2xl bg-amber-50 p-4 text-amber-900">
        <ShieldCheck size={17} className="mt-0.5 shrink-0" />
        <p className="mb-0 text-xs leading-5">
          This chat demonstrates cryptography. Caesar and Vigenère are not
          suitable for protecting real private data.
        </p>
      </div>
    </aside>
  );
}
