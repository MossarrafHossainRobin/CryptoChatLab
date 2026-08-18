'use client';

import { useState } from 'react';
import { EncryptionManager } from '../utils/encryption';

export default function MessageBubble({ message, isOwn, encryptionKey }) {
  const [isDecrypted, setIsDecrypted] = useState(false);
  const [decryptedContent, setDecryptedContent] = useState('');
  const [decryptError, setDecryptError] = useState(false);
  const [isDecrypting, setIsDecrypting] = useState(false);

  const encryptionManager = new EncryptionManager();

  const handleDecrypt = async () => {
    if (!encryptionKey) {
      alert('Please enter the encryption key in the header first');
      return;
    }

    setIsDecrypting(true);
    try {
      const decrypted = await encryptionManager.decrypt(
        message.content,
        message.cipherType || 'aes',
        encryptionKey
      );
      setDecryptedContent(decrypted);
      setIsDecrypted(true);
      setDecryptError(false);
    } catch (error) {
      console.error('Decryption error:', error);
      setDecryptError(true);
      setIsDecrypted(true);
    } finally {
      setIsDecrypting(false);
    }
  };

  const formatTime = (timestamp) => {
    if (!timestamp) return '';
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className={`message-wrapper ${isOwn ? 'own' : 'other'}`}>
      <div className={`message-bubble ${isDecrypted ? 'decrypted' : ''}`}>
        {!isDecrypted ? (
          <div className="encrypted-view">
            <div className="encrypted-icon">🔒</div>
            <div className="encrypted-text">
              {message.content?.substring(0, 50)}...
            </div>
            <button 
              className="decrypt-btn" 
              onClick={handleDecrypt}
              disabled={isDecrypting}
            >
              {isDecrypting ? '...' : 'Decrypt'}
            </button>
          </div>
        ) : decryptError ? (
          <div className="error-view">
            <div className="error-icon">⚠️</div>
            <div>Decryption failed</div>
            <button className="decrypt-btn" onClick={handleDecrypt}>
              Try Again
            </button>
          </div>
        ) : (
          <div className="message-content">
            {decryptedContent}
          </div>
        )}
        
        <div className="message-meta">
          <span className="timestamp">{formatTime(message.timestamp)}</span>
          <span className="cipher-badge">{message.cipherType || 'aes'}</span>
        </div>
      </div>

      <style jsx>{`
        .message-wrapper {
          display: flex;
          margin-bottom: 15px;
        }

        .message-wrapper.own {
          justify-content: flex-end;
        }

        .message-bubble {
          max-width: 60%;
          padding: 12px 16px;
          border-radius: 18px;
          position: relative;
          word-wrap: break-word;
          animation: fadeIn 0.3s;
        }

        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .own .message-bubble {
          background: #0084ff;
          color: white;
          border-bottom-right-radius: 4px;
        }

        .other .message-bubble {
          background: white;
          color: #1c1e21;
          border-bottom-left-radius: 4px;
        }

        .encrypted-view {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .encrypted-icon {
          font-size: 16px;
        }

        .encrypted-text {
          flex: 1;
          font-size: 13px;
          opacity: 0.8;
        }

        .decrypt-btn {
          background: rgba(255, 255, 255, 0.2);
          border: none;
          color: inherit;
          padding: 4px 8px;
          border-radius: 4px;
          cursor: pointer;
          font-size: 11px;
          white-space: nowrap;
        }

        .other .decrypt-btn {
          background: #f0f2f5;
          color: #65676b;
        }

        .decrypt-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .error-view {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 14px;
        }

        .error-icon {
          font-size: 16px;
        }

        .message-content {
          font-size: 14px;
          line-height: 1.4;
        }

        .message-meta {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-top: 5px;
          gap: 10px;
        }

        .timestamp {
          font-size: 10px;
          opacity: 0.7;
        }

        .cipher-badge {
          font-size: 9px;
          font-weight: bold;
          text-transform: uppercase;
          padding: 2px 6px;
          background: rgba(255, 255, 255, 0.2);
          border-radius: 3px;
        }

        .other .cipher-badge {
          background: #f0f2f5;
        }

        @media (max-width: 768px) {
          .message-bubble {
            max-width: 80%;
          }
        }
      `}</style>
    </div>
  );
}