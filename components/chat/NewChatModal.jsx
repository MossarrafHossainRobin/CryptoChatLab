"use client";

import { Search, X } from "lucide-react";
import { useMemo, useState } from "react";
import Avatar from "@/components/common/Avatar";

export default function NewChatModal({ open, onClose, users, onSelect }) {
  const [search, setSearch] = useState("");
  const filtered = useMemo(() => users.filter((user) => `${user.displayName} ${user.email}`.toLowerCase().includes(search.toLowerCase())), [users, search]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[80] grid place-items-end bg-black/40 p-0 backdrop-blur-sm sm:place-items-center sm:p-4" onMouseDown={onClose}>
      <div className="max-h-[86dvh] w-full rounded-t-[28px] bg-white shadow-2xl sm:max-w-md sm:rounded-[28px]" onMouseDown={(event) => event.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-green-100 p-4"><div><h3 className="font-black">Start a conversation</h3><p className="text-xs text-black">Choose an enrolled learner</p></div><button onClick={onClose} className="grid h-10 w-10 place-items-center rounded-full bg-green-50"><X size={18} /></button></div>
        <div className="p-4">
          <div className="mb-3 flex items-center gap-2 rounded-2xl bg-green-50 px-3"><Search size={18} className="text-black" /><input autoFocus value={search} onChange={(e) => setSearch(e.target.value)} className="w-full bg-transparent py-3 outline-none" placeholder="Search name or email" /></div>
          <div className="panel-scroll max-h-[55dvh] space-y-1">
            {filtered.map((user) => <button key={user.uid} onClick={() => onSelect(user)} className="flex w-full items-center gap-3 rounded-2xl p-3 text-left hover:bg-green-50"><Avatar user={user} online={user.presence === "online"} /><div className="min-w-0"><div className="truncate font-bold">{user.displayName}</div><div className="truncate text-xs text-black">{user.email}</div></div><span className={`ml-auto text-[10px] font-bold ${user.presence === "online" ? "text-green-600" : "text-black"}`}>{user.presence}</span></button>)}
            {!filtered.length && <p className="py-10 text-center text-sm text-black">No learner found.</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
