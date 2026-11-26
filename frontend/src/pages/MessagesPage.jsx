import { useEffect, useState, useRef } from 'react';
import { Send, Search } from 'lucide-react';
import api, { formatTimeAgo } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Avatar from '../components/Avatar';
import VerifiedBadge from '../components/VerifiedBadge';

export default function MessagesPage() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [conversations, setConversations] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [activePartner, setActivePartner] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [search, setSearch] = useState('');
  const [sending, setSending] = useState(false);
  const endRef = useRef(null);

  const loadConversations = async () => {
    try {
      const [convRes, usersRes] = await Promise.all([
        api.get('/messages/conversations'),
        api.get('/users/search?q='),
      ]);
      const convs = convRes.data.conversations || [];
      setConversations(convs);
      setAllUsers((usersRes.data.users || []).filter((u) => u._id !== user._id));
      if (!activePartner && convs.length > 0) {
        setActivePartner(convs[0].user);
      }
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    loadConversations();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!activePartner) return;
    api
      .get(`/messages/${activePartner._id}`)
      .then((res) => {
        setMessages(res.data.messages || []);
        setTimeout(() => endRef.current?.scrollIntoView({ behavior: 'smooth' }), 60);
      })
      .catch(() => {});
  }, [activePartner]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!text.trim() || !activePartner || sending) return;
    setSending(true);
    try {
      const { data } = await api.post(`/messages/${activePartner._id}`, {
        text: text.trim(),
      });
      setMessages((prev) => [...prev, data.message]);
      setText('');
      loadConversations();
      setTimeout(() => endRef.current?.scrollIntoView({ behavior: 'smooth' }), 60);
    } catch {
      showToast('Failed to send message', 'error');
    } finally {
      setSending(false);
    }
  };

  const conversationIds = new Set(conversations.map((c) => c.user._id));
  const filteredPeople = allUsers.filter(
    (u) =>
      !conversationIds.has(u._id) &&
      (u.name.toLowerCase().includes(search.toLowerCase()) ||
        u.username.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="flex flex-col h-[calc(100vh-56px)] sm:h-screen">
      <header className="px-4 py-3 border-b border-surface-border flex items-center justify-between shrink-0">
        <h1 className="text-xl font-extrabold">Messages</h1>
      </header>

      <div className="flex-1 grid grid-cols-1 md:grid-cols-5 min-h-0">
        {/* Conversation list */}
        <div className="md:col-span-2 border-b md:border-b-0 md:border-r border-surface-border overflow-y-auto max-h-56 md:max-h-none">
          <div className="p-2.5 border-b border-surface-border">
            <div className="relative">
              <Search className="w-4 h-4 text-surface-muted absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Start chat with user..."
                className="w-full pl-9 pr-3 py-1.5 rounded-full bg-surface-card border border-surface-border focus:border-brand focus:outline-none text-xs"
              />
            </div>
          </div>

          {conversations.map((conv) => (
            <button
              key={conv.user._id}
              type="button"
              onClick={() => setActivePartner(conv.user)}
              className={`w-full text-left flex items-center gap-2.5 px-3 py-3 border-b border-surface-border/60 hover:bg-surface-hover transition ${
                activePartner?._id === conv.user._id ? 'bg-surface-card' : ''
              }`}
            >
              <Avatar user={conv.user} size="sm" />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-1">
                  <span className="font-bold text-xs truncate flex items-center gap-1">
                    {conv.user.name}
                    {conv.user.verified && <VerifiedBadge className="w-3 h-3" />}
                  </span>
                  <span className="text-[11px] text-surface-muted">
                    {formatTimeAgo(conv.lastMessage.createdAt)}
                  </span>
                </div>
                <p className="text-xs text-surface-muted truncate">
                  {conv.lastMessage.text}
                </p>
              </div>
            </button>
          ))}

          {filteredPeople.length > 0 && (
            <div className="px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-surface-muted">
              Directory
            </div>
          )}

          {filteredPeople.map((person) => (
            <button
              key={person._id}
              type="button"
              onClick={() => setActivePartner(person)}
              className={`w-full text-left flex items-center gap-2.5 px-3 py-2.5 hover:bg-surface-hover transition ${
                activePartner?._id === person._id ? 'bg-surface-card' : ''
              }`}
            >
              <Avatar user={person} size="sm" />
              <div className="min-w-0">
                <div className="font-bold text-xs truncate">{person.name}</div>
                <div className="text-[11px] text-surface-muted truncate">
                  @{person.username}
                </div>
              </div>
            </button>
          ))}
        </div>

        {/* Active chat thread */}
        <div className="md:col-span-3 flex flex-col min-h-0">
          {!activePartner ? (
            <div className="flex-1 flex items-center justify-center p-6 text-center text-surface-muted text-sm">
              Select a user from the left to start messaging.
            </div>
          ) : (
            <>
              <div className="px-4 py-2.5 border-b border-surface-border flex items-center gap-2.5 shrink-0">
                <Avatar user={activePartner} size="sm" />
                <div>
                  <div className="font-bold text-sm flex items-center gap-1">
                    {activePartner.name}
                    {activePartner.verified && <VerifiedBadge className="w-3.5 h-3.5" />}
                  </div>
                  <div className="text-xs text-surface-muted">
                    @{activePartner.username}
                  </div>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {messages.length === 0 ? (
                  <p className="text-center text-xs text-surface-muted pt-6">
                    Say hello to @{activePartner.username}!
                  </p>
                ) : (
                  messages.map((msg) => {
                    const isMine = msg.sender === user._id;
                    return (
                      <div
                        key={msg._id}
                        className={`flex flex-col ${
                          isMine ? 'items-end' : 'items-start'
                        }`}
                      >
                        <div
                          className={`max-w-[80%] px-3.5 py-2 rounded-2xl text-sm ${
                            isMine
                              ? 'bg-brand text-white rounded-br-sm'
                              : 'bg-surface-card border border-surface-border text-surface-text rounded-bl-sm'
                          }`}
                        >
                          {msg.text}
                        </div>
                        <span className="text-[10px] text-surface-muted mt-1 px-1">
                          {formatTimeAgo(msg.createdAt)}
                        </span>
                      </div>
                    );
                  })
                )}
                <div ref={endRef} />
              </div>

              <form
                onSubmit={handleSend}
                className="p-3 border-t border-surface-border flex items-center gap-2 shrink-0"
              >
                <input
                  type="text"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Start a new message"
                  className="flex-1 px-4 py-2 rounded-full bg-surface-card border border-surface-border focus:border-brand focus:outline-none text-sm"
                />
                <button
                  type="submit"
                  disabled={!text.trim() || sending}
                  className="p-2.5 rounded-full bg-brand hover:bg-brand-hover disabled:opacity-50 text-white transition"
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
