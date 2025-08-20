'use client';

import React, { useState, useRef, useCallback } from 'react';
import { useChatStore } from '@/store/chatStore';
import Button from '@/components/ui/Button';
import IconButton from '@/components/ui/IconButton';
import { validateFile, createChatFile, ACCEPTED_FILE_TYPES, MAX_FILE_SIZE } from '@/utils/fileUtils';
import { ChatFile } from '@/types'; 

import { getStreamedResponse } from '@/services/apiService';

export default function ChatInput() {
  const [message, setMessage] = useState('');
  const [attachedFiles, setAttachedFiles] = useState<ChatFile[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [model, setModel] = useState("gpt-4"); // default model
  const fileInputRef = useRef<HTMLInputElement>(null);
  const folderInputRef = useRef<HTMLInputElement>(null);

  const { 
    conversations, 
    currentConversationId, 
    createConversation, 
    addMessage,
    updateMessage
  } = useChatStore();

  const handleSendMessage = useCallback(async () => {
    if (!message.trim() && attachedFiles.length === 0) return;

    setIsLoading(true);
    
    try {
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

        const assistantMessage = addMessage(conversationId, {
          content: 'Thinking..',
          role: 'assistant',
        });

        setMessage('');
        setAttachedFiles([]);

        let completeContent = '';

        for await (const chunk of getStreamedResponse(message.trim(), model)) {
          completeContent += chunk;
          setMessage(prev => prev + chunk);

          updateMessage(conversationId, assistantMessage.id, completeContent);
        }
        
      }
    } catch (error) {
      console.error('Error sending message:', error);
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
  }, [message, attachedFiles, currentConversationId, conversations, createConversation, addMessage, model]);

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

  const openFolderSelector = () => {
    folderInputRef.current?.click();
  };

  const handleFolderSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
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
    if (folderInputRef.current) {
      folderInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-2 sm:space-y-3">
      {/* File attachments preview */}
      {attachedFiles.length > 0 && (
        <div className="flex flex-wrap gap-1 sm:gap-2">
          {attachedFiles.map((file) => (
            <div
              key={file.id}
              className="flex items-center space-x-1 sm:space-x-2 rounded-lg border soft-border bg-[var(--card)] px-2 py-1 sm:px-3 sm:py-2"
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
      <div className="flex items-end gap-2 sm:gap-2 flex-wrap">
        <div className="flex-1">
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Type your message..."
            className="w-full resize-none rounded-xl border soft-border bg-[var(--card)] px-4 py-3 text-sm sm:text-base text-[var(--text)] placeholder-[var(--muted-text)] focus:outline-none"
            rows={1}
            style={{ minHeight: '44px', maxHeight: '160px' }}
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          {/* Model first on mobile for easier access */}
          <select
            value={model}
            onChange={(e) => setModel(e.target.value)}
            className="border soft-border rounded-md text-sm px-3 bg-[var(--card)] text-[var(--text)] focus:outline-none h-10 order-2 sm:order-none flex-1 sm:flex-none"
          >
            <option value="gpt-5">GPT-5</option>
            <option value="gpt-4">GPT-4</option>
            <option value="gpt-3.5">GPT-3.5 Turbo</option>
          </select>
          {/* File upload button */}
          <IconButton
            onClick={openFileSelector}
            variant="ghost"
            size="sm"
            title="Attach file"
            disabled={isLoading}
            className="h-10 w-10"
          >
            <svg className="h-4 w-4 sm:h-5 sm:w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
            </svg>
          </IconButton>

          {/* Folder upload button */}
          <IconButton
            onClick={openFolderSelector}
            variant="ghost"
            size="sm"
            title="Attach folder"
            disabled={isLoading}
            className="h-10 w-10"
          >
            <svg className="h-4 w-4 sm:h-5 sm:w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7a2 2 0 012-2h4l2 2h6a2 2 0 012 2v7a2 2 0 01-2 2H5a2 2 0 01-2-2V7z" />
            </svg>
          </IconButton>

          {/* Model selection dropdown (duplicate kept for layout order on sm+) */}
          <div className="hidden sm:block">
            <select
              value={model}
              onChange={(e) => setModel(e.target.value)}
              className="border soft-border rounded-md text-sm px-3 bg-[var(--card)] text-[var(--text)] focus:outline-none h-10"
            >
              <option value="gpt-5">GPT-5</option>
              <option value="gpt-4">GPT-4</option>
              <option value="gpt-3.5">GPT-3.5 Turbo</option>
            </select>
          </div>

          {/* Send button */}
          <Button
            onClick={handleSendMessage}
            disabled={(!message.trim() && attachedFiles.length === 0) || isLoading}
            size="sm"
            className="h-10 w-10 p-0"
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

      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept={ACCEPTED_FILE_TYPES.join(',')}
        onChange={handleFileSelect}
        className="hidden"
      />

      {/* Hidden folder picker */}
      <input
        ref={folderInputRef}
        type="file"
        multiple
        // @ts-expect-error - non-standard attribute for directory selection in Chromium/WebKit
        webkitdirectory=""
        onChange={handleFolderSelect}
        className="hidden"
      />

      <div className="text-xs text-gray-500 dark:text-gray-400">
        <span className="hidden sm:inline">Supported files: Images, PDF, DOCX, TXT, CSV, JSON, XML</span>
        <span className="sm:hidden">Files: Images, PDF, DOCX, TXT, CSV, JSON, XML</span>
      </div>
    </div>
  );
}
