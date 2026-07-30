"use client";

import { Bot, MessageCircle } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { doc, onSnapshot } from "firebase/firestore";
import ChatSidebar from "@/components/chat/ChatSidebar";
import ChatHeader from "@/components/chat/ChatHeader";
import MessageList from "@/components/chat/MessageList";
import MessageComposer from "@/components/chat/MessageComposer";
import ChatInfoPanel from "@/components/chat/ChatInfoPanel";
import EmptyState from "@/components/common/EmptyState";
import TransmissionTheatre from "@/components/animation/TransmissionTheatre";
import { useAppState } from "@/contexts/AppStateContext";
import { useAuth } from "@/contexts/AuthContext";
import { useMessages } from "@/hooks/useMessages";
import { useTyping } from "@/hooks/useTyping";
import { useUsers } from "@/hooks/useUsers";
import { db } from "@/lib/firebase";
import { BOT_ID } from "@/lib/constants";
import { otherParticipant } from "@/lib/conversation";
import { markConversationSeen, reactToMessage, sendBotReply, sendChatMessage } from "@/services/chatService";

export default function ChatFeature() {
  const { user } = useAuth();
  const { state, patchState, markAlgorithmUsed } = useAppState();
  const selectedId = state.selectedConversationId;
  const [conversation, setConversation] = useState(null);
  const [replyTo, setReplyTo] = useState(null);
  const [inspection, setInspection] = useState(null);
  const [sending, setSending] = useState(false);
  const [animationPulse, setAnimationPulse] = useState(0);
  const [showInfo, setShowInfo] = useState(false);
  const { messages } = useMessages(selectedId);
  const { typingUsers, setTyping } = useTyping(selectedId);
  const { users } = useUsers();

  useEffect(() => {
    if (!selectedId) { setConversation(null); return undefined; }
    return onSnapshot(doc(db, "conversations", selectedId), (snapshot) => setConversation(snapshot.exists() ? { id: snapshot.id, ...snapshot.data() } : null));
  }, [selectedId]);

  useEffect(() => {
    if (selectedId && messages.length) markConversationSeen(selectedId, user.uid, messages);
  }, [selectedId, messages, user.uid]);

  const other = useMemo(() => {
    if (!conversation) return null;
    if (conversation.type === "community") return { uid: "community", displayName: conversation.title || "CryptoChat Community", photoURL: "", role: "Shared room" };
    return otherParticipant(conversation, user.uid);
  }, [conversation, user.uid]);
  const userRecord = other ? users.find((item) => item.uid === other.uid) : null;
  const online = conversation?.type === "community" || other?.uid === BOT_ID || userRecord?.presence === "online";

  const send = async ({ text, key, algorithm, encrypt }) => {
    if (!selectedId) return;
    setSending(true);
    try {
      const result = await sendChatMessage({ conversationId: selectedId, currentUser: user, text, algorithm, key, encrypt, replyTo });
      if (result.localCrypto) setInspection(result.localCrypto);
      setAnimationPulse((value) => value + 1);
      patchState({ selectedAlgorithm: algorithm });
      markAlgorithmUsed(algorithm);
      setReplyTo(null);
      if (conversation?.type !== "community" && other?.uid === BOT_ID) {
        const botResponse = await sendBotReply({ conversationId: selectedId, currentUser: user, userText: text, algorithm, key, encrypt });
        if (botResponse.crypto) setInspection(botResponse.crypto);
      }
    } catch (error) {
      setInspection({ output: error.message, steps: [{ title: "Message not sent", description: error.message }] });
    } finally { setSending(false); }
  };

  return (
    <div className="chat-grid">
      <ChatSidebar selectedId={selectedId} onSelect={(id) => patchState({ selectedConversationId: id })} mobileHidden={Boolean(selectedId)} />
      <section className={`${!selectedId ? "hidden lg:flex" : "flex"} min-h-0 flex-col bg-white`}>
        {!selectedId || !conversation || !other ? <EmptyState icon={<MessageCircle size={30} />} title="Choose a learner or CryptoBot" description="Your private conversation will update instantly across devices. Enable a cipher before sending to transmit ciphertext instead of plaintext." action={<div className="w-full max-w-xl"><TransmissionTheatre algorithm={state.selectedAlgorithm} /></div>} /> : <>
          <ChatHeader other={other} online={online} onBack={() => patchState({ selectedConversationId: "" })} onInfo={() => setShowInfo(true)} />
          {state.showTransmission && <div className="border-b border-green-100 bg-white"><TransmissionTheatre algorithm={state.selectedAlgorithm} pulse={animationPulse} compact /></div>}
          <MessageList messages={messages} currentUid={user.uid} onReply={setReplyTo} onReact={(message, emoji) => reactToMessage(selectedId, message, user.uid, emoji)} onInspect={setInspection} typingUsers={typingUsers} />
          <MessageComposer onSend={send} onTyping={setTyping} replyTo={replyTo} onCancelReply={() => setReplyTo(null)} selectedAlgorithm={state.selectedAlgorithm} onAlgorithmChange={(algorithm) => patchState({ selectedAlgorithm: algorithm })} busy={sending} />
        </>}
      </section>
      <ChatInfoPanel algorithmId={state.selectedAlgorithm} inspection={inspection} animationPulse={animationPulse} />
      {showInfo && <ChatInfoPanel mobile algorithmId={state.selectedAlgorithm} inspection={inspection} animationPulse={animationPulse} onClose={() => setShowInfo(false)} />}
    </div>
  );
}
