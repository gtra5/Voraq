import { useState, useEffect, useRef, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { MessagesSquare } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Notice from '../../components/ui/Notice';
import ConversationList from '../../components/chat/ConversationList';
import Conversation from '../../components/chat/Conversation';
import { useAuth } from '../../hooks/useAuth';
import { useChatStore } from '../../stores/chatStore';
import { getSocket, socketEvents, emitWithAck } from '../../lib/socket';
import { getMyConversations, getOrCreateConversation, getConversationMessages, sendMessage, markConversationRead } from '../../services/chatService';

const ChatPage = () => {
  const { user } = useAuth();
  const meId = user?.id || user?._id;
  const setActiveConversation = useChatStore((s) => s.setActiveConversation);
  const [searchParams] = useSearchParams();
  const [conversations, setConversations] = useState([]);
  const [loadingList, setLoadingList] = useState(true);
  const [active, setActive] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [typingUsers, setTypingUsers] = useState([]);
  const bottomRef = useRef(null);
  const typingTimer = useRef(null);
  const activeRef = useRef(null);

  useEffect(() => { activeRef.current = active; }, [active]);

  const loadConversations = useCallback(async () => {
    try { const list = await getMyConversations(); setConversations(list || []); return list || []; }
    catch { return []; }
  }, []);

  const openMessages = useCallback(async (conv) => {
    setActive(conv); setActiveConversation(conv); setMobileOpen(false); setLoadingMessages(true);
    try {
      const msgs = await getConversationMessages(conv.id);
      setMessages(msgs || []);
      // Clear this thread's badge locally right away, make sure the server has
      // it recorded as read, THEN refetch — so the list can't come back with a
      // stale unread count.
      setConversations((prev) => prev.map((c) => (c.id === conv.id ? { ...c, unreadCount: 0 } : c)));
      await markConversationRead(conv.id).catch(() => {});
      loadConversations();
    }
    catch { setMessages([]); } finally { setLoadingMessages(false); }
  }, [loadConversations, setActiveConversation]);

  useEffect(() => { return () => { setActiveConversation(null); }; }, [setActiveConversation]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const list = await loadConversations();
      if (cancelled) return;
      setLoadingList(false);
      const convParam = searchParams.get('conversation');
      const userParam = searchParams.get('userId');
      if (convParam) { const found = list.find((c) => c.id === convParam); if (found) return openMessages(found); }
      if (userParam && userParam !== meId) {
        setStarting(true);
        try {
          const conv = await getOrCreateConversation({ userId: userParam });
          if (cancelled) return;
          setConversations((prev) => { const idx = prev.findIndex((c) => c.id === conv.id); if (idx >= 0) { const next = [...prev]; next[idx] = { ...next[idx], ...conv }; return next; } return [conv, ...prev]; });
          openMessages(conv);
        } catch (e) { if (!cancelled) setError(e.response?.data?.message || 'Unable to start conversation'); }
        finally { if (!cancelled) setStarting(false); }
      }
    })();
    return () => { cancelled = true; };
  }, [loadConversations, openMessages, searchParams, meId]);

  useEffect(() => {
    const socket = getSocket();
    if (!socket || !active) return undefined;
    const convId = active.id;
    socket.emit(socketEvents.JOIN_CONVERSATION, convId);
    const onNewMessage = (message) => {
      const msgConv = message.conversation?.toString?.() || message.conversation;
      if (msgConv === convId) { setMessages((prev) => prev.some((m) => m.id === message.id) ? prev : [...prev, message]); markConversationRead(convId).catch(() => {}); }
      else loadConversations();
    };
    const onUserTyping = ({ userId, user: typingUser }) => { setTypingUsers((prev) => { const uid = userId?.toString?.() || userId; return prev.some((t) => (t.userId || t.id) === uid) ? prev : [...prev, { userId, user: typingUser }]; }); };
    const onUserStoppedTyping = ({ userId }) => { const uid = userId?.toString?.() || userId; setTypingUsers((prev) => prev.filter((t) => (t.userId || t.id) !== uid)); };
    socket.on(socketEvents.NEW_MESSAGE, onNewMessage);
    socket.on(socketEvents.USER_TYPING, onUserTyping);
    socket.on(socketEvents.USER_STOPPED_TYPING, onUserStoppedTyping);
    return () => { socket.emit(socketEvents.LEAVE_CONVERSATION, convId); socket.off(socketEvents.NEW_MESSAGE, onNewMessage); socket.off(socketEvents.USER_TYPING, onUserTyping); socket.off(socketEvents.USER_STOPPED_TYPING, onUserStoppedTyping); setTypingUsers([]); };
  }, [active, loadConversations]);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }, [messages.length, active?.id]);

  const handleDraftChange = (value) => {
    const socket = getSocket(); const convId = activeRef.current?.id;
    if (!socket || !convId) return;
    if (value === null || value === '') { if (typingTimer.current) { clearTimeout(typingTimer.current); typingTimer.current = null; } socket.emit(socketEvents.STOP_TYPING, { conversationId: convId }); return; }
    socket.emit(socketEvents.TYPING, { conversationId: convId });
    if (typingTimer.current) clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(() => { socket.emit(socketEvents.STOP_TYPING, { conversationId: convId }); typingTimer.current = null; }, 1500);
  };

  const handleSend = useCallback(async (text) => {
    const convId = activeRef.current?.id;
    if (!text || !convId) return;
    const tempId = `temp-${Date.now()}`;
    const temp = { id: tempId, sender: { _id: meId, firstName: user?.firstName, lastName: user?.lastName, avatar: user?.avatar, role: user?.role }, content: text, createdAt: new Date().toISOString(), sending: true };
    setMessages((prev) => [...prev, temp]);

    const socket = getSocket();
    try {
      // Primary path: send over the socket, no HTTP request involved.
      // Fall back to REST only if the socket is currently disconnected
      // (e.g. mid-reconnect) so a brief network hiccup doesn't block sending.
      const sent = socket?.connected
        ? await emitWithAck(socketEvents.SEND_MESSAGE, { conversationId: convId, content: text })
        : await sendMessage(convId, text);
      setMessages((prev) => [...prev.filter((m) => m.id !== tempId && m.id !== sent.id), sent]);
      loadConversations();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to send message');
      setMessages((prev) => prev.map((m) => m.id === tempId ? { ...m, failed: true } : m));
    }
  }, [meId, user?.firstName, user?.lastName, user?.avatar, user?.role, loadConversations]);

  const handleRetry = useCallback((failedMessage) => {
    setMessages((prev) => prev.filter((m) => m.id !== failedMessage.id));
    handleSend(failedMessage.content);
  }, [handleSend]);

  // On small screens only one pane shows: the list until a thread is open,
  // then the thread (with a back button that returns to the list).
  const showListOnMobile = !active || mobileOpen;

  return (
    <DashboardLayout>
      <h1 className="mb-5 text-[1.5rem] leading-none tracking-[-0.035em] text-ink sm:text-[1.75rem]">Messages</h1>

      {error && (
        <Notice
          className="mb-4"
          action={<button type="button" onClick={() => setError('')} className="-my-0.5 shrink-0 rounded-md px-2 py-0.5 text-[0.8125rem] font-semibold hover:bg-danger/10">Dismiss</button>}
        >
          {error}
        </Notice>
      )}

      <div className="board h-[calc(100dvh-12rem)] min-h-[26rem] md:grid-cols-[20rem_minmax(0,1fr)] lg:h-[calc(100dvh-10.5rem)] lg:min-h-[32rem]">
        <div className={`${showListOnMobile ? 'flex' : 'hidden'} tile min-h-0 flex-col md:flex`}>
          <ConversationList conversations={conversations} activeId={active?.id} meId={meId} loading={loadingList} starting={starting} onSelect={openMessages} />
        </div>
        <div className={`${showListOnMobile ? 'hidden' : 'flex'} tile min-h-0 min-w-0 flex-col overflow-hidden md:flex`}>
          {!active ? (
            <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
              <span className="mb-4 flex size-14 items-center justify-center rounded-xl border-[1.5px] border-dashed border-line-strong text-ink-3">
                <MessagesSquare size={22} strokeWidth={1.8} aria-hidden="true" />
              </span>
              <p className="font-semibold text-ink">{conversations.length ? 'Pick a conversation' : 'No conversations yet'}</p>
              <p className="mt-1.5 max-w-xs text-sm text-ink-2">
                {conversations.length ? 'Your messages with employers and candidates live here.' : 'Conversations start from a job, an application or a profile.'}
              </p>
            </div>
          ) : (
            <Conversation conversation={active} me={user} messages={messages} loading={loadingMessages} typingUsers={typingUsers} onBack={() => setMobileOpen(true)} onSend={handleSend} onRetry={handleRetry} onDraftChange={handleDraftChange} bottomRef={bottomRef} />
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default ChatPage;