"use client";

import {
  useMemo,
  useState,
} from "react";

import ChatHeader from "./ChatHeader";
import MessageComposer from "./MessageComposer";
import MessageList from "./MessageList";
import TypingIndicator from "./TypingIndicator";

import useConversation from "../hooks/useConversations";
import useMessages from "../hooks/useMessages";
import useTyping from "../hooks/useTyping";

import {
  sendChatMessage,
  setTypingStatus,
  toggleMessageReaction,
} from "../lib/chatService";

export default function ChatWindow({
  user,
  otherUser,
  conversationId,
  onBack,
  onOpenInfo,
}) {
  const [sending, setSending] =
    useState(false);

  const conversation =
    useConversation(conversationId);

  const {
    messages,
    loading,
  } = useMessages(
    conversationId,
    user.uid
  );

  const typingUsers =
    useTyping(
      conversationId,
      user.uid
    );

  const cryptoConfig = useMemo(
    () => ({
      algorithm:
        conversation?.algorithm ||
        "caesar",

      secretKey:
        conversation?.secretKey ||
        "CRYPTO",
    }),
    [
      conversation?.algorithm,
      conversation?.secretKey,
    ]
  );

  const algorithmLabel =
    cryptoConfig.algorithm ===
    "vigenere"
      ? "Vigenère"
      : "Caesar";

  async function handleSend(text) {
    setSending(true);

    try {
      await sendChatMessage({
        conversationId,
        sender: user,
        receiver: otherUser,
        text,
        cryptoConfig,
      });
    } catch (error) {
      console.error(
        "[send message failed]",
        error
      );

      throw error;
    } finally {
      setSending(false);
    }
  }

  async function handleReaction(
    message,
    emoji
  ) {
    try {
      await toggleMessageReaction({
        conversationId,
        messageId: message.id,
        userId: user.uid,
        emoji,
        currentReactions:
          message.reactions || {},
      });
    } catch (error) {
      console.error(
        "[message reaction failed]",
        error
      );
    }
  }

  function handleTyping(value) {
    setTypingStatus(
      conversationId,
      user,
      value
    ).catch((error) => {
      console.error(
        "[typing status failed]",
        error
      );
    });
  }

  return (
    <div
      className="
        flex
        h-full
        min-h-0
        flex-col
        overflow-hidden
        bg-white
      "
    >
      <ChatHeader
        otherUser={otherUser}
        algorithmLabel={
          algorithmLabel
        }
        onBack={onBack}
        onOpenInfo={onOpenInfo}
      />

      <MessageList
        messages={messages}
        loading={loading}
        currentUserId={user.uid}
        onReact={handleReaction}
        cryptoConfig={cryptoConfig}
      />

      <TypingIndicator
        users={typingUsers}
      />

      <MessageComposer
        disabled={!conversationId}
        sending={sending}
        onSend={handleSend}
        onTyping={handleTyping}
      />
    </div>
  );
}