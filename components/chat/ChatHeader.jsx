"use client";

import { ArrowLeft, Info, MoreHorizontal, Phone, Video } from "lucide-react";
import Avatar from "@/components/common/Avatar";

export default function ChatHeader({ other, online, onBack, onInfo }) {
  return (
    <header className="flex h-[68px] shrink-0 items-center gap-3 border-b border-green-100 bg-white px-3 sm:px-4">
      <button onClick={onBack} className="grid h-10 w-10 place-items-center rounded-full hover:bg-green-50 lg:hidden"><ArrowLeft size={20} /></button>
      <Avatar user={other} online={online} />
      <div className="min-w-0 flex-1"><div className="truncate font-black">{other.displayName}</div><div className={`text-xs ${online ? "text-green-600" : "text-black"}`}>{online ? "Active now" : "Offline"}</div></div>
      <div className="flex items-center gap-1 text-green-600"><button className="grid h-10 w-10 place-items-center rounded-full hover:bg-green-50"><Phone size={19} /></button><button className="hidden h-10 w-10 place-items-center rounded-full hover:bg-green-50 sm:grid"><Video size={20} /></button><button onClick={onInfo} className="grid h-10 w-10 place-items-center rounded-full hover:bg-green-50"><Info size={20} /></button><button className="hidden h-10 w-10 place-items-center rounded-full hover:bg-green-50 sm:grid"><MoreHorizontal size={20} /></button></div>
    </header>
  );
}
