'use client';

import React from 'react';
import { useChatStore } from '@/store/chatStore';
import Button from '@/components/ui/Button';
import IconButton from '@/components/ui/IconButton';
import { formatDistanceToNow } from 'date-fns';

export default function Sidebar() {
  const {
    conversations,
    currentConversationId,
    isSidebarOpen,
    createConversation,
    deleteConversation,
    clearAllConversations,
    setCurrentConversation,
    toggleSidebar,
  } = useChatStore();

  if (!isSidebarOpen) {
    return (
      <div className="fixed left-0 top-0 z-40 h-full w-12 sm:w-16 bg-gray-900 lg:relative">
        <div className="flex h-full flex-col items-center justify-center">
          <IconButton
            onClick={toggleSidebar}
            className="text-white"
            size="sm"
          >
            <svg className="h-4 w-4 sm:h-5 sm:w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </IconButton>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed left-0 top-0 z-40 h-full w-80 flex-col bg-gray-900 text-white lg:relative lg:static">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-gray-700 p-3 sm:p-4">
        <h1 className="text-base sm:text-lg font-semibold">Chat History</h1>
        <IconButton
          onClick={toggleSidebar}
          variant="ghost"
          size="sm"
          className="text-gray-400 hover:text-white lg:hidden"
        >
          <svg className="h-4 w-4 sm:h-5 sm:w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </IconButton>
      </div>

      {/* New Chat Button */}
      <div className="p-3 sm:p-4">
        <Button
          onClick={() => createConversation()}
          className="w-full"
          size="md"
        >
          <svg className="mr-2 h-4 w-4 sm:h-5 sm:w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          <span className="hidden sm:inline">New Chat</span>
          <span className="sm:hidden">New</span>
        </Button>
      </div>

      {/* Conversations List */}
      <div className="flex-1 overflow-y-auto">
        {conversations.length === 0 ? (
          <div className="p-3 sm:p-4 text-center text-gray-400">
            <p className="text-sm sm:text-base">No conversations yet</p>
            <p className="text-xs sm:text-sm">Start a new chat to begin</p>
          </div>
        ) : (
          <div className="space-y-1 p-2">
            {conversations.map((conversation) => (
              <ConversationItem
                key={conversation.id}
                conversation={conversation}
                isActive={conversation.id === currentConversationId}
                onSelect={() => setCurrentConversation(conversation.id)}
                onDelete={() => deleteConversation(conversation.id)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      {conversations.length > 0 && (
        <div className="border-t border-gray-700 p-3 sm:p-4">
          <Button
            onClick={clearAllConversations}
            variant="danger"
            size="sm"
            className="w-full"
          >
            <span className="hidden sm:inline">Clear All History</span>
            <span className="sm:hidden">Clear All</span>
          </Button>
        </div>
      )}
    </div>
  );
}

interface ConversationItemProps {
  conversation: {
    id: string;
    title: string;
    updatedAt: Date;
    messages: unknown[];
  };
  isActive: boolean;
  onSelect: () => void;
  onDelete: () => void;
}

function ConversationItem({ conversation, isActive, onSelect, onDelete }: ConversationItemProps) {
  return (
    <div
      className={`group flex items-center justify-between rounded-lg p-2 sm:p-3 transition-colors hover:bg-gray-800 ${
        isActive ? 'bg-gray-800' : ''
      }`}
    >
      <button
        onClick={onSelect}
        className="flex-1 truncate text-left"
        title={conversation.title}
      >
        <div className="text-sm sm:text-base font-medium text-white">{conversation.title}</div>
        <div className="text-xs text-gray-400">
          {conversation.messages.length} messages • {formatDistanceToNow(conversation.updatedAt, { addSuffix: true })}
        </div>
      </button>
      
      <IconButton
        onClick={onDelete}
        variant="ghost"
        size="sm"
        className="opacity-0 transition-opacity group-hover:opacity-100 flex-shrink-0"
        title="Delete conversation"
      >
        <svg className="h-3 w-3 sm:h-4 sm:w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
        </svg>
      </IconButton>
    </div>
  );
}
