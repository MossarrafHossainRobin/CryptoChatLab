'use client';

import { useState, useEffect } from 'react';
import ChatWindow from './components/ChatWindow';
import Sidebar from './components/Sidebar';
import UserList from './components/UserList';
import { ChatProvider } from './utils/chatStore';

export default function ChatPage() {
  const [currentUser, setCurrentUser] = useState(null);
  const [activeConversation, setActiveConversation] = useState(null);
  const [showUserList, setShowUserList] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [showMobileView, setShowMobileView] = useState('sidebar'); // 'sidebar' | 'chat' | 'userlist'

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);

    const user = JSON.parse(localStorage.getItem('currentUser') || '{}');
    if (user.uid) {
      setCurrentUser(user);
    } else {
      const demoUser = {
        uid: 'user_' + Math.random().toString(36).substr(2, 9),
        name: 'Demo User',
        email: 'demo@example.com',
        avatar: 'https://via.placeholder.com/40',
        online: true
      };
      localStorage.setItem('currentUser', JSON.stringify(demoUser));
      setCurrentUser(demoUser);
    }

    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const handleConversationSelect = (conversation) => {
    setActiveConversation(conversation);
    if (isMobile) {
      setShowMobileView('chat');
    }
  };

  const handleBackToSidebar = () => {
    if (isMobile) {
      setShowMobileView('sidebar');
    }
  };

  const handleToggleUserList = () => {
    if (isMobile) {
      setShowMobileView('userlist');
    } else {
      setShowUserList(!showUserList);
    }
  };

  if (!currentUser) {
    return (
      <div className="loading-screen">
        <div className="spinner"></div>
        <p>Loading chat...</p>
        <style jsx>{`
          .loading-screen {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            height: 100vh;
            background: #f0f2f5;
          }
          .spinner {
            width: 40px;
            height: 40px;
            border: 4px solid #f3f3f3;
            border-top: 4px solid #0084ff;
            border-radius: 50%;
            animation: spin 1s linear infinite;
            margin-bottom: 20px;
          }
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  return (
    <ChatProvider currentUser={currentUser}>
      <div className="messenger-container">
        {/* Left Sidebar - Conversation List */}
        <div className={`left-sidebar ${isMobile ? (showMobileView === 'sidebar' ? 'show' : '') : ''}`}>
          <Sidebar
            currentUser={currentUser}
            activeConversationId={activeConversation?.id}
            onConversationSelect={handleConversationSelect}
          />
        </div>

        {/* Middle - Chat Area */}
        <div className={`chat-area ${isMobile ? (showMobileView === 'chat' ? 'show' : '') : ''}`}>
          <ChatWindow
            conversation={activeConversation}
            currentUser={currentUser}
            onBack={handleBackToSidebar}
            isMobile={isMobile}
            onToggleUserList={handleToggleUserList}
          />
        </div>

        {/* Right - User Info Panel */}
        <div className={`right-panel ${isMobile ? (showMobileView === 'userlist' ? 'show' : '') : (showUserList ? 'show' : '')}`}>
          <UserList
            conversation={activeConversation}
            onClose={handleToggleUserList}
            isMobile={isMobile}
          />
        </div>
      </div>

      <style jsx>{`
        .messenger-container {
          display: flex;
          height: 100vh;
          background: #f0f2f5;
          overflow: hidden;
        }

        .left-sidebar {
          width: 320px;
          background: white;
          border-right: 1px solid #e4e6eb;
          flex-shrink: 0;
        }

        .chat-area {
          flex: 1;
          display: flex;
          flex-direction: column;
          background: #f0f2f5;
          min-width: 0;
        }

        .right-panel {
          width: 300px;
          background: white;
          border-left: 1px solid #e4e6eb;
          flex-shrink: 0;
          transition: width 0.3s ease;
        }

        .right-panel:not(.show) {
          width: 0;
          overflow: hidden;
        }

        @media (max-width: 768px) {
          .left-sidebar,
          .chat-area,
          .right-panel {
            position: absolute;
            top: 0;
            bottom: 0;
            width: 100%;
          }

          .left-sidebar {
            left: 0;
            transform: translateX(0);
            transition: transform 0.3s ease;
          }

          .left-sidebar:not(.show) {
            transform: translateX(-100%);
          }

          .chat-area {
            left: 0;
            transform: translateX(100%);
            transition: transform 0.3s ease;
          }

          .chat-area.show {
            transform: translateX(0);
          }

          .right-panel {
            right: 0;
            transform: translateX(100%);
            transition: transform 0.3s ease;
          }

          .right-panel.show {
            transform: translateX(0);
          }
        }
      `}</style>
    </ChatProvider>
  );
}