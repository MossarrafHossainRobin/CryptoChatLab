'use client';

import { useState, useEffect, useRef } from 'react';
import MessageBubble from './MessageBubble';
import { useChat, useConversationMessages } from '../utils/chatStore';
import { EncryptionManager } from '../utils/encryption';

export default function ChatWindow({ conversation, currentUser, onBack, isMobile }) {
  const [messageInput, setMessageInput] = useState('');
  const [encryptionKey, setEncryptionKey] = useState('');
  const [cipherType, setCipherType] = useState('aes');
  const [isEncrypting, setIsEncrypting] = useState(false);
  const messagesEndRef = useRef(null);
  const messagesContainerRef = useRef(null);
  
  const { 
    sendMessage, 
    loadMoreMessages,
    markAsRead,
    setTyping
  } = useChat();

  const messages = useConversationMessages(conversation?.id);
  const encryptionManager = new EncryptionManager();

  useEffect(() => {
    if (conversation) {
      setCipherType(conversation.cipherType || 'aes');
      const savedKey = localStorage.getItem(`key_${conversation.id}`);
      if (savedKey) {
        setEncryptionKey(savedKey);
      }
    }
  }, [conversation]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleScroll = () => {
    const container = messagesContainerRef.current;
    if (container && container.scrollTop === 0 && messages.length > 0) {
      const oldestMessage = messages[0];
      loadMoreMessages(conversation.id, oldestMessage.timestamp);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!messageInput.trim() || !conversation || isEncrypting) return;

    if (!encryptionKey) {
      alert('Please enter an encryption key first');
      return;
    }

    setIsEncrypting(true);
    try {
      localStorage.setItem(`key_${conversation.id}`, encryptionKey);
      
      // Encrypt message (handles both sync and async)
      const encryptedMessage = await encryptionManager.encrypt(
        messageInput,
        cipherType,
        encryptionKey
      );

      const messageData = {
        content: encryptedMessage,
        cipherType,
        timestamp: Date.now(),
        encrypted: true
      };

      await sendMessage(conversation.id, messageData);
      setMessageInput('');
      setTyping(conversation.id, false);
    } catch (error) {
      console.error('Error sending message:', error);
      alert('Failed to send message');
    } finally {
      setIsEncrypting(false);
    }
  };

  const handleTyping = () => {
    if (conversation) {
      setTyping(conversation.id, true);
      setTimeout(() => setTyping(conversation.id, false), 3000);
    }
  };

  if (!conversation) {
    return (
      <div className="no-conversation">
        <div className="no-conversation-content">
          <h2>Welcome to SecureChat</h2>
          <p>Select a conversation to start chatting</p>
          <p className="encrypted-note">🔒 All messages are end-to-end encrypted</p>
        </div>
        <style jsx>{`
          .no-conversation {
            flex: 1;
            display: flex;
            align-items: center;
            justify-content: center;
            background: #f0f2f5;
          }
          .no-conversation-content {
            text-align: center;
            padding: 40px;
            background: white;
            border-radius: 12px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
          }
          h2 {
            color: #1c1e21;
            margin-bottom: 10px;
          }
          p {
            color: #65676b;
            margin-bottom: 10px;
          }
          .encrypted-note {
            font-weight: bold;
            color: #0084ff;
          }
        `}</style>
      </div>
    );
  }

  return (
    <div className="chat-window">
      <div className="chat-header">
        {isMobile && (
          <button className="back-btn" onClick={onBack}>
            ←
          </button>
        )}
        <div className="chat-user-info">
          <img 
            src={conversation.avatar || 'https://via.placeholder.com/40'} 
            alt={conversation.name}
            className="avatar"
          />
          <div>
            <h3>{conversation.name}</h3>
            <span className="online-status">● Online</span>
          </div>
        </div>
        <div className="encryption-controls">
          <select 
            value={cipherType} 
            onChange={(e) => setCipherType(e.target.value)}
            className="cipher-select"
          >
            <option value="aes">AES</option>
            <option value="des">DES</option>
            <option value="playfair">PlayFair</option>
            <option value="caesar">Caesar</option>
            <option value="autokey">AutoKey</option>
          </select>
          <input
            type="password"
            value={encryptionKey}
            onChange={(e) => setEncryptionKey(e.target.value)}
            placeholder="Encryption Key"
            className="key-input"
          />
        </div>
      </div>

      <div 
        className="messages-container"
        ref={messagesContainerRef}
        onScroll={handleScroll}
      >
        {messages.map((message) => (
          <MessageBubble
            key={message.id}
            message={message}
            isOwn={message.senderId === currentUser.uid}
            encryptionKey={encryptionKey}
          />
        ))}
        
        <div ref={messagesEndRef} />
      </div>

      <form className="message-form" onSubmit={handleSendMessage}>
        <input
          type="text"
          value={messageInput}
          onChange={(e) => setMessageInput(e.target.value)}
          onKeyPress={handleTyping}
          placeholder="Type a message..."
          className="message-input"
          disabled={isEncrypting}
        />
        <button type="submit" className="send-btn" disabled={isEncrypting}>
          {isEncrypting ? '...' : 'Send'}
        </button>
      </form>

      <style jsx>{`
        .chat-window {
          display: flex;
          flex-direction: column;
          height: 100%;
          background: #f0f2f5;
        }

        .chat-header {
          display: flex;
          align-items: center;
          padding: 15px 20px;
          background: white;
          border-bottom: 1px solid #e4e6eb;
          gap: 15px;
        }

        .back-btn {
          background: none;
          border: none;
          font-size: 24px;
          cursor: pointer;
          color: #1c1e21;
          padding: 0;
        }

        .chat-user-info {
          display: flex;
          align-items: center;
          gap: 10px;
          flex: 1;
        }

        .avatar {
          width: 40px;
          height: 40px;
          border-radius: 50%;
        }

        .chat-user-info h3 {
          margin: 0;
          font-size: 16px;
          color: #1c1e21;
        }

        .online-status {
          font-size: 12px;
          color: #31a24c;
        }

        .encryption-controls {
          display: flex;
          gap: 10px;
          align-items: center;
        }

        .cipher-select {
          padding: 8px;
          border: 1px solid #ddd;
          border-radius: 6px;
          font-size: 12px;
          background: #f0f2f5;
        }

        .key-input {
          padding: 8px 12px;
          border: 1px solid #ddd;
          border-radius: 6px;
          font-size: 12px;
          width: 120px;
        }

        .messages-container {
          flex: 1;
          overflow-y: auto;
          padding: 20px;
        }

        .message-form {
          display: flex;
          padding: 15px 20px;
          background: white;
          border-top: 1px solid #e4e6eb;
          gap: 10px;
        }

        .message-input {
          flex: 1;
          padding: 12px 15px;
          border: 1px solid #e4e6eb;
          border-radius: 20px;
          font-size: 14px;
          outline: none;
        }

        .message-input:focus {
          border-color: #0084ff;
        }

        .send-btn {
          padding: 12px 24px;
          background: #0084ff;
          color: white;
          border: none;
          border-radius: 20px;
          cursor: pointer;
          font-weight: bold;
        }

        .send-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        @media (max-width: 768px) {
          .encryption-controls {
            flex-direction: column;
            gap: 5px;
          }

          .key-input {
            width: 100px;
          }
        }
      `}</style>
    </div>
  );
}