'use client';

import React, { useEffect, useRef } from 'react';
import Sidebar from '@/components/layout/Sidebar';
import ConversationHeader from '@/components/chat/ConversationHeader';
import MessageBubble from '@/components/chat/MessageBubble';
import ChatInput from '@/components/chat/ChatInput';
import { useChatStore } from '@/store/chatStore';

export default function Page() {
  const { 
    conversations, 
    currentConversationId, 
    isSidebarOpen, 
    toggleSidebar,
    deleteMessage,
    theme
  } = useChatStore();
  
  const currentConversation = conversations.find((c) => c.id === currentConversationId);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  // Auto-scroll to bottom when new messages are added
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [currentConversation?.messages.length]);

  // Apply persisted theme on mount and when changed
  useEffect(() => {
    const html = document.documentElement;
    html.setAttribute('data-theme', theme);
    if (theme === 'dark') html.classList.add('dark');
    else html.classList.remove('dark');
  }, [theme]);


  return (
    <div className="flex h-dvh w-full overflow-hidden" style={{ background: 'var(--app-bg)', color: 'var(--text)' }}>
      {/* Sidebar */}
      <Sidebar />

      {/* Main content */}
      <main className="flex min-w-0 flex-1 flex-col relative">
        <ConversationHeader />

        {!currentConversation ? (
          // Welcome screen
          <div className="flex flex-1 items-center justify-center p-4 sm:p-6">
            <div className="text-center w-full max-w-md px-4 glass-card rounded-2xl py-6">
              <div className="mb-6">
                <svg className="mx-auto h-16 w-16 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
              </div>
              <h2 className="mb-2 text-xl sm:text-2xl font-semibold text-[var(--text)]">
                Welcome to One Stop Agent
              </h2>
              <p className="mb-6 text-sm sm:text-base muted">
                Start a new conversation to begin chatting. You can send messages, upload files, and manage your conversation history.
              </p>
              <div className="space-y-2 sm:space-y-3">
                <div className="flex items-center justify-center space-x-2 text-xs sm:text-sm text-gray-500 dark:text-gray-400">
                  <svg className="h-3 w-3 sm:h-4 sm:w-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                  </svg>
                  <span className="text-center">Upload files (PDF, DOCX, Images, etc.)</span>
                </div>
                <div className="flex items-center justify-center space-x-2 text-xs sm:text-sm text-gray-500 dark:text-gray-400">
                  <svg className="h-3 w-3 sm:h-4 sm:w-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                  </svg>
                  <span className="text-center">Manage conversation history</span>
                </div>
                <div className="flex items-center justify-center space-x-2 text-xs sm:text-sm text-gray-500 dark:text-gray-400">
                  <svg className="h-3 w-3 sm:h-4 sm:w-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                  </svg>
                  <span className="text-center">Ready to chat with AI!</span>
                </div>
              </div>
              <div className="mt-6 sm:hidden">
                {!isSidebarOpen && (
                  <button 
                    onClick={toggleSidebar} 
                    className="rounded-lg bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700 transition-colors"
                  >
                    Open Conversations
                  </button>
                )}
              </div>
            </div>
          </div>
        ) : (
          // Chat interface
          <div className="flex flex-1 flex-col min-h-0">
            {/* Messages area */}
            <div 
              ref={scrollRef} 
              className="flex-1 min-h-0 space-y-3 sm:space-y-4 overflow-y-auto p-3 sm:p-6"
            >
              {currentConversation.messages.length === 0 ? (
                <div className="text-center text-gray-500 dark:text-gray-400">
                  <p>No messages yet. Start the conversation!</p>
                </div>
              ) : (
                currentConversation.messages.map((message) => (
                  <MessageBubble
                    key={message.id}
                    message={message}
                    onDelete={() => deleteMessage(currentConversation.id, message.id)}
                  />
                ))
              )}
            </div>

            {/* Chat input */}
            <div className="border-t soft-border bg-[var(--app-bg)] p-4 sm:p-6">
              <ChatInput />
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
