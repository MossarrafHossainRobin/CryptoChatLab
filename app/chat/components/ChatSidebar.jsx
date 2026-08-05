"use client";

import { MessageCircle, Search, X } from "lucide-react";
import { useMemo, useState } from "react";
import Avatar from "./Avatar";
import {
  formatConversationTime,
  getDisplayName,
} from "../lib/format";

export default function ChatSidebar({
  user,
  users,
  conversations,
  activeUser,
  onSelectUser,
  mobile,
  onClose,
}) {
  const [query, setQuery] = useState("");

  const conversationByUser = useMemo(() => {
    const map = new Map();

    conversations.forEach((conversation) => {
      const otherUid = conversation.participants?.find((uid) => uid !== user.uid);
      if (otherUid) map.set(otherUid, conversation);
    });

    return map;
  }, [conversations, user.uid]);

  const filteredUsers = useMemo(() => {
    const value = query.trim().toLowerCase();

    return users.filter((item) =>
      `${getDisplayName(item)} ${item.email || ""}`
        .toLowerCase()
        .includes(value)
    );
  }, [users, query]);

  return (
    <aside className="flex h-full min-h-0 flex-col bg-white">
      <header className="flex h-[72px] items-center justify-between border-b border-slate-100 px-4">
        <div>
          <h1 className="mb-0 text-2xl font-black tracking-tight text-slate-950">
            Chats
          </h1>
          <p className="mb-0 text-[11px] font-semibold text-slate-400">
            Live cryptography lab
          </p>
        </div>

        {mobile && (
          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-700"
            aria-label="Close chats"
          >
            <X size={18} />
          </button>
        )}
      </header>

      <div className="p-3">
        <div className="flex h-11 items-center gap-2 rounded-full bg-[#f0f2f5] px-4">
          <Search size={17} className="text-slate-500" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search Messenger"
            className="min-w-0 flex-1 border-0 bg-transparent p-0 text-sm text-slate-950 outline-none placeholder:text-slate-500"
          />
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-3">
        {filteredUsers.length === 0 ? (
          <div className="px-4 py-12 text-center">
            <MessageCircle className="mx-auto text-slate-300" size={34} />
            <p className="mb-0 mt-3 text-sm font-bold text-slate-500">
              No students found
            </p>
          </div>
        ) : (
          filteredUsers.map((item) => {
            const conversation = conversationByUser.get(item.uid);
            const active = activeUser?.uid === item.uid;

            return (
              <button
                key={item.uid}
                type="button"
                onClick={() => onSelectUser(item)}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition ${
                  active ? "bg-green-50" : "hover:bg-[#f0f2f5]"
                }`}
              >
                <Avatar user={item} size="h-14 w-14" showOnline />

                <span className="min-w-0 flex-1">
                  <span className="flex items-center justify-between gap-2">
                    <span className="truncate text-[15px] font-bold text-[#050505]">
                      {getDisplayName(item)}
                    </span>
                    <span className="shrink-0 text-[11px] text-slate-400">
                      {formatConversationTime(
                        conversation?.lastMessageAt || conversation?.updatedAt
                      )}
                    </span>
                  </span>

                  <span className="mt-0.5 block truncate text-[13px] text-[#65676b]">
                    {conversation?.lastMessage || item.email || "Start a conversation"}
                  </span>
                </span>
              </button>
            );
          })
        )}
      </div>
    </aside>
  );
}
