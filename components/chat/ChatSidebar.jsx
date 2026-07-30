"use client";
import { Bot, Search, Users } from "lucide-react";
import { useMemo, useState } from "react";
import Avatar from "@/components/common/Avatar";
import ConversationItem from "@/components/chat/ConversationItem";
import { useConversations } from "@/hooks/useConversations";
import { useUsers } from "@/hooks/useUsers";
import { usePresence } from "@/hooks/usePresence";
import { useAuth } from "@/contexts/AuthContext";
import { createBotConversation, createCommunityConversation, createDirectConversation } from "@/services/chatService";

export default function ChatSidebar({ selectedId, onSelect, mobileHidden = false }) {
  const { user } = useAuth();
  const { conversations, error: conversationError } = useConversations();
  const { users, error: usersError } = useUsers();
  const statuses = usePresence();
  const [search, setSearch] = useState("");
  const term = search.trim().toLowerCase();
  const filteredConversations = useMemo(() => conversations.filter((c) => JSON.stringify(c.participantProfiles || {}).toLowerCase().includes(term) || String(c.title || "").toLowerCase().includes(term) || String(c.lastMessage || "").toLowerCase().includes(term)), [conversations, term]);
  const filteredUsers = useMemo(() => users.filter((p) => `${p.displayName || ""} ${p.email || ""}`.toLowerCase().includes(term)), [users, term]);
  const selectUser = async (other) => onSelect(await createDirectConversation(user, other));
  const openBot = async () => onSelect(await createBotConversation(user));
  const openCommunity = async () => onSelect(await createCommunityConversation(user));
  const error = conversationError || usersError;
  return <aside className={`${mobileHidden ? "hidden lg:flex" : "flex"} min-h-0 flex-col border-r border-green-100 bg-white`}>
    <div className="border-b border-green-100 p-4">
      <h2 className="text-xl font-black text-black">Chats</h2><p className="text-xs text-black">Message everyone and apply cryptography algorithms.</p>
      <div className="mt-3 flex items-center gap-2 rounded-2xl bg-green-50 px-3"><Search size={17} /><input value={search} onChange={(e) => setSearch(e.target.value)} className="w-full bg-transparent py-2.5 text-sm text-black outline-none" placeholder="Search people or chats" /></div>
      <div className="mt-3 grid grid-cols-2 gap-2"><button onClick={openCommunity} className="flex items-center justify-center gap-2 rounded-2xl bg-green-600 px-3 py-3 text-sm font-bold text-white"><Users size={18} /> Community</button><button onClick={openBot} className="flex items-center justify-center gap-2 rounded-2xl border border-green-600 px-3 py-3 text-sm font-bold text-green-700"><Bot size={18} /> CryptoBot</button></div>
      {error && <p className="mt-3 rounded-xl bg-green-50 p-2 text-xs font-semibold text-black">{error}</p>}
    </div>
    <div className="panel-scroll min-h-0 flex-1 overflow-y-auto p-2">
      {!!filteredConversations.length && <p className="px-3 pb-2 pt-1 text-[11px] font-black uppercase tracking-wider text-black">Recent chats</p>}
      {filteredConversations.map((c) => <ConversationItem key={c.id} conversation={c} currentUid={user.uid} selected={c.id === selectedId} statuses={statuses} onClick={() => onSelect(c.id)} />)}
      <p className="px-3 pb-2 pt-5 text-[11px] font-black uppercase tracking-wider text-black">All registered users</p>
      <div className="space-y-1">{filteredUsers.map((p) => <button key={p.uid} onClick={() => selectUser(p)} className="flex w-full items-center gap-3 rounded-2xl p-3 text-left hover:bg-green-50"><Avatar user={p} online={p.presence === "online"} /><div className="min-w-0 flex-1"><div className="truncate text-sm font-bold text-black">{p.displayName || "Learner"}</div><div className="truncate text-xs text-black">{p.email}</div></div><span className={`text-[10px] font-bold ${p.presence === "online" ? "text-green-700" : "text-black"}`}>{p.presence}</span></button>)}{!filteredUsers.length && <p className="px-4 py-8 text-center text-sm text-black">No other registered user found yet. Another user must create an account and sign in once.</p>}</div>
    </div>
  </aside>;
}
