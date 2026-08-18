'use client';

import { useState, useEffect } from 'react';
import { FirebaseService } from '../utils/firebase';
import { useChat } from '../utils/chatStore';

export default function Sidebar({ currentUser, activeConversationId, onConversationSelect }) {
  const [users, setUsers] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showNewChat, setShowNewChat] = useState(false);
  const [encryptionKey, setEncryptionKey] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);

  const firebaseService = new FirebaseService();
  const { conversations } = useChat();

  useEffect(() => {
    if (!currentUser) return;

    firebaseService.getAllUsers((allUsers) => {
      setUsers(allUsers.filter(u => u.uid !== currentUser.uid));
    });
  }, [currentUser]);

  const handleCreateChat = async () => {
    if (!selectedUser || !encryptionKey) {
      alert('Please select a user and enter encryption key');
      return;
    }

    try {
      const conversation = await firebaseService.createConversation(
        currentUser.uid,
        selectedUser.uid,
        'aes',
        encryptionKey
      );
      
      setShowNewChat(false);
      setEncryptionKey('');
      setSelectedUser(null);
      
      if (onConversationSelect && conversation) {
        onConversationSelect({
          ...conversation,
          name: selectedUser.name,
          avatar: selectedUser.avatar
        });
      }
    } catch (error) {
      console.error('Error creating chat:', error);
      alert('Failed to create chat');
    }
  };

  const filteredUsers = users.filter(user =>
    user.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    user.email?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <div className="user-profile">
          <img 
            src={currentUser.avatar || 'https://via.placeholder.com/40'} 
            alt={currentUser.name}
            className="user-avatar"
          />
          <div>
            <h3>{currentUser.name}</h3>
            <span className="user-status">Online</span>
          </div>
        </div>
        <button className="new-chat-btn" onClick={() => setShowNewChat(true)}>
          +
        </button>
      </div>

      <div className="search-bar">
        <input
          type="text"
          placeholder="Search users..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      <div className="chat-list">
        <h4 className="section-title">Recent Chats</h4>
        {conversations.map((conversation) => (
          <div
            key={conversation.id}
            className={`chat-item ${conversation.id === activeConversationId ? 'active' : ''}`}
            onClick={() => onConversationSelect(conversation)}
          >
            <img 
              src={conversation.avatar || 'https://via.placeholder.com/40'} 
              alt={conversation.name}
              className="chat-avatar"
            />
            <div className="chat-info">
              <div className="chat-name-row">
                <h5>{conversation.name}</h5>
                <span className="chat-time">
                  {conversation.lastMessageAt ? 
                    new Date(conversation.lastMessageAt).toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'}) : 
                    ''}
                </span>
              </div>
              <p className="last-message">
                {conversation.lastMessage ? '🔒 Encrypted message' : 'No messages yet'}
              </p>
            </div>
          </div>
        ))}

        {conversations.length === 0 && (
          <div className="no-chats">
            <p>No conversations yet</p>
            <p>Start a new chat!</p>
          </div>
        )}
      </div>

      {showNewChat && (
        <div className="modal-overlay" onClick={() => setShowNewChat(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>New Encrypted Chat</h3>
            
            <div className="user-list">
              {filteredUsers.map((user) => (
                <div
                  key={user.uid}
                  className={`user-item ${selectedUser?.uid === user.uid ? 'selected' : ''}`}
                  onClick={() => setSelectedUser(user)}
                >
                  <img src={user.avatar || 'https://via.placeholder.com/40'} alt={user.name} />
                  <div>
                    <h5>{user.name}</h5>
                    <p>{user.email}</p>
                  </div>
                </div>
              ))}
            </div>

            {selectedUser && (
              <div className="key-input-section">
                <label>Encryption Key</label>
                <input
                  type="password"
                  value={encryptionKey}
                  onChange={(e) => setEncryptionKey(e.target.value)}
                  placeholder="Enter encryption key"
                />
                <p className="key-note">
                  Both users must use the same key to decrypt messages
                </p>
              </div>
            )}

            <div className="modal-actions">
              <button className="cancel-btn" onClick={() => setShowNewChat(false)}>
                Cancel
              </button>
              <button 
                className="create-btn" 
                onClick={handleCreateChat}
                disabled={!selectedUser || !encryptionKey}
              >
                Create Chat
              </button>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        .sidebar {
          display: flex;
          flex-direction: column;
          height: 100%;
          background: white;
        }

        .sidebar-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 20px;
          border-bottom: 1px solid #e4e6eb;
        }

        .user-profile {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .user-avatar {
          width: 40px;
          height: 40px;
          border-radius: 50%;
        }

        .user-profile h3 {
          margin: 0;
          font-size: 16px;
          color: #1c1e21;
        }

        .user-status {
          font-size: 12px;
          color: #31a24c;
        }

        .new-chat-btn {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          background: #0084ff;
          color: white;
          border: none;
          cursor: pointer;
          font-size: 24px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .new-chat-btn:hover {
          background: #0073e6;
        }

        .search-bar {
          padding: 15px 20px;
          border-bottom: 1px solid #e4e6eb;
        }

        .search-bar input {
          width: 100%;
          padding: 10px 15px;
          border: 1px solid #e4e6eb;
          border-radius: 20px;
          font-size: 14px;
          outline: none;
          background: #f0f2f5;
        }

        .search-bar input:focus {
          background: white;
          border-color: #0084ff;
        }

        .chat-list {
          flex: 1;
          overflow-y: auto;
        }

        .section-title {
          padding: 15px 20px 10px;
          margin: 0;
          font-size: 13px;
          color: #65676b;
          text-transform: uppercase;
        }

        .chat-item {
          display: flex;
          align-items: center;
          padding: 12px 20px;
          cursor: pointer;
          transition: background 0.2s;
          gap: 12px;
        }

        .chat-item:hover {
          background: #f0f2f5;
        }

        .chat-item.active {
          background: #e7f3ff;
        }

        .chat-avatar {
          width: 50px;
          height: 50px;
          border-radius: 50%;
        }

        .chat-info {
          flex: 1;
          min-width: 0;
        }

        .chat-name-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 4px;
        }

        .chat-name-row h5 {
          margin: 0;
          font-size: 14px;
          color: #1c1e21;
        }

        .chat-time {
          font-size: 11px;
          color: #65676b;
        }

        .last-message {
          margin: 0;
          font-size: 13px;
          color: #65676b;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .no-chats {
          text-align: center;
          padding: 40px 20px;
          color: #65676b;
        }

        .no-chats p {
          margin: 5px 0;
        }

        .modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.5);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
        }

        .modal {
          background: white;
          border-radius: 12px;
          padding: 24px;
          width: 90%;
          max-width: 500px;
          max-height: 80vh;
          overflow-y: auto;
        }

        .modal h3 {
          margin: 0 0 20px;
          color: #1c1e21;
        }

        .user-list {
          max-height: 300px;
          overflow-y: auto;
          margin-bottom: 20px;
        }

        .user-item {
          display: flex;
          align-items: center;
          padding: 12px;
          cursor: pointer;
          border-radius: 8px;
          transition: background 0.2s;
          gap: 12px;
        }

        .user-item:hover {
          background: #f0f2f5;
        }

        .user-item.selected {
          background: #e7f3ff;
          border: 1px solid #0084ff;
        }

        .user-item img {
          width: 40px;
          height: 40px;
          border-radius: 50%;
        }

        .user-item h5 {
          margin: 0;
          font-size: 14px;
          color: #1c1e21;
        }

        .user-item p {
          margin: 4px 0 0;
          font-size: 12px;
          color: #65676b;
        }

        .key-input-section {
          margin-bottom: 20px;
        }

        .key-input-section label {
          display: block;
          margin-bottom: 8px;
          font-size: 14px;
          color: #1c1e21;
          font-weight: bold;
        }

        .key-input-section input {
          width: 100%;
          padding: 10px;
          border: 1px solid #ddd;
          border-radius: 6px;
          font-size: 14px;
        }

        .key-note {
          font-size: 12px;
          color: #65676b;
          margin-top: 8px;
        }

        .modal-actions {
          display: flex;
          gap: 10px;
          justify-content: flex-end;
        }

        .cancel-btn,
        .create-btn {
          padding: 10px 20px;
          border-radius: 6px;
          border: none;
          cursor: pointer;
          font-weight: bold;
          font-size: 14px;
        }

        .cancel-btn {
          background: #e4e6eb;
          color: #1c1e21;
        }

        .create-btn {
          background: #0084ff;
          color: white;
        }

        .create-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }
      `}</style>
    </div>
  );
}