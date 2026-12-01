import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { messagesApi } from '../../api/messages';
import { Conversation, ChatMessage, MessagingContact } from '../../types/message';
import {
  Send,
  MessageSquare,
  CheckCheck,
  Plus,
  Search,
  X,
  Shield,
  Car,
  Home,
  ExternalLink
} from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';

const DHAKA_HATIRJHEEL_BG =
  'https://images.unsplash.com/photo-1495435229349-e86db7bfa013?w=900&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D';

const QUICK_REPLIES = [
  { label: 'At the gate', text: 'Hi, I am at the parking gate now.' },
  { label: 'Gate PIN?', text: 'Could you share the gate access PIN or entry instructions?' },
  { label: 'Running 10m late', text: 'Quick heads-up—I will arrive in about 10 minutes.' }
];

function getRoleBadgeStyle(role?: string) {
  switch ((role || '').toUpperCase()) {
    case 'ADMIN':
      return {
        label: 'Admin',
        className: 'bg-purple-100 text-purple-700 border-purple-200',
        Icon: Shield
      };
    case 'HOST':
      return {
        label: 'Host',
        className: 'bg-emerald-100 text-emerald-700 border-emerald-200',
        Icon: Home
      };
    case 'DRIVER':
      return {
        label: 'Driver',
        className: 'bg-blue-100 text-blue-700 border-blue-200',
        Icon: Car
      };
    default:
      return {
        label: 'User',
        className: 'bg-slate-100 text-slate-700 border-slate-200',
        Icon: MessageSquare
      };
  }
}

export const MessagesPage: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConvId, setActiveConvId] = useState<string>('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputContent, setInputContent] = useState('');
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);

  // Inbox Sidebar Search & Role Filter State
  const [inboxSearch, setInboxSearch] = useState('');
  const [inboxRoleFilter, setInboxRoleFilter] = useState<'ALL' | 'HOST' | 'ADMIN' | 'DRIVER'>('ALL');

  // New Chat Modal State
  const [showNewChat, setShowNewChat] = useState(false);
  const [contacts, setContacts] = useState<MessagingContact[]>([]);
  const [loadingContacts, setLoadingContacts] = useState(false);
  const [contactSearch, setContactSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<'ALL' | 'ADMIN' | 'HOST' | 'DRIVER'>('ALL');
  const [startingChatWith, setStartingChatWith] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const dashboardType: 'driver' | 'host' | 'admin' =
    user?.role === 'ADMIN' ? 'admin' : user?.role === 'HOST' ? 'host' : 'driver';

  const getOtherParticipant = useCallback(
    (conv: Conversation) => {
      const otherId =
        conv.participants?.find((p) => p !== user?.userId) ||
        (conv.participant1 === user?.userId ? conv.participant2 : conv.participant1) ||
        '';
      const name = conv.participantNames?.[otherId] || 'ParkKaro User';
      const role = conv.participantRoles?.[otherId] || 'USER';
      return { otherId, name, role };
    },
    [user?.userId]
  );

  const loadConversations = useCallback(async (selectIfEmpty = true) => {
    try {
      const list = await messagesApi.getConversations();
      setConversations(list);
      if (selectIfEmpty && list.length > 0) {
        setActiveConvId((prev) => prev || list[0].conversationId);
      }
    } catch (err) {
      console.error('Failed to load conversations:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial load + handle deep link ?to=<userId>&listingId=<id>&bookingId=<id>
  useEffect(() => {
    const targetUserId = searchParams.get('to');
    const listingId = searchParams.get('listingId') || undefined;
    const bookingId = searchParams.get('bookingId') || undefined;

    if (targetUserId && user?.userId && targetUserId !== user.userId) {
      messagesApi
        .getOrCreateConversation(targetUserId, listingId, bookingId)
        .then((conv) => {
          setActiveConvId(conv.conversationId);
          setConversations((prev) => {
            const exists = prev.some((c) => c.conversationId === conv.conversationId);
            return exists ? prev : [conv, ...prev];
          });
          setSearchParams({}, { replace: true });
        })
        .catch((err: any) => {
          showToast(err?.message || 'Cannot start conversation with this user', 'error');
        })
        .finally(() => {
          loadConversations(false);
        });
    } else {
      loadConversations(true);
    }
  }, [user?.userId]);

  // Load messages whenever activeConvId changes
  useEffect(() => {
    if (!activeConvId) {
      setMessages([]);
      return;
    }
    messagesApi
      .getMessages(activeConvId)
      .then((msgs) => setMessages(msgs))
      .catch((err) => console.error('Failed to load messages:', err));
  }, [activeConvId]);

  // Poll every 5 seconds for incoming messages & updated thread previews
  useEffect(() => {
    const timer = setInterval(() => {
      loadConversations(false);
      if (activeConvId) {
        messagesApi
          .getMessages(activeConvId)
          .then((msgs) => setMessages(msgs))
          .catch(() => {});
      }
    }, 5000);
    return () => clearInterval(timer);
  }, [activeConvId, loadConversations]);

  // Auto-scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, activeConvId]);

  const openNewChatModal = async () => {
    setShowNewChat(true);
    setContactSearch('');
    setRoleFilter('ALL');
    setLoadingContacts(true);
    try {
      const list = await messagesApi.getContacts();
      setContacts(list);
    } catch (err: any) {
      showToast(err?.message || 'Could not load messaging contacts', 'error');
    } finally {
      setLoadingContacts(false);
    }
  };

  const handleStartConversation = async (contact: MessagingContact) => {
    setStartingChatWith(contact.userId);
    try {
      const conv = await messagesApi.getOrCreateConversation(contact.userId);
      setConversations((prev) => {
        const filtered = prev.filter((c) => c.conversationId !== conv.conversationId);
        return [conv, ...filtered];
      });
      setActiveConvId(conv.conversationId);
      setShowNewChat(false);
    } catch (err: any) {
      showToast(err?.message || 'Unable to start conversation', 'error');
    } finally {
      setStartingChatWith(null);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputContent.trim() || !activeConvId || sending) return;

    setSending(true);
    try {
      const sent = await messagesApi.sendMessage(activeConvId, inputContent.trim());
      setMessages((prev) => [...prev, sent]);
      setConversations((prev) =>
        prev
          .map((c) =>
            c.conversationId === activeConvId
              ? {
                  ...c,
                  lastMessagePreview: sent.content.slice(0, 80),
                  lastMessageAt: sent.createdAt
                }
              : c
          )
          .sort((a, b) => (b.lastMessageAt || '').localeCompare(a.lastMessageAt || ''))
      );
      setInputContent('');
    } catch (err: any) {
      showToast(err?.message || 'Failed to send message', 'error');
    } finally {
      setSending(false);
    }
  };

  const activeConv = conversations.find((c) => c.conversationId === activeConvId);
  const activeOther = activeConv ? getOtherParticipant(activeConv) : null;

  const filteredConversations = conversations.filter((c) => {
    const { name, role } = getOtherParticipant(c);
    if (inboxRoleFilter !== 'ALL' && role.toUpperCase() !== inboxRoleFilter) {
      return false;
    }
    if (!inboxSearch.trim()) return true;
    const q = inboxSearch.toLowerCase();
    return (
      name.toLowerCase().includes(q) ||
      (c.listingTitle || '').toLowerCase().includes(q) ||
      (c.lastMessagePreview || '').toLowerCase().includes(q)
    );
  });

  const filteredContacts = contacts.filter((c) => {
    if (roleFilter !== 'ALL' && c.role !== roleFilter) return false;
    if (!contactSearch.trim()) return true;
    const q = contactSearch.toLowerCase();
    return (
      c.name.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q) ||
      c.role.toLowerCase().includes(q)
    );
  });

  const pageTitle =
    dashboardType === 'admin'
      ? 'Admin Support & Direct Messaging'
      : dashboardType === 'host'
      ? 'Host Messages (Drivers & Admin)'
      : 'Driver Messages (Hosts & Admin)';

  const pageSubtitle =
    dashboardType === 'admin'
      ? 'Communicate directly with any registered Driver or Parking Host across Dhaka.'
      : dashboardType === 'host'
      ? 'Chat with arriving drivers regarding gate PINs, extensions, or contact Admin support.'
      : 'Chat directly with parking hosts for gate directions or contact ParkKaro Admin support.';

  return (
    <DashboardLayout
      type={dashboardType}
      title={pageTitle}
      subtitle={pageSubtitle}
      action={
        <button
          type="button"
          onClick={openNewChatModal}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-md shadow-blue-500/20 transition cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>New Message</span>
        </button>
      }
    >
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden h-[630px] flex flex-col md:flex-row">
        {/* Left Inbox Panel */}
        <div className="w-full md:w-88 border-r border-slate-200/80 flex flex-col shrink-0 bg-white">
          <div className="p-4 border-b border-slate-100 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-[11px] font-extrabold text-slate-400 uppercase tracking-widest">
                Inbox ({conversations.length})
              </h3>
              <button
                type="button"
                onClick={openNewChatModal}
                className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Start</span>
              </button>
            </div>

            {/* Search Input */}
            <div className="flex items-center bg-slate-50 border border-slate-200/90 focus-within:border-blue-500 focus-within:bg-white rounded-xl px-3 py-2 transition">
              <Search className="w-3.5 h-3.5 text-slate-400 mr-2 shrink-0" />
              <input
                type="text"
                value={inboxSearch}
                onChange={(e) => setInboxSearch(e.target.value)}
                placeholder="Search hosts or admin..."
                className="w-full text-xs text-slate-900 placeholder:text-slate-400 bg-transparent focus:outline-none"
              />
            </div>

            {/* Segmented Filter Pills */}
            <div className="flex items-center gap-1.5">
              {(['ALL', 'HOST', 'ADMIN'] as const).map((tab) => {
                const activeTab = inboxRoleFilter === tab;
                const label = tab === 'ALL' ? 'All' : tab === 'HOST' ? 'Hosts' : 'Admin';
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setInboxRoleFilter(tab)}
                    className={`px-3 py-1 rounded-full text-[11px] font-bold transition cursor-pointer ${
                      activeTab
                        ? 'bg-slate-900 text-white shadow-2xs'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Conversation Cards */}
          <div className="overflow-y-auto flex-1 p-2.5 space-y-1.5">
            {loading ? (
              <div className="p-6 text-center text-xs text-slate-400">Loading conversations...</div>
            ) : filteredConversations.length === 0 ? (
              <div className="p-6 text-center space-y-3">
                <MessageSquare className="w-8 h-8 text-slate-300 mx-auto" />
                <p className="text-xs text-slate-500">
                  {conversations.length === 0
                    ? 'No conversations yet.'
                    : 'No matching threads found.'}
                </p>
                {conversations.length === 0 && (
                  <button
                    type="button"
                    onClick={openNewChatModal}
                    className="px-3.5 py-2 bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-xl text-xs font-bold transition cursor-pointer"
                  >
                    Start a Conversation
                  </button>
                )}
              </div>
            ) : (
              filteredConversations.map((c) => {
                const isSelected = c.conversationId === activeConvId;
                const { name, role } = getOtherParticipant(c);
                const badge = getRoleBadgeStyle(role);
                const initials = name
                  .split(' ')
                  .map((w) => w[0])
                  .join('')
                  .slice(0, 2)
                  .toUpperCase();

                return (
                  <div
                    key={c.conversationId}
                    onClick={() => setActiveConvId(c.conversationId)}
                    className={`p-3 rounded-2xl cursor-pointer transition flex items-start gap-3 ${
                      isSelected
                        ? 'bg-blue-50/90 border border-blue-200/80 shadow-2xs'
                        : 'hover:bg-slate-50 border border-transparent'
                    }`}
                  >
                    <div className="relative shrink-0">
                      <div
                        className={`w-10 h-10 rounded-xl font-black text-xs flex items-center justify-center ${
                          isSelected ? 'bg-blue-600 text-white' : 'bg-slate-900 text-white'
                        }`}
                      >
                        {initials}
                      </div>
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white absolute -bottom-0.5 -right-0.5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-extrabold text-slate-900 truncate">{name}</p>
                        <span className="text-[10px] font-medium text-slate-400 shrink-0">
                          {c.lastMessageAt
                            ? new Date(c.lastMessageAt).toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit'
                              })
                            : ''}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span
                          className={`inline-flex items-center px-1.5 py-0.5 rounded-md text-[9px] font-bold border ${badge.className}`}
                        >
                          {badge.label}
                        </span>
                        <p className="text-[11px] font-semibold text-blue-600 truncate">
                          {c.listingTitle || 'Direct Chat'}
                        </p>
                      </div>
                      <p className="text-xs text-slate-500 truncate mt-1">
                        {c.lastMessagePreview || 'No messages yet — say hello!'}
                      </p>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Active Chat Pane */}
        <div className="flex-1 flex flex-col h-full min-w-0">
          {activeConv && activeOther ? (
            <>
              {/* Chat Header */}
              <div className="px-5 py-3.5 bg-white/95 backdrop-blur-md border-b border-slate-200/80 flex items-center justify-between gap-3 z-10">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-blue-600 text-white font-black text-xs flex items-center justify-center shrink-0">
                    {activeOther.name
                      .split(' ')
                      .map((w) => w[0])
                      .join('')
                      .slice(0, 2)
                      .toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-extrabold text-slate-900 truncate">
                        {activeOther.name}
                      </h4>
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                          getRoleBadgeStyle(activeOther.role).className
                        }`}
                      >
                        {getRoleBadgeStyle(activeOther.role).label}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 truncate">
                      {activeConv.listingTitle || 'Direct Parking Chat'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {activeConv.listingId && (
                    <Link
                      to={`/parking/${activeConv.listingId}`}
                      className="hidden sm:inline-flex items-center gap-1 px-3 py-1 rounded-full bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-blue-600 text-[11px] font-bold transition"
                    >
                      <span>View Spot</span>
                      <ExternalLink className="w-3 h-3" />
                    </Link>
                  )}
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2.5 py-1 rounded-full">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    <span>Live Thread</span>
                  </span>
                </div>
              </div>

              {/* Message Canvas with Dhaka Hatirjheel Background Contained Strictly Inside */}
              <div className="relative flex-1 overflow-hidden bg-slate-100">
                {/* Dhaka Background Image */}
                <img
                  src={DHAKA_HATIRJHEEL_BG}
                  alt="Dhaka cityscape and Hatirjheel"
                  className="absolute inset-0 w-full h-full object-cover object-center opacity-25 pointer-events-none select-none"
                />
                {/* Soft Frosted Veil for High Bubble Contrast */}
                <div className="absolute inset-0 bg-slate-50/75 backdrop-blur-[1px] pointer-events-none" />

                {/* Scrollable Messages */}
                <div className="relative z-10 h-full overflow-y-auto p-5 space-y-3">
                  {messages.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center text-xs text-slate-500">
                      <div className="w-11 h-11 rounded-2xl bg-white/90 border border-slate-200/80 shadow-xs flex items-center justify-center mb-2.5">
                        <MessageSquare className="w-5 h-5 text-blue-600" />
                      </div>
                      <p className="font-bold text-slate-700">
                        No messages yet with {activeOther.name}
                      </p>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Send a quick note or type a message below.
                      </p>
                    </div>
                  ) : (
                    messages.map((m) => {
                      const isMe = m.senderId === user?.userId;

                      return (
                        <div
                          key={m.messageId}
                          className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                        >
                          <div
                            className={`max-w-xs sm:max-w-md px-4 py-2.5 rounded-2xl text-xs leading-relaxed ${
                              isMe
                                ? 'bg-gradient-to-br from-blue-600 to-indigo-600 text-white rounded-br-xs shadow-sm shadow-blue-600/20'
                                : 'bg-white/95 text-slate-900 border border-slate-200/80 rounded-bl-xs shadow-xs'
                            }`}
                          >
                            {m.content}
                          </div>
                          <span className="text-[10px] font-medium text-slate-500 mt-1 flex items-center gap-1 px-0.5">
                            {new Date(m.createdAt).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                            {isMe && <CheckCheck className="w-3 h-3 text-blue-600 inline" />}
                          </span>
                        </div>
                      );
                    })
                  )}
                  <div ref={messagesEndRef} />
                </div>
              </div>

              {/* Quick-Reply Chips & Floating Composer Bar */}
              <div className="p-3 bg-white border-t border-slate-200/80 space-y-2 z-10">
                <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
                  {QUICK_REPLIES.map((chip) => (
                    <button
                      key={chip.label}
                      type="button"
                      onClick={() => setInputContent(chip.text)}
                      className="px-2.5 py-1 rounded-full bg-slate-100 hover:bg-blue-50 text-slate-600 hover:text-blue-600 border border-slate-200/70 text-[11px] font-semibold transition shrink-0 cursor-pointer"
                    >
                      {chip.label}
                    </button>
                  ))}
                </div>

                <form onSubmit={handleSendMessage} className="flex gap-2">
                  <input
                    type="text"
                    placeholder={`Type a message to ${activeOther.name}...`}
                    value={inputContent}
                    onChange={(e) => setInputContent(e.target.value)}
                    className="flex-1 px-4 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 transition"
                  />
                  <button
                    type="submit"
                    disabled={sending || !inputContent.trim()}
                    className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white rounded-xl text-xs font-bold transition shadow-sm shadow-blue-500/20 flex items-center gap-1.5 cursor-pointer shrink-0"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{sending ? 'Sending...' : 'Send'}</span>
                  </button>
                </form>
              </div>
            </>
          ) : (
            <div className="relative flex-1 flex flex-col items-center justify-center text-center p-6 text-xs text-slate-500 space-y-3 bg-slate-100 overflow-hidden">
              <img
                src={DHAKA_HATIRJHEEL_BG}
                alt="Dhaka cityscape"
                className="absolute inset-0 w-full h-full object-cover object-center opacity-20 pointer-events-none select-none"
              />
              <div className="absolute inset-0 bg-slate-50/80 pointer-events-none" />
              <div className="relative z-10 flex flex-col items-center space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex items-center justify-center">
                  <MessageSquare className="w-6 h-6 text-blue-600" />
                </div>
                <p className="font-semibold text-slate-700">
                  Select a conversation on the left or start a new chat.
                </p>
                <button
                  type="button"
                  onClick={openNewChatModal}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition shadow-sm cursor-pointer"
                >
                  + New Message
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* New Message Recipient Modal */}
      {showNewChat && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl w-full max-w-md overflow-hidden flex flex-col max-h-[80vh]">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-black text-slate-900">Start New Conversation</h3>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  {dashboardType === 'admin'
                    ? 'Select any Driver, Host, or Admin'
                    : dashboardType === 'host'
                    ? 'Select a Driver or Admin Support'
                    : 'Select a Parking Host or Admin Support'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowNewChat(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 border-b border-slate-100 space-y-2.5">
              <div className="flex items-center bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
                <Search className="w-4 h-4 text-slate-400 mr-2 shrink-0" />
                <input
                  type="text"
                  value={contactSearch}
                  onChange={(e) => setContactSearch(e.target.value)}
                  placeholder="Search by name or email..."
                  className="w-full text-xs bg-transparent focus:outline-none text-slate-900"
                />
              </div>

              <div className="flex gap-1.5 flex-wrap">
                {(['ALL', 'ADMIN', 'HOST', 'DRIVER'] as const)
                  .filter((r) => {
                    if (r === 'ALL' || r === 'ADMIN') return true;
                    if (dashboardType === 'admin') return true;
                    if (dashboardType === 'driver') return r === 'HOST';
                    if (dashboardType === 'host') return r === 'DRIVER';
                    return false;
                  })
                  .map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setRoleFilter(r)}
                      className={`px-3 py-1 rounded-full text-[11px] font-bold transition cursor-pointer ${
                        roleFilter === r
                          ? 'bg-blue-600 text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {r === 'ALL'
                        ? 'All Contacts'
                        : r === 'ADMIN'
                        ? 'Admin / Support'
                        : `${r[0]}${r.slice(1).toLowerCase()}s`}
                    </button>
                  ))}
              </div>
            </div>

            <div className="overflow-y-auto flex-1 divide-y divide-slate-100">
              {loadingContacts ? (
                <div className="p-8 text-center text-xs text-slate-400">Loading contacts...</div>
              ) : filteredContacts.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-400">
                  No matching contacts found.
                </div>
              ) : (
                filteredContacts.map((contact) => {
                  const badge = getRoleBadgeStyle(contact.role);
                  const isStarting = startingChatWith === contact.userId;

                  return (
                    <button
                      key={contact.userId}
                      type="button"
                      disabled={Boolean(startingChatWith)}
                      onClick={() => handleStartConversation(contact)}
                      className="w-full p-4 text-left hover:bg-slate-50 transition flex items-center justify-between gap-3 cursor-pointer"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-slate-900 truncate">
                            {contact.name}
                          </span>
                          <span
                            className={`inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-bold border ${badge.className}`}
                          >
                            {badge.label}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 truncate mt-0.5">{contact.email}</p>
                      </div>
                      <span className="text-[11px] font-bold text-blue-600 shrink-0">
                        {isStarting
                          ? 'Opening...'
                          : contact.existingConversationId
                          ? 'Open Chat'
                          : 'Message'}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};