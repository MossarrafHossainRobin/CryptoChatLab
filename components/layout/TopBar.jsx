"use client";

import { Bell, Server } from "lucide-react";
import Avatar from "@/components/common/Avatar";
import { useAuth } from "@/contexts/AuthContext";

export default function TopBar({ title, subtitle }) {
  const { user } = useAuth();
  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b border-green-100 bg-white px-4 sm:px-6">
      <div className="min-w-0"><h1 className="truncate text-lg font-black text-black">{title}</h1>{subtitle && <p className="truncate text-xs text-black">{subtitle}</p>}</div>
      <div className="flex items-center gap-2">
        <div className="hidden items-center gap-2 rounded-full bg-green-50 px-3 py-1.5 text-xs font-bold text-green-700 sm:flex"><Server size={14} /> Real-time ready</div>
        <button className="grid h-10 w-10 place-items-center rounded-full bg-green-50 text-black"><Bell size={19} /></button>
        <Avatar user={user} size="sm" online />
      </div>
    </header>
  );
}
