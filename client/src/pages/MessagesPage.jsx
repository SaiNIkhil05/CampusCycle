import { useEffect, useState, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ImagePlus, Search, Send, ArrowLeft } from 'lucide-react';
import api from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { useToast } from '../context/ToastContext';
import { formatPrice, timeAgo } from '../lib/constants';
import Avatar from '../components/ui/Avatar';
import VerificationBadge from '../components/ui/VerificationBadge';

export default function MessagesPage() {
  const { user } = useAuth();
  const { socket, onlineUsers, connected } = useSocket();
  const toast = useToast();
  const [searchParams] = useSearchParams();

  const [conversations, setConversations] = useState([]);
  const [activeId, setActiveId] = useState(searchParams.get('conversation') || null);
  const [messages, setMessages] = useState([]);
  const [search, setSearch] = useState('');
  const [text, setText] = useState('');
  const [typingUser, setTypingUser] = useState(false);
  const [sending, setSending] = useState(false);

  const endRef = useRef(null);
  const fileRef = useRef(null);
  const typingTimeout = useRef(null);

  useEffect(() => {
    api.get('/messages/conversations').then(({ data }) => {
      const list = data.conversations || [];
      setConversations(list);
      if (!activeId && list.length > 0 && window.innerWidth >= 768) {
        setActiveId(list[0]._id);
      }
    });
  }, []);

  useEffect(() => {
    if (!activeId) return;
    api.get(`/messages/${activeId}`).then(({ data }) => {
      setMessages(data.messages || []);
    });

    if (socket) {
      socket.emit('conversation:join', activeId);
      const onNewMessage = (msg) => {
        if (msg.conversation === activeId) {
          setMessages((prev) => (prev.some((m) => m._id === msg._id) ? prev : [...prev, msg]));
        }
        setConversations((prev) =>
          prev.map((c) =>
            c._id === msg.conversation
              ? { ...c, lastMessage: msg.text || 'Sent an image', lastMessageAt: msg.createdAt }
              : c
          )
        );
      };
      const onTypingStart = ({ conversationId }) => {
        if (conversationId === activeId) setTypingUser(true);
      };
      const onTypingStop = ({ conversationId }) => {
        if (conversationId === activeId) setTypingUser(false);
      };

      socket.on('message:new', onNewMessage);
      socket.on('typing:start', onTypingStart);
      socket.on('typing:stop', onTypingStop);

      return () => {
        socket.emit('conversation:leave', activeId);
        socket.off('message:new', onNewMessage);
        socket.off('typing:start', onTypingStart);
        socket.off('typing:stop', onTypingStop);
      };
    }
  }, [activeId, socket]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typingUser]);

  const activeConvo = conversations.find((c) => c._id === activeId);
  const partner = activeConvo?.participants?.find((p) => p._id !== user?._id);

  const sendMessage = async (e, file = null) => {
    if (e) e.preventDefault();
    if (!activeId || (!text.trim() && !file)) return;
    setSending(true);
    try {
      const fd = new FormData();
      if (text.trim()) fd.append('text', text.trim());
      if (file) fd.append('image', file);

      const { data } = await api.post(`/messages/${activeId}`, fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setMessages((prev) => (prev.some((m) => m._id === data.message._id) ? prev : [...prev, data.message]));
      setConversations((prev) =>
        prev.map((c) =>
          c._id === activeId
            ? { ...c, lastMessage: data.message.text || 'Sent an image', lastMessageAt: data.message.createdAt }
            : c
        )
      );
      setText('');
      socket?.emit('typing:stop', { conversationId: activeId });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send message.');
    } finally {
      setSending(false);
    }
  };

  const handleTyping = (val) => {
    setText(val);
    if (!socket || !activeId) return;
    socket.emit('typing:start', { conversationId: activeId });
    clearTimeout(typingTimeout.current);
    typingTimeout.current = setTimeout(() => {
      socket.emit('typing:stop', { conversationId: activeId });
    }, 1200);
  };

  const filtered = conversations.filter((c) => {
    const other = c.participants?.find((p) => p._id !== user?._id);
    const hay = `${other?.fullName || ''} ${c.listing?.title || ''}`.toLowerCase();
    return hay.includes(search.toLowerCase());
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="cc-card rounded-3xl overflow-hidden grid grid-cols-1 md:grid-cols-12 h-[calc(100vh-8rem)] min-h-[540px]">
        {/* Sidebar */}
        <div className={`md:col-span-4 border-r border-[#E6ECE7] flex flex-col ${activeId ? 'hidden md:flex' : 'flex'}`}>
          <div className="p-4 border-b border-[#E6ECE7] space-y-3">
            <div className="flex items-center justify-between">
              <h1 className="font-display font-bold text-lg text-[#17221D]">Messages</h1>
              <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${connected ? 'bg-[#C8EF87]/55 text-[#145C45]' : 'bg-[#F3F6F3] text-[#78847D]'}`}>
                {connected ? 'Live' : 'Reconnecting'}
              </span>
            </div>
            <div className="relative">
              <Search className="w-4 h-4 text-[#78847D] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search conversations..."
                className="w-full rounded-xl bg-[#F8FAF7] pl-9 pr-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#145C45]/10"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-[#F1F5F2]">
            {filtered.length === 0 ? (
              <p className="text-sm text-[#78847D] text-center py-12 px-4">
                No conversations yet. Message a student from any listing to start chatting!
              </p>
            ) : (
              filtered.map((c) => {
                const other = c.participants?.find((p) => p._id !== user?._id);
                const isOnline = onlineUsers.includes(other?._id);
                return (
                  <button
                    key={c._id}
                    onClick={() => setActiveId(c._id)}
                    className={`relative w-full text-left p-4 flex items-start gap-3 hover:bg-[#F8FAF7] transition-colors ${
                      activeId === c._id ? 'bg-[#E8F6F0]/65' : ''
                    }`}
                  >
                    {activeId === c._id && (
                      <span className="absolute left-0 top-3 bottom-3 w-1 rounded-r-full bg-[#145C45]" />
                    )}
                    <Avatar user={other} size="md" online={isOnline} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-semibold text-sm text-[#17221D] truncate">{other?.fullName}</p>
                        <span className="text-[10px] text-[#78847D] shrink-0">{timeAgo(c.lastMessageAt)}</span>
                      </div>
                      {c.listing && (
                        <p className="text-[11px] font-medium text-[#20A477] truncate">{c.listing.title}</p>
                      )}
                      <p className="text-xs text-[#78847D] truncate mt-0.5">{c.lastMessage || 'Start the conversation'}</p>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Chat Area */}
        <div className={`md:col-span-8 flex flex-col bg-[#F8FAF7]/40 ${!activeId ? 'hidden md:flex' : 'flex'}`}>
          {!activeConvo ? (
            <div className="flex-1 flex items-center justify-center text-sm text-[#78847D]">
              Select a conversation to begin messaging
            </div>
          ) : (
            <>
              {/* Header */}
              <div className="bg-white border-b border-[#E6ECE7] px-4 py-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <button onClick={() => setActiveId(null)} className="md:hidden p-1.5 rounded-lg hover:bg-[#F3F6F3]">
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <Avatar user={partner} size="sm" online={onlineUsers.includes(partner?._id)} />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1">
                      <p className="font-display font-bold text-sm text-[#17221D] truncate">{partner?.fullName}</p>
                      <VerificationBadge status={partner?.verificationStatus} />
                    </div>
                    <p className="text-[11px] text-[#78847D]">
                      {onlineUsers.includes(partner?._id) ? 'Online now' : partner?.department}
                    </p>
                  </div>
                </div>

                {activeConvo.listing && (
                  <Link
                    to={`/marketplace/${activeConvo.listing._id}`}
                    className="hidden sm:flex items-center gap-2.5 rounded-xl bg-[#F8FAF7] border border-[#E6ECE7] px-3 py-1.5 hover:border-[#145C45] transition-colors"
                  >
                    {activeConvo.listing.images?.[0] && (
                      <img src={activeConvo.listing.images[0]} alt="" className="w-8 h-8 rounded-lg object-cover" />
                    )}
                    <div className="text-right">
                      <p className="text-xs font-semibold text-[#17221D] max-w-[140px] truncate">{activeConvo.listing.title}</p>
                      <p className="text-[11px] font-bold text-[#145C45]">{formatPrice(activeConvo.listing)}</p>
                    </div>
                  </Link>
                )}
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-5 space-y-3">
                {messages.map((m) => {
                  const mine = m.sender?._id === user?._id || m.sender === user?._id;
                  return (
                    <div key={m._id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                      <div
                        className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm shadow-xs ${
                          mine
                            ? 'bg-[#145C45] text-white rounded-br-sm'
                            : 'bg-white border border-[#E6ECE7] text-[#17221D] rounded-bl-sm'
                        }`}
                      >
                        {m.image && (
                          <img src={m.image} alt="Shared attachment" className="rounded-xl mb-2 max-h-56 object-cover" />
                        )}
                        {m.text && <p className="leading-relaxed whitespace-pre-wrap">{m.text}</p>}
                        <p className={`text-[10px] mt-1 ${mine ? 'text-white/65 text-right' : 'text-[#78847D]'}`}>
                          {timeAgo(m.createdAt)}
                        </p>
                      </div>
                    </div>
                  );
                })}
                {typingUser && (
                  <p className="text-xs text-[#78847D] italic">{partner?.fullName?.split(' ')[0]} is typing...</p>
                )}
                <div ref={endRef} />
              </div>

              {/* Input */}
              <form onSubmit={sendMessage} className="bg-white border-t border-[#E6ECE7] p-3 flex items-center gap-2">
                <input
                  type="file"
                  accept="image/*"
                  ref={fileRef}
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) sendMessage(null, f);
                    e.target.value = '';
                  }}
                />
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  aria-label="Attach image"
                  className="w-10 h-10 rounded-full hover:bg-[#F3F6F3] flex items-center justify-center text-[#5A6760] shrink-0"
                >
                  <ImagePlus className="w-5 h-5" />
                </button>
                <input
                  value={text}
                  onChange={(e) => handleTyping(e.target.value)}
                  placeholder="Write a message..."
                  className="flex-1 rounded-full bg-[#F8FAF7] border border-[#E6ECE7] focus:border-[#145C45] outline-none px-4 py-2.5 text-sm"
                />
                <button
                  type="submit"
                  disabled={sending || !text.trim()}
                  className="w-10 h-10 rounded-full bg-[#145C45] hover:bg-[#0F4735] disabled:opacity-40 text-white flex items-center justify-center shrink-0"
                  aria-label="Send message"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
