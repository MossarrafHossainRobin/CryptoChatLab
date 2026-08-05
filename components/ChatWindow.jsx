"use client";
import { useMemo, useState } from "react";
import ChatHeader from "./ChatHeader";
import ChatInfoPanel from "./ChatInfoPanel";
import MessageComposer from "./MessageComposer";
import MessageList from "./MessageList";
import TypingIndicator from "./TypingIndicator";
import useConversation from "../hooks/useConversation";
import useMessages from "../hooks/useMessages";
import useTyping from "../hooks/useTyping";
import {
  sendChatMessage,
  setTypingStatus,
  toggleMessageReaction,
  updateConversationCryptoSettings,
} from "../lib/chatService";

export default function ChatWindow({
  user,
  otherUser,
  conversationId,
  onBack,
}) {
  const [showInfo, setShowInfo] = useState(false);
  const [sending, setSending] = useState(false);
  const [saving, setSaving] = useState(false);

  const conversation = useConversation(conversationId);
  const { messages, loading } = useMessages(conversationId, user.uid);
  const typingUsers = useTyping(conversationId, user.uid);

  const cryptoConfig = useMemo(
    () => ({
      algorithm: conversation?.algorithm || "caesar",
      secretKey: conversation?.secretKey || "CRYPTO",
    }),
    [conversation?.algorithm, conversation?.secretKey]
  );

  const algorithmLabel =
    cryptoConfig.algorithm === "vigenere" ? "Vigenère" : "Caesar";

  async function saveSettings(settings) {
    setSaving(true);
    try {
      await updateConversationCryptoSettings({
        conversationId,
        ...settings,
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="relative flex h-full min-h-0 overflow-hidden rounded-[28px] bg-white lg:m-3 lg:h-[calc(100%-24px)] lg:shadow-sm lg:ring-1 lg:ring-black/5">
      <section className="flex min-w-0 flex-1 flex-col">
        <ChatHeader
          otherUser={otherUser}
          algorithmLabel={algorithmLabel}
          onBack={onBack}
          onToggleInfo={() => setShowInfo((value) => !value)}
        />

        <MessageList
          messages={messages}
          loading={loading}
          currentUserId={user.uid}
          cryptoConfig={cryptoConfig}
          onReact={(message, emoji) =>
            toggleMessageReaction({
              conversationId,
              messageId: message.id,
              userId: user.uid,
              emoji,
              currentReactions: message.reactions,
            })
          }
        />

        <TypingIndicator users={typingUsers} />

        <MessageComposer
          disabled={!conversationId}
          sending={sending}
          onTyping={(value) =>
            setTypingStatus(conversationId, user, value).catch(console.error)
          }
          onSend={async (text) => {
            setSending(true);
            try {
              await sendChatMessage({
                conversationId,
                sender: user,
                receiver: otherUser,
                text,
                cryptoConfig,
              });
            } finally {
              setSending(false);
            }
          }}
        />
      </section>

      {showInfo && (
        <>
          <button
            type="button"
            onClick={() => setShowInfo(false)}
            className="absolute inset-0 z-20 bg-black/15 lg:hidden"
          />
          <div className="absolute inset-y-0 right-0 z-30 w-[min(92vw,340px)] border-l border-slate-100 shadow-xl lg:relative lg:z-auto lg:w-[330px] lg:shadow-none">
            <ChatInfoPanel
              otherUser={otherUser}
              conversation={conversation}
              onSave={saveSettings}
              onClose={() => setShowInfo(false)}
              saving={saving}
            />
          </div>
        </>
      )}
    </div>
  );
}
