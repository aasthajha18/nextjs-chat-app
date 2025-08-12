'use client';

import React, { useState, useRef, useCallback } from 'react';
import { useChatStore } from '@/store/chatStore';
import Button from '@/components/ui/Button';
import IconButton from '@/components/ui/IconButton';
import { validateFile, createChatFile, ACCEPTED_FILE_TYPES, MAX_FILE_SIZE } from '@/utils/fileUtils';
import { ChatFile } from '@/types';

export default function ChatInput() {
  const [message, setMessage] = useState('');
  const [attachedFiles, setAttachedFiles] = useState<ChatFile[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const { 
    conversations, 
    currentConversationId, 
    createConversation, 
    addMessage
  } = useChatStore();

  const handleSendMessage = useCallback(async () => {
    if (!message.trim() && attachedFiles.length === 0) return;

    setIsLoading(true);
    
    try {
      // Create conversation if none exists
      let conversationId = currentConversationId;
      if (!conversationId) {
        createConversation();
        conversationId = conversations[0]?.id;
      }

      if (conversationId) {
        const currentConversation = conversations.find(c => c.id === conversationId);
        
        // Add user message
        addMessage(conversationId, {
          content: message.trim(),
          role: 'user',
          files: attachedFiles,
        });

        // Call the AI API
        const response = await fetch('/api/chat', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            message: message.trim(),
            conversationId,
            files: attachedFiles,
            conversationHistory: currentConversation?.messages || [],
          }),
        });

        const result = await response.json();

        if (result.success) {
          // Add AI response
          addMessage(conversationId!, {
            content: result.message.content,
            role: 'assistant',
          });
        } else {
          // Add error message
          addMessage(conversationId!, {
            content: `Error: ${result.error}`,
            role: 'assistant',
          });
        }
      }
    } catch (error) {
      console.error('Error sending message:', error);
      // Add error message to conversation
      if (currentConversationId) {
        addMessage(currentConversationId, {
          content: 'Sorry, there was an error processing your message. Please try again.',
          role: 'assistant',
        });
      }
    } finally {
      setMessage('');
      setAttachedFiles([]);
      setIsLoading(false);
    }
  }, [message, attachedFiles, currentConversationId, conversations, createConversation, addMessage]);

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    
    files.forEach((file) => {
      const validation = validateFile(file);
      if (!validation.isValid) {
        alert(validation.error);
        return;
      }

      const chatFile = createChatFile(file);
      setAttachedFiles(prev => [...prev, chatFile]);
    });

    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const removeFile = (fileId: string) => {
    setAttachedFiles(prev => prev.filter(f => f.id !== fileId));
  };

  const openFileSelector = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="space-y-2 sm:space-y-3">
      {/* File attachments preview */}
      {attachedFiles.length > 0 && (
        <div className="flex flex-wrap gap-1 sm:gap-2">
          {attachedFiles.map((file) => (
            <div
              key={file.id}
              className="flex items-center space-x-1 sm:space-x-2 rounded-lg border border-gray-300 bg-gray-50 px-2 py-1 sm:px-3 sm:py-2 dark:border-gray-600 dark:bg-gray-800"
            >
              <span className="text-xs sm:text-sm truncate max-w-20 sm:max-w-32">{file.name}</span>
              <IconButton
                onClick={() => removeFile(file.id)}
                variant="ghost"
                size="sm"
                className="h-5 w-5 sm:h-6 sm:w-6 flex-shrink-0"
              >
                <svg className="h-3 w-3 sm:h-4 sm:w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </IconButton>
            </div>
          ))}
        </div>
      )}

      {/* Input area */}
      <div className="flex items-end space-x-1 sm:space-x-2">
        <div className="flex-1">
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Type your message..."
            className="w-full resize-none rounded-lg border border-gray-300 bg-white px-3 py-2 sm:px-4 sm:py-3 text-sm sm:text-base text-gray-900 placeholder-gray-500 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100 dark:placeholder-gray-400"
            rows={1}
            style={{ minHeight: '40px', maxHeight: '120px' }}
          />
        </div>

        <div className="flex items-center space-x-1">
          {/* File upload button */}
          <IconButton
            onClick={openFileSelector}
            variant="ghost"
            size="sm"
            title="Attach file"
            disabled={isLoading}
            className="h-8 w-8 sm:h-10 sm:w-10"
          >
            <svg className="h-4 w-4 sm:h-5 sm:w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
            </svg>
          </IconButton>

          {/* Send button */}
          <Button
            onClick={handleSendMessage}
            disabled={(!message.trim() && attachedFiles.length === 0) || isLoading}
            size="sm"
            className="h-8 px-2 sm:h-10 sm:px-4"
          >
            {isLoading ? (
              <svg className="h-4 w-4 sm:h-5 sm:w-5 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
            ) : (
              <svg className="h-4 w-4 sm:h-5 sm:w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
            )}
          </Button>
        </div>
      </div>

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept={ACCEPTED_FILE_TYPES.join(',')}
        onChange={handleFileSelect}
        className="hidden"
      />

      {/* File upload info */}
      <div className="text-xs text-gray-500 dark:text-gray-400">
        <span className="hidden sm:inline">Supported files: Images, PDF, DOCX, TXT, CSV, JSON, XML (max {Math.round(MAX_FILE_SIZE / 1024 / 1024)}MB)</span>
        <span className="sm:hidden">Files: Images, PDF, DOCX, TXT, CSV, JSON, XML</span>
      </div>
    </div>
  );
}
