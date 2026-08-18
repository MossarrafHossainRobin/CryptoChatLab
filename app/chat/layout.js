'use client';

export default function ChatLayout({ children }) {
  return (
    <div className="chat-layout">
      {children}
      <style jsx global>{`
        .chat-layout {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          z-index: 9999;
          background: #f0f2f5;
          overflow: hidden;
        }
      `}</style>
    </div>
  );
}