'use client';

import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { FirebaseService } from './firebase';

const ChatContext = createContext(null);

export function ChatProvider({ children, currentUser }) {
  const [conversations, setConversations] = useState([]);
  const [activeConversation, setActiveConversation] = useState(null);
  const [messages, setMessages] = useState({});
  const [typingUsers, setTypingUsers] = useState([]);
  const [unreadCounts, setUnreadCounts] = useState({});
  const firebaseServiceRef = useRef(null);

  useEffect(() => {
    if (!currentUser) return;
    
    firebaseServiceRef.current = new FirebaseService();
    const firebaseService = firebaseServiceRef.current;

    // Listen to user's conversations
    const unsubscribe = firebaseService.listenToConversations(
      currentUser.uid,
      (userConversations) => {
        if (userConversations) {
          setConversations(userConversations);
        }
      }
    );

    return () => {
      if (unsubscribe) unsubscribe();
      if (firebaseService) firebaseService.cleanup();
    };
  }, [currentUser]);

  const loadMessages = useCallback((conversationId) => {
    if (!firebaseServiceRef.current || !conversationId) return;

    setMessages(prev => ({ ...prev, [conversationId]: [] }));

    const unsubscribe = firebaseServiceRef.current.listenToMessages(
      conversationId,
      (newMessages, error) => {
        if (error) {
          console.error('Error loading messages:', error);
          return;
        }
        if (newMessages) {
          setMessages(prev => ({ ...prev, [conversationId]: newMessages }));
        }
      },
      30
    );

    return unsubscribe;
  }, []);

  const sendMessage = useCallback(async (conversationId, messageData) => {
    if (!firebaseServiceRef.current || !currentUser) return;

    try {
      await firebaseServiceRef.current.sendMessage(
        conversationId,
        currentUser.uid,
        messageData
      );
    } catch (error) {
      console.error('Error sending message:', error);
      throw error;
    }
  }, [currentUser]);

  const loadMoreMessages = useCallback(async (conversationId, beforeTimestamp) => {
    if (!firebaseServiceRef.current || !conversationId) return [];

    try {
      const olderMessages = await firebaseServiceRef.current.loadMoreMessages(
        conversationId,
        beforeTimestamp,
        20
      );
      
      if (olderMessages.length > 0) {
        setMessages(prev => ({
          ...prev,
          [conversationId]: [...olderMessages, ...(prev[conversationId] || [])]
        }));
      }
      
      return olderMessages;
    } catch (error) {
      console.error('Error loading more messages:', error);
      return [];
    }
  }, []);

  const markAsRead = useCallback(async (conversationId, messageIds) => {
    if (!firebaseServiceRef.current || !currentUser) return;

    try {
      await firebaseServiceRef.current.markMessagesAsRead(
        conversationId,
        messageIds,
        currentUser.uid
      );
    } catch (error) {
      console.error('Error marking as read:', error);
    }
  }, [currentUser]);

  const setTyping = useCallback((conversationId, isTyping) => {
    if (!firebaseServiceRef.current || !currentUser) return;

    firebaseServiceRef.current.setTypingStatus(
      conversationId,
      currentUser.uid,
      isTyping
    );
  }, [currentUser]);

  const value = {
    currentUser,
    conversations,
    activeConversation,
    setActiveConversation,
    messages,
    loadMessages,
    sendMessage,
    loadMoreMessages,
    markAsRead,
    typingUsers,
    setTyping,
    unreadCounts
  };

  return (
    <ChatContext.Provider value={value}>
      {children}
    </ChatContext.Provider>
  );
}

export function useChat() {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error('useChat must be used within ChatProvider');
  }
  return context;
}

export function useConversationMessages(conversationId) {
  const { messages, loadMessages } = useChat();
  const [unsubscribeFn, setUnsubscribeFn] = useState(null);

  useEffect(() => {
    if (conversationId) {
      const unsubscribe = loadMessages(conversationId);
      setUnsubscribeFn(() => unsubscribe);
    }

    return () => {
      if (unsubscribeFn) {
        unsubscribeFn();
      }
    };
  }, [conversationId, loadMessages]);

  return messages[conversationId] || [];
}