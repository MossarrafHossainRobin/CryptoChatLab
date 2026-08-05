"use client";

import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import { formatTime, getInitials, getName } from "./lib/chat";

export default function SideBar({ currentUser, users, conversations, activeUser, onSelectUser }) {
  const [search, setSearch] = useState("");

  const map = useMemo(() => {
    const next = new Map();
    conversations.forEach((c) => {
      const other = c.participants?.find((id) => id !== currentUser.uid);
      if (other) next.set(other, c);
    });
    return next;
  }, [conversations, currentUser.uid]);

  const list = users.filter((u) =>
    `${getName(u)} ${u.email || ""}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <aside className="flex h-full flex-col rounded-[28px] bg-white">
      <div className="p-4">
        <h1 className="text-2xl font-black text-slate-950">Chats</h1>
        <div className="mt-4 flex h-11 items-center gap-2 rounded-full bg-[#f0f2f5] px-4">
          <Search size={17} className="text-slate-500" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search"
            className="min-w-0 flex-1 bg-transparent text-sm outline-none"
          />
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-3">
        {list.map((u) => {
          const c = map.get(u.uid);
          const active = activeUser?.uid === u.uid;
          return (
            <button
              key={u.uid}
              onClick={() => onSelectUser(u)}
              className={`flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-left ${
                active ? "bg-green-50" : "hover:bg-[#f0f2f5]"
              }`}
            >
              <span className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-green-700 text-xs font-black text-white">
                {getInitials(u)}
                <span className="absolute bottom-0 right-0 h-3.5 w-3.5 rounded-full border-2 border-white bg-green-500" />
              </span>

              <span className="min-w-0 flex-1">
                <span className="flex items-center justify-between gap-2">
                  <span className="truncate text-[15px] font-bold text-slate-950">
                    {getName(u)}
                  </span>
                  <span className="text-[10px] text-slate-400">
                    {formatTime(c?.lastMessageAt)}
                  </span>
                </span>
                <span className="mt-1 block truncate text-[13px] text-slate-500">
                  {c?.lastCiphertext || "Start encrypted chat"}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </aside>
  );
}
