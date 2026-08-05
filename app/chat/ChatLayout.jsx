"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import SideBar from "./SideBar";
import ChatBar from "./ChatBar";
import InfoPanel from "./InfoPanel";
import {
  ensureConversation,
  saveSettings,
  sendMessage,
  setTyping,
  subscribeConversation,
  subscribeConversations,
  subscribeMessages,
  subscribeTyping,
  subscribeUsers,
} from "./lib/chat";

export default function ChatLayout() {
  const { user, loading, authLoading } = useAuth();
  const pending = loading ?? authLoading ?? false;

  const [users, setUsers] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [activeUser, setActiveUser] = useState(null);
  const [conversationId, setConversationId] = useState("");
  const [conversation, setConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [typingUsers, setTypingUsers] = useState([]);
  const [mobileView, setMobileView] = useState("sidebar");
  const [sending, setSending] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user?.uid) return;
    const a = subscribeUsers(user.uid, setUsers, (e) => setError(e.message));
    const b = subscribeConversations(user.uid, setConversations, (e) => setError(e.message));
    return () => { a(); b(); };
  }, [user?.uid]);

  useEffect(() => {
    if (!conversationId) return;
    const a = subscribeConversation(conversationId, setConversation, (e) => setError(e.message));
    const b = subscribeMessages(conversationId, setMessages, (e) => setError(e.message));
    const c = subscribeTyping(conversationId, user.uid, setTypingUsers);
    return () => { a(); b(); c(); };
  }, [conversationId, user?.uid]);

  if (pending) {
    return <div className="flex min-h-screen items-center justify-center">Loading...</div>;
  }

  if (!user) {
    return <div className="flex min-h-screen items-center justify-center">Login required.</div>;
  }

  const chooseUser = async (selected) => {
    const id = await ensureConversation(user, selected);
    setActiveUser(selected);
    setConversationId(id);
    setMobileView("chat");
  };

  const send = async (text) => {
    setSending(true);
    try {
      await sendMessage({
        id: conversationId,
        sender: user,
        receiver: activeUser,
        text,
        algorithm: conversation?.algorithm || "caesar",
        secretKey: conversation?.secretKey || "CRYPTO",
      });
    } finally {
      setSending(false);
    }
  };

  const save = async ({ algorithm, secretKey }) => {
    setSaving(true);
    try {
      await saveSettings(conversationId, algorithm, secretKey);
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="h-[100dvh] overflow-hidden bg-[#eef1f4] p-0 lg:p-3">
      <div className="mx-auto h-full max-w-[1800px] lg:grid lg:grid-cols-[320px_minmax(0,1fr)_330px] lg:gap-3">
        <div className={`${mobileView === "sidebar" ? "block" : "hidden"} h-full lg:block`}>
          <SideBar
            currentUser={user}
            users={users}
            conversations={conversations}
            activeUser={activeUser}
            onSelectUser={chooseUser}
          />
        </div>

        <div className={`${mobileView === "chat" ? "block" : "hidden"} h-full lg:block`}>
          <ChatBar
            currentUser={user}
            activeUser={activeUser}
            conversation={conversation}
            messages={messages}
            typingUsers={typingUsers}
            sending={sending}
            onSend={send}
            onTyping={(v) => setTyping(conversationId, user, v)}
            onBack={() => setMobileView("sidebar")}
            onOpenInfo={() => setMobileView("info")}
          />
        </div>

        <div className={`${mobileView === "info" ? "block" : "hidden"} h-full lg:block`}>
          <InfoPanel
            activeUser={activeUser}
            conversation={conversation}
            saving={saving}
            onSave={save}
            onClose={() => setMobileView("chat")}
          />
        </div>
      </div>

      {error && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 rounded-xl bg-red-600 px-4 py-2 text-xs font-bold text-white">
          {error}
        </div>
      )}
    </main>
  );
}
