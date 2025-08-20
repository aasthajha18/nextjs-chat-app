'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useChatStore } from '@/store/chatStore';
import IconButton from '@/components/ui/IconButton';

export default function ConversationHeader() {
  const { conversations, currentConversationId, toggleSidebar, renameConversation, theme, toggleTheme } = useChatStore();
  const [isEditing, setIsEditing] = useState(false);
  const [tempTitle, setTempTitle] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);
  
  const currentConversation = conversations.find((c) => c.id === currentConversationId);

  useEffect(() => {
    if (isEditing) inputRef.current?.focus();
  }, [isEditing]);

  useEffect(() => {
    if (currentConversation) setTempTitle(currentConversation.title);
  }, [currentConversationId]);

  return (
    <header className="sticky top-0 z-20 flex items-center justify-between border-b soft-border px-3 sm:px-4 py-2 sm:py-3" style={{ background: 'var(--app-bg)' }}>
      <div className="flex items-center gap-2 sm:gap-3">
        <IconButton
          onClick={toggleSidebar}
          variant="ghost"
          size="sm"
          className="md:hidden"
        >
          <svg className="h-4 w-4 sm:h-5 sm:w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </IconButton>
        
        <div className="min-w-0 flex-1">
          {currentConversation ? (
            isEditing ? (
              <input
                ref={inputRef}
                value={tempTitle}
                onChange={(e) => setTempTitle(e.target.value)}
                onBlur={() => {
                  setIsEditing(false);
                  if (tempTitle.trim() && currentConversationId) {
                    renameConversation(currentConversationId, tempTitle.trim());
                  }
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    (e.target as HTMLInputElement).blur();
                  } else if (e.key === 'Escape') {
                    setIsEditing(false);
                    setTempTitle(currentConversation.title);
                  }
                }}
                className="w-full rounded-md border soft-border bg-transparent px-2 py-1 text-base sm:text-lg font-semibold text-[var(--text)]"
              />
            ) : (
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-lg font-semibold text-[var(--text)] truncate">
                  {currentConversation.title}
                </h1>
                <IconButton
                  onClick={() => {
                    setTempTitle(currentConversation.title);
                    setIsEditing(true);
                  }}
                  variant="ghost"
                  size="sm"
                  title="Rename conversation"
                >
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5h2m-1 14v-4m0 0l-2-2m2 2l2-2M7 9l4-4a2.828 2.828 0 014 4l-4 4H7V9z" />
                  </svg>
                </IconButton>
              </div>
            )
          ) : (
            <h1 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-white truncate">New Conversation</h1>
          )}
          {currentConversation && (
            <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">
              {currentConversation.messages.length} messages
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center space-x-1 sm:space-x-2">
        <IconButton
          onClick={toggleTheme}
          variant="secondary"
          size="sm"
          className="bg-[var(--card)]/70 border border-[var(--border)] text-[var(--text)]"
          aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
        >
          {theme === 'dark' ? (
            <svg className="h-4 w-4 sm:h-5 sm:w-5" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
              <path d="M21 12.79A9 9 0 1111.21 3a7 7 0 109.79 9.79z" />
            </svg>
          ) : (
            <svg className="h-4 w-4 sm:h-5 sm:w-5" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
              <path d="M12 3v2m0 14v2m7-9h2M3 12H1m15.364-6.364l1.414 1.414M6.222 17.778l-1.414 1.414m0-12.728l1.414 1.414M18.778 17.778l1.414 1.414" />
              <circle cx="12" cy="12" r="4" />
            </svg>
          )}
        </IconButton>
        {/* {currentConversation && (
          <IconButton
            variant="ghost"
            size="sm"
            title="Export conversation"
            className="hidden sm:flex"
          >
            <svg className="h-4 w-4 sm:h-5 sm:w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </IconButton>
        )} */}
      </div>
    </header>
  );
}
