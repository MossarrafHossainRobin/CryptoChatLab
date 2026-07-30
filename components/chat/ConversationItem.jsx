"use client";
import { Users } from "lucide-react";
import Avatar from "@/components/common/Avatar";
import { otherParticipant } from "@/lib/conversation";
import { BOT_ID } from "@/lib/constants";
export default function ConversationItem({ conversation, currentUid, selected, statuses, onClick }) {
  const isCommunity = conversation.type === "community";
  const other = isCommunity ? { uid: "community", displayName: conversation.title || "CryptoChat Community", photoURL: "" } : otherParticipant(conversation, currentUid);
  const online = isCommunity || other.uid === BOT_ID || statuses?.[other.uid]?.state === "online";
  const unread = !(conversation.seenBy || []).includes(currentUid);
  const time = conversation.updatedAt?.toDate?.()?.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) || "";
  return <button onClick={onClick} className={`flex w-full items-center gap-3 rounded-2xl p-3 text-left transition ${selected ? "bg-green-50 ring-1 ring-green-100" : "hover:bg-green-50"}`}>
    {isCommunity ? <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-green-600 text-white"><Users size={21} /></span> : <Avatar user={other} online={online} />}
    <div className="min-w-0 flex-1"><div className="flex items-center justify-between gap-2"><span className={`truncate text-sm ${unread ? "font-black" : "font-bold"}`}>{other.displayName}</span><span className="shrink-0 text-[10px] text-black">{time}</span></div><p className="mt-0.5 truncate text-xs text-black">{conversation.lastMessage || "New conversation"}</p></div>
    {unread && <span className="h-2.5 w-2.5 rounded-full bg-green-600" />}
  </button>;
}
