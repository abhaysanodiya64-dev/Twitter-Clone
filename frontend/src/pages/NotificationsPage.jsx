import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Repeat2, MessageCircle, UserPlus, CheckCheck } from 'lucide-react';
import api, { formatTimeAgo } from '../utils/api';
import { useToast } from '../context/ToastContext';
import Avatar from '../components/Avatar';
import VerifiedBadge from '../components/VerifiedBadge';

export default function NotificationsPage() {
  const { showToast } = useToast();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadNotifications = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/notifications');
      setNotifications(data.notifications || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  const markAllRead = async () => {
    try {
      await api.put('/notifications/read-all');
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      showToast('Marked all as read', 'success');
    } catch {
      showToast('Failed to mark as read', 'error');
    }
  };

  const renderIcon = (type) => {
    if (type === 'like') return <Heart className="w-5 h-5 text-rose-500 fill-current" />;
    if (type === 'retweet') return <Repeat2 className="w-5 h-5 text-emerald-500" />;
    if (type === 'reply') return <MessageCircle className="w-5 h-5 text-brand" />;
    return <UserPlus className="w-5 h-5 text-brand" />;
  };

  const renderLabel = (type) => {
    if (type === 'like') return 'liked your post';
    if (type === 'retweet') return 'reposted your post';
    if (type === 'reply') return 'replied to your post';
    return 'followed you';
  };

  return (
    <div>
      <header className="sticky top-0 z-20 bg-surface-bg/85 backdrop-blur-md border-b border-surface-border px-4 py-3 flex items-center justify-between">
        <h1 className="text-xl font-extrabold">Notifications</h1>
        {notifications.some((n) => !n.read) && (
          <button
            type="button"
            onClick={markAllRead}
            className="flex items-center gap-1.5 text-xs font-bold text-brand hover:underline"
          >
            <CheckCheck className="w-4 h-4" />
            Mark all read
          </button>
        )}
      </header>

      {loading ? (
        <div className="p-8 text-center text-surface-muted text-sm">Loading notifications...</div>
      ) : notifications.length === 0 ? (
        <div className="p-10 text-center text-surface-muted text-sm">
          Nothing to see here — yet.
        </div>
      ) : (
        notifications.map((n) => (
          <Link
            key={n._id}
            to={n.tweet ? `/tweet/${n.tweet._id}` : `/profile/${n.sender?.username}`}
            className={`flex gap-3 px-4 py-3.5 border-b border-surface-border hover:bg-surface-hover transition ${
              !n.read ? 'bg-brand-soft/40' : ''
            }`}
          >
            <div className="w-8 flex justify-end pt-1 shrink-0">{renderIcon(n.type)}</div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2 mb-1">
                <Avatar user={n.sender} size="sm" />
                <span className="text-xs text-surface-muted">{formatTimeAgo(n.createdAt)}</span>
              </div>
              <p className="text-sm">
                <span className="font-bold inline-flex items-center gap-1">
                  {n.sender?.name}
                  {n.sender?.verified && <VerifiedBadge className="w-3.5 h-3.5" />}
                </span>{' '}
                <span className="text-surface-muted">{renderLabel(n.type)}</span>
              </p>
              {n.tweet?.content && (
                <p className="mt-1 text-sm text-surface-muted line-clamp-2">{n.tweet.content}</p>
              )}
            </div>
          </Link>
        ))
      )}
    </div>
  );
}
