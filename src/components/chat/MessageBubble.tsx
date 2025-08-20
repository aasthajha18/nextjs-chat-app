'use client';

import React from 'react';
import { Message } from '@/types';
import { formatDistanceToNow } from 'date-fns';
import { getFileIcon, formatFileSize } from '@/utils/fileUtils';
import IconButton from '@/components/ui/IconButton';

interface MessageBubbleProps {
  message: Message;
  onDelete?: () => void;
}

export default function MessageBubble({ message, onDelete }: MessageBubbleProps) {
  const isUser = message.role === 'user';

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-[85%] sm:max-w-[80%] rounded-2xl px-4 py-3 border ${
          isUser
            ? 'bg-[var(--bubble-user)] text-[var(--text)] border-[var(--border)]'
            : 'bg-[var(--bubble-assistant)] text-[var(--text)] border-[var(--border)]'
        }`}
      >
        {/* Message content */}
        <div className="whitespace-pre-wrap">{message.content}</div>

        {/* File attachments */}
        {message.files && message.files.length > 0 && (
          <div className="mt-3 space-y-2">
            {message.files.map((file) => (
              <FileAttachment key={file.id} file={file} />
            ))}
          </div>
        )}

        {/* Message metadata */}
        <div className="mt-2 flex items-center justify-between text-xs opacity-70">
          <span className="text-xs">{formatDistanceToNow(message.timestamp, { addSuffix: true })}</span>
          {onDelete && (
            <IconButton
              onClick={onDelete}
              variant="ghost"
              size="sm"
              className="ml-2 h-5 w-5 sm:h-6 sm:w-6 opacity-0 transition-opacity hover:opacity-100"
            >
              <svg className="h-2.5 w-2.5 sm:h-3 sm:w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </IconButton>
          )}
        </div>
      </div>
    </div>
  );
}

interface FileAttachmentProps {
  file: {
    id: string;
    name: string;
    size: number;
    type: string;
    url?: string;
  };
}

function FileAttachment({ file }: FileAttachmentProps) {
  const handleFileClick = () => {
    if (file.url) {
      window.open(file.url, '_blank');
    }
  };

  return (
    <div className="flex items-center space-x-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-2">
      <span className="text-base sm:text-lg flex-shrink-0">{getFileIcon(file.type)}</span>
      <div className="flex-1 min-w-0">
        <div className="truncate text-sm sm:text-base font-medium text-[var(--text)]">
          {file.name}
        </div>
        <div className="text-xs text-[var(--muted-text)]">
          {formatFileSize(file.size)}
        </div>
      </div>
      {file.url && (
        <IconButton
          onClick={handleFileClick}
          variant="ghost"
          size="sm"
          className="h-5 w-5 sm:h-6 sm:w-6 flex-shrink-0"
          title="Open file"
        >
          <svg className="h-3 w-3 sm:h-4 sm:w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
          </svg>
        </IconButton>
      )}
    </div>
  );
}
