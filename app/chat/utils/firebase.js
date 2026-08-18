'use client';

import { initializeApp, getApps } from 'firebase/app';
import { 
  getFirestore, 
  collection, 
  doc, 
  addDoc, 
  query, 
  where, 
  orderBy, 
  limit, 
  onSnapshot, 
  getDocs, 
  writeBatch,
  serverTimestamp,
  Timestamp,
  increment,
  updateDoc
} from 'firebase/firestore';

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "YOUR_API_KEY",
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "YOUR_PROJECT.firebaseapp.com",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "YOUR_PROJECT_ID",
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || "YOUR_PROJECT.appspot.com",
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "YOUR_SENDER_ID",
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || "YOUR_APP_ID"
};

// Initialize Firebase
let app;
let db;

try {
  app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
  db = getFirestore(app);
} catch (error) {
  console.error("Firebase initialization error:", error);
}

export class FirebaseService {
  constructor() {
    this.db = db;
    this.unsubscribeFns = new Map();
  }

  // Create new conversation
  async createConversation(user1Id, user2Id, cipherType, encryptionKey) {
    try {
      const conversationRef = await addDoc(collection(this.db, 'conversations'), {
        participants: [user1Id, user2Id],
        cipherType,
        encryptionKey,
        createdAt: serverTimestamp(),
        lastMessage: '',
        lastMessageAt: null,
        messageCount: 0
      });

      return {
        id: conversationRef.id,
        participants: [user1Id, user2Id],
        cipherType,
        encryptionKey
      };
    } catch (error) {
      console.error('Error creating conversation:', error);
      throw error;
    }
  }

  // Send message
  async sendMessage(conversationId, senderId, messageData) {
    try {
      const messagesRef = collection(this.db, 'conversations', conversationId, 'messages');
      const conversationRef = doc(this.db, 'conversations', conversationId);
      
      const batch = writeBatch(this.db);
      
      // Add message
      const messageRef = doc(messagesRef);
      batch.set(messageRef, {
        senderId,
        content: messageData.content,
        cipherType: messageData.cipherType,
        timestamp: serverTimestamp(),
        encrypted: true,
        read: false
      });

      // Update conversation metadata
      batch.update(conversationRef, {
        lastMessage: messageData.content.substring(0, 100),
        lastMessageAt: serverTimestamp(),
        messageCount: increment(1)
      });

      await batch.commit();
      return messageRef.id;
    } catch (error) {
      console.error('Error sending message:', error);
      throw error;
    }
  }

  // Listen to conversation messages with pagination
  listenToMessages(conversationId, callback, limitCount = 30) {
    if (!conversationId || !this.db) return null;

    // Cleanup existing listener
    if (this.unsubscribeFns.has(conversationId)) {
      this.unsubscribeFns.get(conversationId)();
      this.unsubscribeFns.delete(conversationId);
    }

    const messagesRef = collection(this.db, 'conversations', conversationId, 'messages');
    const q = query(
      messagesRef,
      orderBy('timestamp', 'desc'),
      limit(limitCount)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const messages = [];
      snapshot.docChanges().forEach((change) => {
        if (change.type === 'added' || change.type === 'modified') {
          const data = change.doc.data();
          messages.push({
            id: change.doc.id,
            ...data,
            timestamp: data.timestamp?.toMillis?.() || Date.now()
          });
        }
      });

      // Sort by timestamp ascending
      messages.sort((a, b) => a.timestamp - b.timestamp);
      callback(messages);
    }, (error) => {
      console.error('Error listening to messages:', error);
      callback(null, error);
    });

    this.unsubscribeFns.set(conversationId, unsubscribe);
    return unsubscribe;
  }

  // Load more messages (pagination)
  async loadMoreMessages(conversationId, beforeTimestamp, limitCount = 20) {
    try {
      const messagesRef = collection(this.db, 'conversations', conversationId, 'messages');
      const q = query(
        messagesRef,
        where('timestamp', '<', Timestamp.fromMillis(beforeTimestamp)),
        orderBy('timestamp', 'desc'),
        limit(limitCount)
      );

      const snapshot = await getDocs(q);
      const messages = [];
      snapshot.forEach((doc) => {
        const data = doc.data();
        messages.push({
          id: doc.id,
          ...data,
          timestamp: data.timestamp?.toMillis?.() || Date.now()
        });
      });

      return messages.reverse();
    } catch (error) {
      console.error('Error loading more messages:', error);
      throw error;
    }
  }

  // Listen to user's conversations
  listenToConversations(userId, callback) {
    if (!this.db) return null;

    const conversationsRef = collection(this.db, 'conversations');
    const q = query(
      conversationsRef,
      where('participants', 'array-contains', userId),
      orderBy('lastMessageAt', 'desc'),
      limit(50)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const conversations = [];
      snapshot.docChanges().forEach((change) => {
        if (change.type === 'added' || change.type === 'modified') {
          const data = change.doc.data();
          const otherUserId = data.participants.find(id => id !== userId);
          
          conversations.push({
            id: change.doc.id,
            ...data,
            otherUserId,
            name: `User ${otherUserId?.substring(0, 8)}`,
            lastMessageAt: data.lastMessageAt?.toMillis?.() || Date.now()
          });
        }
      });

      // Remove duplicates
      const uniqueConversations = Array.from(
        new Map(conversations.map(item => [item.id, item])).values()
      );
      
      uniqueConversations.sort((a, b) => b.lastMessageAt - a.lastMessageAt);
      callback(uniqueConversations);
    }, (error) => {
      console.error('Error listening to conversations:', error);
      callback(null, error);
    });

    return unsubscribe;
  }

  // Get all users (for new chat)
  async getAllUsers(callback) {
    if (!this.db) {
      callback([]);
      return;
    }

    try {
      const usersRef = collection(this.db, 'users');
      const q = query(usersRef, limit(50));
      const snapshot = await getDocs(q);
      
      const users = [];
      snapshot.forEach((doc) => {
        users.push({
          uid: doc.id,
          ...doc.data()
        });
      });
      
      callback(users);
    } catch (error) {
      console.error('Error getting users:', error);
      callback([]);
    }
  }

  // Mark messages as read
  async markMessagesAsRead(conversationId, messageIds, userId) {
    try {
      const batch = writeBatch(this.db);
      
      messageIds.forEach((messageId) => {
        const messageRef = doc(this.db, 'conversations', conversationId, 'messages', messageId);
        batch.update(messageRef, { read: true });
      });

      await batch.commit();
    } catch (error) {
      console.error('Error marking messages as read:', error);
      throw error;
    }
  }

  // Set typing indicator
  async setTypingStatus(conversationId, userId, isTyping) {
    try {
      const typingRef = doc(this.db, 'conversations', conversationId, 'typing', userId);
      
      if (isTyping) {
        await updateDoc(typingRef, {
          isTyping: true,
          timestamp: serverTimestamp()
        });
      } else {
        await updateDoc(typingRef, {
          isTyping: false
        });
      }
    } catch (error) {
      console.error('Error setting typing status:', error);
    }
  }

  // Cleanup all listeners
  cleanup() {
    this.unsubscribeFns.forEach((unsubscribe) => unsubscribe());
    this.unsubscribeFns.clear();
  }
}