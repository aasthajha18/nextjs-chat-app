'use client';

import React from 'react';
import { useChatStore } from '@/store/chatStore';
import IconButton from '@/components/ui/IconButton';

export default function ConversationHeader() {
  const { conversations, currentConversationId, toggleSidebar } = useChatStore();
  
  const currentConversation = conversations.find((c) => c.id === currentConversationId);

  return (
    <header className="flex items-center justify-between border-b border-gray-200 bg-white px-3 sm:px-4 py-2 sm:py-3 dark:border-gray-800 dark:bg-gray-900">
      <div className="flex items-center space-x-2 sm:space-x-3">
        <IconButton
          onClick={toggleSidebar}
          variant="ghost"
          size="sm"
          className="lg:hidden"
        >
          <svg className="h-4 w-4 sm:h-5 sm:w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </IconButton>
        
        <div className="min-w-0 flex-1">
          <h1 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-white truncate">
            {currentConversation?.title || 'New Conversation'}
          </h1>
          {currentConversation && (
            <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">
              {currentConversation.messages.length} messages
            </p>
          )}
        </div>
      </div>

                    <div className="flex items-center space-x-1 sm:space-x-2">
        {currentConversation && (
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
        )}
      </div>
    </header>
  );
}
