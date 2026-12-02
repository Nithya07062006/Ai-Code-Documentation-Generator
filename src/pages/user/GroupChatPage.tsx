import React, { useEffect, useRef, useState } from 'react';
import { Hash, Plus, Send, Users } from 'lucide-react';
import { io, Socket } from 'socket.io-client';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { API_BASE_URL, chatService, ChatGroup, ChatMessageRecord, getStoredAuthToken, getStoredUser } from '../../services/api';

const SOCKET_URL = API_BASE_URL.replace(/\/api\/?$/, '');

function getInitials(name: string) {
  return name.split(' ').map((word) => word[0]).join('').toUpperCase().slice(0, 2);
}

function formatTime(dateString: string) {
  return new Date(dateString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export const GroupChatPage: React.FC = () => {
  const [groups, setGroups] = useState<ChatGroup[]>([]);
  const [activeGroupId, setActiveGroupId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessageRecord[]>([]);
  const [messageInput, setMessageInput] = useState('');
  const [newGroupName, setNewGroupName] = useState('');
  const [isLoadingGroups, setIsLoadingGroups] = useState(true);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [isCreatingGroup, setIsCreatingGroup] = useState(false);
  const [joiningGroupId, setJoiningGroupId] = useState<string | null>(null);
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState('');
  const socketRef = useRef<Socket | null>(null);
  const activeGroupRef = useRef<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  const token = getStoredAuthToken();
  const currentUser = getStoredUser();
  const myId = currentUser?.id;
  const myName = currentUser?.name || 'Developer';
  const activeGroup = groups.find((group) => group.id === activeGroupId) || null;

  useEffect(() => {
    let isMounted = true;
    setIsLoadingGroups(true);
    chatService.getGroups()
      .then((loadedGroups) => {
        if (!isMounted) return;
        setGroups(loadedGroups);
        setActiveGroupId(loadedGroups.find((group) => group.isMember)?.id || null);
      })
      .catch((loadError) => {
        if (isMounted) setError(loadError instanceof Error ? loadError.message : 'Could not load groups.');
      })
      .finally(() => {
        if (isMounted) setIsLoadingGroups(false);
      });

    return () => { isMounted = false; };
  }, []);

  useEffect(() => {
    if (!token) return;
    const socket = io(SOCKET_URL, {
      auth: { token },
      transports: ['websocket', 'polling'],
    });
    socketRef.current = socket;

    const joinActiveGroup = () => {
      setConnected(true);
      if (activeGroupRef.current) socket.emit('join_group', activeGroupRef.current);
    };
    socket.on('connect', joinActiveGroup);
    socket.on('disconnect', () => setConnected(false));
    socket.on('connect_error', (connectError: Error) => {
      setConnected(false);
      setError(connectError.message || 'Could not connect to group chat.');
    });
    socket.on('receive_message', (message: ChatMessageRecord) => {
      setMessages((currentMessages) => currentMessages.some((item) => item.id === message.id)
        ? currentMessages
        : [...currentMessages, message]);
    });
    if (socket.connected) joinActiveGroup();

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [token]);

  useEffect(() => {
    activeGroupRef.current = activeGroupId;
    setMessages([]);
    if (!activeGroupId) return;

    const socket = socketRef.current;
    if (socket?.connected) socket.emit('join_group', activeGroupId);

    let isMounted = true;
    setIsLoadingMessages(true);
    setError('');
    chatService.getMessages(activeGroupId)
      .then((loadedMessages) => {
        if (isMounted) setMessages(loadedMessages);
      })
      .catch((loadError) => {
        if (isMounted) setError(loadError instanceof Error ? loadError.message : 'Could not load group messages.');
      })
      .finally(() => {
        if (isMounted) setIsLoadingMessages(false);
      });

    return () => { isMounted = false; };
  }, [activeGroupId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSelectGroup = async (group: ChatGroup) => {
    setError('');
    if (group.isMember) {
      setActiveGroupId(group.id);
      return;
    }

    setJoiningGroupId(group.id);
    try {
      const joinedGroup = await chatService.joinGroup(group.id);
      setGroups((current) => current.map((item) => item.id === joinedGroup.id ? joinedGroup : item));
      setActiveGroupId(joinedGroup.id);
    } catch (joinError) {
      setError(joinError instanceof Error ? joinError.message : 'Could not join this group.');
    } finally {
      setJoiningGroupId(null);
    }
  };

  const handleCreateGroup = async (event: React.FormEvent) => {
    event.preventDefault();
    const name = newGroupName.trim();
    if (!name || isCreatingGroup) return;

    setIsCreatingGroup(true);
    setError('');
    try {
      const group = await chatService.createGroup(name);
      setGroups((current) => [...current, group].sort((a, b) => a.name.localeCompare(b.name)));
      setNewGroupName('');
      setActiveGroupId(group.id);
    } catch (createError) {
      setError(createError instanceof Error ? createError.message : 'Could not create the group.');
    } finally {
      setIsCreatingGroup(false);
    }
  };

  const handleSendMessage = async (event: React.FormEvent) => {
    event.preventDefault();
    const text = messageInput.trim();
    if (!text || !activeGroupId || isSending) return;

    setIsSending(true);
    setError('');
    setMessageInput('');
    try {
      const sentMessage = await chatService.sendMessage(activeGroupId, text);
      setMessages((currentMessages) => currentMessages.some((message) => message.id === sentMessage.id)
        ? currentMessages
        : [...currentMessages, sentMessage]);
    } catch (sendError) {
      setMessageInput(text);
      setError(sendError instanceof Error ? sendError.message : 'Could not send message.');
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="h-[calc(100vh-9.5rem)] flex flex-col md:flex-row rounded-2xl bg-white dark:bg-dark-surface border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs">
      <aside className="w-full md:w-72 border-b md:border-b-0 md:border-r border-slate-200 dark:border-slate-800 flex flex-col">
        <div className="p-4 border-b border-slate-200 dark:border-slate-800">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Users className="w-4 h-4 text-brand-blue-500" />
            <span>Developer Groups</span>
          </h2>
          <span className="text-[11px] text-slate-400">Join a workspace or start one</span>
        </div>

        <form onSubmit={handleCreateGroup} className="flex gap-2 p-3 border-b border-slate-200 dark:border-slate-800">
          <input
            aria-label="New group name"
            value={newGroupName}
            onChange={(event) => setNewGroupName(event.target.value)}
            placeholder="Name a new group"
            maxLength={80}
            className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          />
          <Button type="submit" variant="primary" size="sm" disabled={!newGroupName.trim() || isCreatingGroup} aria-label="Create group">
            <Plus className="h-4 w-4" />
          </Button>
        </form>

        <div className="p-2 space-y-1 overflow-y-auto flex-1">
          {isLoadingGroups ? (
            <p className="p-3 text-xs text-slate-400">Loading groups...</p>
          ) : groups.length === 0 ? (
            <p className="p-3 text-xs text-slate-400">No groups yet. Create one to start chatting.</p>
          ) : groups.map((group) => (
            <button
              key={group.id}
              type="button"
              onClick={() => handleSelectGroup(group)}
              disabled={joiningGroupId === group.id}
              className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-left text-xs transition-colors ${
                activeGroupId === group.id
                  ? 'bg-brand-blue-500/10 text-brand-blue-600 dark:text-brand-blue-400 font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60'
              }`}
            >
              <span className="flex min-w-0 items-center gap-2">
                <Hash className="w-3.5 h-3.5 opacity-60 shrink-0" />
                <span className="truncate">{group.name}</span>
              </span>
              <span className="shrink-0 text-[10px] text-slate-400">
                {joiningGroupId === group.id ? 'Joining...' : group.isMember ? `${group.memberCount}` : 'Join'}
              </span>
            </button>
          ))}
        </div>

        <div className="p-3 border-t border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2 text-[11px]">
            <span className={`w-2 h-2 rounded-full ${connected ? 'bg-emerald-500' : 'bg-amber-400'}`} />
            <span className="text-slate-500">{connected ? 'Real-time connected' : 'Connecting to chat...'}</span>
          </div>
        </div>
      </aside>

      <main className="flex-1 flex min-h-0 flex-col justify-between">
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2 min-w-0">
            <Hash className="w-4 h-4 text-brand-blue-500 shrink-0" />
            <span className="truncate font-bold text-sm text-slate-900 dark:text-white">
              {activeGroup?.name || 'Select a group'}
            </span>
            {activeGroup && <Badge variant="emerald" dot>Live</Badge>}
          </div>
          <span className="ml-3 shrink-0 text-xs text-slate-400">Logged in as {myName}</span>
        </div>

        {error && <p role="alert" className="px-4 pt-3 text-xs text-rose-500">{error}</p>}

        <div className="flex-1 p-4 sm:p-6 overflow-y-auto space-y-4">
          {!activeGroup ? (
            <div className="mt-8 text-center text-xs text-slate-400">
              {isLoadingGroups ? 'Loading groups...' : 'Create a group or join one to start chatting.'}
            </div>
          ) : isLoadingMessages ? (
            <div className="mt-8 text-center text-xs text-slate-400">Loading messages...</div>
          ) : messages.length === 0 ? (
            <div className="mt-8 text-center text-xs text-slate-400">No messages yet. Say hello!</div>
          ) : messages.map((message) => {
            const isOwn = message.senderId === myId;
            return (
              <div key={message.id} className={`flex items-start gap-3 ${isOwn ? 'flex-row-reverse' : ''}`}>
                <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-brand-blue-600 to-brand-violet-600 text-white font-bold text-xs flex items-center justify-center shrink-0">
                  {getInitials(message.senderName)}
                </div>
                <div className={`space-y-1 flex-1 ${isOwn ? 'items-end flex flex-col' : ''}`}>
                  <div className={`flex items-baseline gap-2 ${isOwn ? 'flex-row-reverse' : ''}`}>
                    <span className="text-xs font-bold text-slate-900 dark:text-white">{message.senderName}</span>
                    <span className="text-[10px] text-slate-400">{formatTime(message.createdAt)}</span>
                    <span className="text-[10px] px-1.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500">{message.senderRole}</span>
                  </div>
                  <p className={`text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed p-3 rounded-xl border inline-block max-w-xs sm:max-w-md whitespace-pre-wrap break-words ${
                    isOwn
                      ? 'bg-brand-blue-500/10 border-brand-blue-200 dark:border-brand-blue-800 text-brand-blue-900 dark:text-brand-blue-100'
                      : 'bg-slate-50 dark:bg-slate-900/50 border-slate-100 dark:border-slate-800/80'
                  }`}>
                    {message.text}
                  </p>
                </div>
              </div>
            );
          })}
          <div ref={bottomRef} />
        </div>

        <form onSubmit={handleSendMessage} className="p-3 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-dark-surface flex items-center gap-2">
          <input
            type="text"
            placeholder={activeGroup ? `Message #${activeGroup.name}...` : 'Join or create a group to chat'}
            value={messageInput}
            onChange={(event) => setMessageInput(event.target.value)}
            disabled={!activeGroup || isSending}
            maxLength={4000}
            className="flex-1 px-4 py-2 text-xs sm:text-sm rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-blue-500 text-slate-900 dark:text-white placeholder:text-slate-400 disabled:opacity-50"
          />
          <Button type="submit" variant="primary" size="sm" disabled={!activeGroup || !messageInput.trim() || isSending} aria-label="Send message">
            <Send className="w-4 h-4" />
          </Button>
        </form>
      </main>
    </div>
  );
};
