'use client';

import { useState, useEffect } from 'react';
import { X, Shield, Key, Lock, Info, Users, Settings } from 'lucide-react';

export default function UserList({ conversation, onClose, isMobile }) {
  const [encryptionInfo, setEncryptionInfo] = useState({
    cipherType: 'aes',
    keyLength: 0,
    securityLevel: 'High'
  });

  useEffect(() => {
    if (conversation) {
      setEncryptionInfo({
        cipherType: conversation.cipherType || 'aes',
        keyLength: conversation.encryptionKey?.length || 0,
        securityLevel: getSecurityLevel(conversation.cipherType || 'aes')
      });
    }
  }, [conversation]);

  const getSecurityLevel = (cipherType) => {
    const levels = {
      aes: 'High',
      des: 'Medium',
      playfair: 'Low',
      caesar: 'Low',
      autokey: 'Low'
    };
    return levels[cipherType] || 'Medium';
  };

  const getSecurityColor = (level) => {
    const colors = {
      High: '#10b981',
      Medium: '#f59e0b',
      Low: '#ef4444'
    };
    return colors[level] || '#6b7280';
  };

  if (!conversation) {
    return (
      <div className="user-list-empty">
        <div className="empty-content">
          <Users size={48} />
          <h3>No Conversation Selected</h3>
          <p>Select a conversation to view details</p>
        </div>
        <style jsx>{`
          .user-list-empty {
            height: 100%;
            display: flex;
            align-items: center;
            justify-content: center;
            background: #f9fafb;
          }
          .empty-content {
            text-align: center;
            color: #9ca3af;
          }
          .empty-content h3 {
            color: #374151;
            margin: 16px 0 8px;
          }
          .empty-content p {
            font-size: 14px;
          }
        `}</style>
      </div>
    );
  }

  return (
    <div className="user-list">
      {/* Header */}
      <div className="user-list-header">
        <h2>Conversation Info</h2>
        <button className="close-btn" onClick={onClose}>
          <X size={20} />
        </button>
      </div>

      {/* User Profile */}
      <div className="user-profile-section">
        <img 
          src={conversation.avatar || 'https://via.placeholder.com/80'} 
          alt={conversation.name}
          className="user-avatar"
        />
        <h3 className="user-name">{conversation.name}</h3>
        <span className="user-status">
          <span className="status-dot"></span>
          Online
        </span>
      </div>

      {/* Encryption Info */}
      <div className="encryption-section">
        <h4 className="section-title">
          <Shield size={16} />
          Encryption Details
        </h4>
        
        <div className="info-card">
          <div className="info-item">
            <span className="info-label">
              <Lock size={14} />
              Cipher Type
            </span>
            <span className="info-value">
              {encryptionInfo.cipherType.toUpperCase()}
            </span>
          </div>

          <div className="info-item">
            <span className="info-label">
              <Key size={14} />
              Key Length
            </span>
            <span className="info-value">
              {encryptionInfo.keyLength} characters
            </span>
          </div>

          <div className="info-item">
            <span className="info-label">
              <Shield size={14} />
              Security Level
            </span>
            <span 
              className="security-badge"
              style={{ 
                backgroundColor: getSecurityColor(encryptionInfo.securityLevel) + '20',
                color: getSecurityColor(encryptionInfo.securityLevel)
              }}
            >
              {encryptionInfo.securityLevel}
            </span>
          </div>
        </div>
      </div>

      {/* Security Tips */}
      <div className="security-tips">
        <h4 className="section-title">
          <Info size={16} />
          Security Tips
        </h4>
        <ul className="tips-list">
          <li>Never share your encryption key with others</li>
          <li>Use a strong, unique key for each conversation</li>
          <li>Verify the recipient's identity before sharing sensitive data</li>
          <li>Regularly rotate your encryption keys</li>
        </ul>
      </div>

      {/* Actions */}
      <div className="action-buttons">
        <button className="action-btn">
          <Settings size={16} />
          Conversation Settings
        </button>
        <button className="action-btn danger">
          <X size={16} />
          Delete Conversation
        </button>
      </div>

      <style jsx>{`
        .user-list {
          height: 100%;
          display: flex;
          flex-direction: column;
          background: white;
        }

        .user-list-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 20px;
          border-bottom: 1px solid #e5e7eb;
        }

        .user-list-header h2 {
          margin: 0;
          font-size: 18px;
          color: #1f2937;
        }

        .close-btn {
          background: none;
          border: none;
          cursor: pointer;
          color: #6b7280;
          padding: 8px;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s;
        }

        .close-btn:hover {
          background: #f3f4f6;
          color: #1f2937;
        }

        .user-profile-section {
          text-align: center;
          padding: 30px 20px;
          border-bottom: 1px solid #e5e7eb;
        }

        .user-avatar {
          width: 80px;
          height: 80px;
          border-radius: 50%;
          margin-bottom: 12px;
        }

        .user-name {
          margin: 0 0 8px;
          font-size: 20px;
          color: #1f2937;
        }

        .user-status {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          font-size: 14px;
          color: #10b981;
        }

        .status-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #10b981;
        }

        .encryption-section,
        .security-tips {
          padding: 20px;
          border-bottom: 1px solid #e5e7eb;
        }

        .section-title {
          display: flex;
          align-items: center;
          gap: 8px;
          margin: 0 0 16px;
          font-size: 14px;
          font-weight: 600;
          color: #374151;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .info-card {
          background: #f9fafb;
          border-radius: 12px;
          padding: 16px;
        }

        .info-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 10px 0;
          border-bottom: 1px solid #e5e7eb;
        }

        .info-item:last-child {
          border-bottom: none;
        }

        .info-label {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 13px;
          color: #6b7280;
        }

        .info-value {
          font-size: 13px;
          font-weight: 600;
          color: #1f2937;
        }

        .security-badge {
          padding: 4px 12px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 600;
        }

        .tips-list {
          margin: 0;
          padding: 0 0 0 20px;
          color: #6b7280;
          font-size: 13px;
          line-height: 1.6;
        }

        .tips-list li {
          margin-bottom: 8px;
        }

        .action-buttons {
          padding: 20px;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .action-btn {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 12px 16px;
          border: 1px solid #e5e7eb;
          border-radius: 8px;
          background: white;
          color: #374151;
          font-size: 14px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s;
        }

        .action-btn:hover {
          background: #f9fafb;
          border-color: #d1d5db;
        }

        .action-btn.danger {
          color: #ef4444;
          border-color: #fecaca;
        }

        .action-btn.danger:hover {
          background: #fef2f2;
          border-color: #ef4444;
        }

        @media (max-width: 768px) {
          .user-list {
            width: 100%;
          }
        }
      `}</style>
    </div>
  );
}