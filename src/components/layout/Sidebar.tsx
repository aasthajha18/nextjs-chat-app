'use client';

import React, { useMemo, useRef, useState } from 'react';
import { useChatStore } from '@/store/chatStore';
import Button from '@/components/ui/Button';
import IconButton from '@/components/ui/IconButton';
import { formatDistanceToNow } from 'date-fns';
import { ACCEPTED_FILE_TYPES, createChatFile, validateFile, getFileIcon } from '@/utils/fileUtils';
import type { ChatFile } from '@/types';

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

  const [activeTab, setActiveTab] = useState<'history' | 'upload'>('history');

  // Upload tab local state
  const [folderName, setFolderName] = useState('');
  const [folders, setFolders] = useState<Array<{ id: string; name: string }>>([]);
  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null);
  const [renamingFolderId, setRenamingFolderId] = useState<string | null>(null);
  const [urlInput, setUrlInput] = useState('');
  const [uploadsByFolder, setUploadsByFolder] = useState<Record<string, Array<{ id: string; kind: 'file' | 'url'; data: ChatFile | { url: string; createdAt: Date } }>>>({});
  const fileInputRef = useRef<HTMLInputElement>(null);

  const selectedFolder = useMemo(() => folders.find(f => f.id === selectedFolderId) || null, [folders, selectedFolderId]);

  const createNewFolder = () => {
    const name = folderName.trim();
    if (!name) return;
    const id = crypto.randomUUID();
    const nextFolders = [{ id, name }, ...folders];
    setFolders(nextFolders);
    setSelectedFolderId(id);
    setFolderName('');
  };

  const renameFolder = (id: string, nextName: string) => {
    const name = nextName.trim();
    if (!name) return setRenamingFolderId(null);
    setFolders((prev) => prev.map((f) => (f.id === id ? { ...f, name } : f)));
    setRenamingFolderId(null);
  };

  const deleteFolder = (id: string) => {
    setFolders((prev) => prev.filter((f) => f.id !== id));
    setUploadsByFolder((prev) => {
      const { [id]: _removed, ...rest } = prev;
      return rest;
    });
    if (selectedFolderId === id) setSelectedFolderId(null);
  };

  const openFileSelector = () => {
    fileInputRef.current?.click();
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!selectedFolderId) {
      alert('Please create or select a folder first.');
      e.target.value = '';
      return;
    }
    const files = Array.from(e.target.files || []);
    const additions: Array<{ id: string; kind: 'file'; data: ChatFile }> = [];
    for (const file of files) {
      const validation = validateFile(file);
      if (!validation.isValid) {
        alert(validation.error);
        continue;
      }
      const chatFile = createChatFile(file);
      additions.push({ id: chatFile.id, kind: 'file', data: chatFile });
    }
    if (additions.length > 0) {
      setUploadsByFolder(prev => ({
        ...prev,
        [selectedFolderId]: [...(prev[selectedFolderId] || []), ...additions],
      }));
    }
    e.target.value = '';
  };

  const handleAddUrl = () => {
    if (!selectedFolderId) {
      alert('Please create or select a folder first.');
      return;
    }
    const url = urlInput.trim();
    if (!url) return;
    try {
      // Basic validation
      // eslint-disable-next-line no-new
      new URL(url);
    } catch {
      alert('Please enter a valid URL.');
      return;
    }
    const urlItem = { id: crypto.randomUUID(), kind: 'url' as const, data: { url, createdAt: new Date() } };
    setUploadsByFolder(prev => ({
      ...prev,
      [selectedFolderId]: [...(prev[selectedFolderId] || []), urlItem],
    }));
    setUrlInput('');
  };

  if (!isSidebarOpen) {
    return (
      <div className="fixed left-3 top-3 z-40">
        <IconButton
          onClick={toggleSidebar}
          variant="secondary"
          size="sm"
          className="h-10 w-10 rounded-xl bg-[var(--card)] border border-[var(--border)] text-[var(--text)] shadow"
          title="Open sidebar"
          aria-label="Open sidebar"
        >
          <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </IconButton>
      </div>
    );
  }

  return (
    <div className="fixed left-0 top-0 z-30 h-full w-[85vw] max-w-80 flex-col md:relative md:static md:shadow-none shadow-[0_0_0_9999px_rgba(0,0,0,0.2)] md:shadow-transparent" style={{ background: 'var(--surface)', color: 'var(--text)' }}>
      {/* Header with Tabs */}
      <div className="border-b soft-border" style={{ background: 'var(--surface)' }}>
        <div className="flex items-center justify-between p-3 sm:p-4">
          <div className="flex space-x-2">
            <button
              className={`rounded-md px-3 py-1.5 text-sm font-medium ${activeTab === 'history' ? 'bg-[var(--card)]' : 'hover:bg-[color-mix(in_oklab,transparent,var(--text)_8%)]'}`}
              onClick={() => setActiveTab('history')}
            >
              Chat History
            </button>
            <button
              className={`rounded-md px-3 py-1.5 text-sm font-medium ${activeTab === 'upload' ? 'bg-[var(--card)]' : 'hover:bg-[color-mix(in_oklab,transparent,var(--text)_8%)]'}`}
              onClick={() => setActiveTab('upload')}
            >
              Upload
            </button>
          </div>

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
      </div>

      {/* Content */}
      {activeTab === 'history' ? (
        <>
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
              <div className="p-3 sm:p-4 text-center muted">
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
            <div className="border-t soft-border p-3 sm:p-4">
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
        </>
      ) : (
        // Upload Tab Content
        <div className="flex h-full flex-col overflow-hidden">
          {/* Folder actions */}
          <div className="space-y-3 border-b soft-border p-3 sm:p-4">
            <div className="flex items-center space-x-2">
              <input
                value={folderName}
                onChange={(e) => setFolderName(e.target.value)}
                placeholder="New folder name"
                className="flex-1 rounded-md border soft-border bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)] placeholder-[var(--muted-text)] focus:outline-none"
              />
              <Button size="sm" onClick={createNewFolder}>
                Create
              </Button>
            </div>

            {folders.length > 0 && (
              <div className="flex items-center space-x-2 overflow-x-auto">
                {folders.map((f) => (
                  <div key={f.id} className={`flex items-center space-x-1 rounded-md ${selectedFolderId === f.id ? 'bg-blue-600/20' : ''} px-2`}>
                    {renamingFolderId === f.id ? (
                      <input
                        defaultValue={f.name}
                        onBlur={(e) => renameFolder(f.id, e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') (e.target as HTMLInputElement).blur();
                          if (e.key === 'Escape') setRenamingFolderId(null);
                        }}
                        className="truncate rounded-md bg-[var(--card)] px-2 py-1 text-xs text-[var(--text)] border soft-border"
                        autoFocus
                      />
                    ) : (
                      <button
                        onClick={() => setSelectedFolderId(f.id)}
                        className={`truncate rounded-md px-3 py-1.5 text-xs sm:text-sm ${selectedFolderId === f.id ? 'bg-[var(--primary-600)] text-white' : 'bg-[var(--card)] hover:bg-[color-mix(in_oklab,var(--card),#fff_8%)]'}`}
                        title={f.name}
                      >
                        {f.name}
                      </button>
                    )}
                    <IconButton size="sm" variant="ghost" title="Rename" onClick={() => setRenamingFolderId(f.id)}>
                      <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5h2m-1 14v-4m0 0l-2-2m2 2l2-2M7 9l4-4a2.828 2.828 0 014 4l-4 4H7V9z" /></svg>
                    </IconButton>
                    <IconButton size="sm" variant="ghost" title="Delete" onClick={() => deleteFolder(f.id)}>
                      <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                    </IconButton>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Upload controls */}
          <div className="space-y-3 p-3 sm:p-4">
            <div className="flex items-center space-x-2">
              <Button size="sm" variant="secondary" onClick={openFileSelector}>
                <svg className="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                </svg>
                Upload Files
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept={ACCEPTED_FILE_TYPES.join(',')}
                onChange={handleFileSelect}
                className="hidden"
              />
            </div>

            <div className="flex items-center space-x-2">
              <input
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="Paste a URL to save"
                className="flex-1 rounded-md border soft-border bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)] placeholder-[var(--muted-text)] focus:outline-none"
              />
              <Button size="sm" onClick={handleAddUrl}>Add URL</Button>
            </div>

            {!selectedFolder && (
              <div className="text-xs muted">Create and select a folder to start uploading files or adding URLs.</div>
            )}
          </div>

          {/* Uploads list */}
          <div className="flex-1 overflow-y-auto p-3 sm:p-4">
            {selectedFolder ? (
              (uploadsByFolder[selectedFolder.id]?.length || 0) === 0 ? (
                <div className="text-sm muted">No items yet in &quot;{selectedFolder.name}&quot;.</div>
              ) : (
                <div className="space-y-2">
                  {uploadsByFolder[selectedFolder.id]!.map((item) => (
                    <UploadRow
                      key={item.id}
                      item={item}
                      onRename={(next) => {
                        setUploadsByFolder((prev) => ({
                          ...prev,
                          [selectedFolder.id]: prev[selectedFolder.id].map((it) =>
                            it.id === item.id
                              ? it.kind === 'file'
                                ? { ...it, data: { ...(it.data as ChatFile), name: next } }
                                : { ...it, data: { ...(it.data as { url: string; createdAt: Date }), url: next } }
                              : it
                          ),
                        }));
                      }}
                      onDelete={() => {
                        setUploadsByFolder((prev) => ({
                          ...prev,
                          [selectedFolder.id]: prev[selectedFolder.id].filter((it) => it.id !== item.id),
                        }));
                      }}
                    />
                  ))}
                </div>
              )
            ) : null}
          </div>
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
      className={`group flex items-center justify-between rounded-2xl p-2 sm:p-3 transition-colors border ${
        isActive
          ? 'bg-[var(--primary-600)] text-white border-transparent'
          : 'bg-[var(--card)] text-[var(--text)] border-[var(--border)] hover:bg-[color-mix(in_oklab,var(--card),#000_6%)]'
      }`}
    >
      <button
        onClick={onSelect}
        className="flex-1 truncate text-left"
        title={conversation.title}
      >
        <div className={`text-sm sm:text-base font-medium ${isActive ? 'text-white' : 'text-[var(--text)]'}`}>{conversation.title}</div>
        <div className={`text-xs ${isActive ? 'text-white/80' : 'text-[var(--muted-text)]'}`}>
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

interface UploadItem {
  id: string;
  kind: 'file' | 'url';
  data: ChatFile | { url: string; createdAt: Date };
}

function UploadRow({ item, onRename, onDelete }: { item: UploadItem; onRename: (next: string) => void; onDelete: () => void }) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(
    item.kind === 'file' ? (item.data as ChatFile).name : (item.data as { url: string }).url
  );
  return (
    <div className="flex items-center justify-between rounded-lg border border-gray-700 bg-gray-800 px-3 py-2">
      <div className="flex items-center space-x-2 truncate">
        {item.kind === 'file' ? (
          <>
            <span>{getFileIcon((item.data as ChatFile).type)}</span>
            {editing ? (
              <input
                value={value}
                onChange={(e) => setValue(e.target.value)}
                onBlur={() => {
                  setEditing(false);
                  if (value.trim()) onRename(value.trim());
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') (e.target as HTMLInputElement).blur();
                  if (e.key === 'Escape') setEditing(false);
                }}
                className="truncate rounded-md bg-gray-900 px-2 py-1 text-xs text-white border border-gray-700"
              />
            ) : (
              <span className="truncate text-sm">{(item.data as ChatFile).name}</span>
            )}
            <span className="text-xs text-gray-400">{(item.data as ChatFile).type}</span>
          </>
        ) : (
          <>
            <span>🔗</span>
            {editing ? (
              <input
                value={value}
                onChange={(e) => setValue(e.target.value)}
                onBlur={() => {
                  setEditing(false);
                  if (value.trim()) onRename(value.trim());
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') (e.target as HTMLInputElement).blur();
                  if (e.key === 'Escape') setEditing(false);
                }}
                className="truncate rounded-md bg-gray-900 px-2 py-1 text-xs text-white border border-gray-700"
              />
            ) : (
              <a href={(item.data as { url: string }).url} target="_blank" rel="noreferrer" className="truncate text-sm text-blue-400 hover:underline">
                {(item.data as { url: string }).url}
              </a>
            )}
          </>
        )}
      </div>
      <div className="flex items-center space-x-1">
        <IconButton size="sm" variant="ghost" title="Rename" onClick={() => setEditing(true)}>
          <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5h2m-1 14v-4m0 0l-2-2m2 2l2-2M7 9l4-4a2.828 2.828 0 014 4l-4 4H7V9z" />
          </svg>
        </IconButton>
        <IconButton size="sm" variant="ghost" title="Delete" onClick={onDelete}>
          <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </IconButton>
      </div>
    </div>
  );
}
