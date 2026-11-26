import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Heart,
  MessageCircle,
  Repeat2,
  Bookmark,
  Trash2,
  BarChart2,
} from 'lucide-react';
import api, { formatTimeAgo, resolveMediaUrl } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Avatar from './Avatar';
import VerifiedBadge from './VerifiedBadge';

export default function TweetCard({ tweet, onDelete, onUpdate }) {
  const { user, setUser } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);

  const isLiked = user && tweet.likes?.includes(user._id);
  const isRetweeted = user && tweet.retweets?.includes(user._id);
  const isBookmarked = user && user.bookmarks?.includes(tweet._id);
  const isAuthor = user && tweet.author?._id === user._id;

  const stopNav = (e) => e.stopPropagation();

  const handleLike = async (e) => {
    e.stopPropagation();
    if (!user) return navigate('/auth');
    if (busy) return;
    setBusy(true);
    try {
      const { data } = await api.put(`/tweets/${tweet._id}/like`);
      onUpdate?.({ ...tweet, likes: data.likes });
    } catch {
      showToast('Could not update like', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleRetweet = async (e) => {
    e.stopPropagation();
    if (!user) return navigate('/auth');
    if (busy) return;
    setBusy(true);
    try {
      const { data } = await api.put(`/tweets/${tweet._id}/retweet`);
      onUpdate?.({ ...tweet, retweets: data.retweets });
    } catch {
      showToast('Could not update repost', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleBookmark = async (e) => {
    e.stopPropagation();
    if (!user) return navigate('/auth');
    try {
      const { data } = await api.put(`/tweets/${tweet._id}/bookmark`);
      setUser((prev) => (prev ? { ...prev, bookmarks: data.bookmarks } : prev));
      showToast(data.bookmarked ? 'Added to Bookmarks' : 'Removed from Bookmarks', 'info');
    } catch {
      showToast('Could not update bookmark', 'error');
    }
  };

  const handleDelete = async (e) => {
    e.stopPropagation();
    if (!window.confirm('Delete this post permanently?')) return;
    try {
      await api.delete(`/tweets/${tweet._id}`);
      showToast('Post deleted', 'success');
      onDelete?.(tweet._id);
    } catch {
      showToast('Failed to delete post', 'error');
    }
  };

  const renderContent = (text) => {
    if (!text) return null;
    const parts = text.split(/(#[a-zA-Z0-9_]+|@[a-zA-Z0-9_]+)/g);
    return parts.map((part, idx) => {
      if (part.startsWith('#')) {
        const tag = part.slice(1).toLowerCase();
        return (
          <Link
            key={idx}
            to={`/explore?tag=${encodeURIComponent(tag)}`}
            onClick={stopNav}
            className="text-brand hover:underline"
          >
            {part}
          </Link>
        );
      }
      if (part.startsWith('@')) {
        const uname = part.slice(1).toLowerCase();
        return (
          <Link
            key={idx}
            to={`/profile/${uname}`}
            onClick={stopNav}
            className="text-brand hover:underline"
          >
            {part}
          </Link>
        );
      }
      return <span key={idx}>{part}</span>;
    });
  };

  return (
    <article
      onClick={() => navigate(`/tweet/${tweet._id}`)}
      className="px-4 py-3 border-b border-surface-border hover:bg-surface-hover transition cursor-pointer"
    >
      {tweet.replyTo && (
        <div className="text-xs text-surface-muted mb-1.5 ml-12 flex items-center gap-1">
          <span>Replying to</span>
          <Link
            to={`/profile/${tweet.replyTo.author?.username}`}
            onClick={stopNav}
            className="text-brand hover:underline"
          >
            @{tweet.replyTo.author?.username}
          </Link>
        </div>
      )}

      <div className="flex gap-3">
        <Link to={`/profile/${tweet.author?.username}`} onClick={stopNav} className="shrink-0">
          <Avatar user={tweet.author} size="md" />
        </Link>

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 min-w-0 text-[15px]">
              <Link
                to={`/profile/${tweet.author?.username}`}
                onClick={stopNav}
                className="font-bold text-surface-text hover:underline truncate flex items-center gap-1"
              >
                <span className="truncate">{tweet.author?.name}</span>
                {tweet.author?.verified && <VerifiedBadge />}
              </Link>
              <Link
                to={`/profile/${tweet.author?.username}`}
                onClick={stopNav}
                className="text-surface-muted truncate"
              >
                @{tweet.author?.username}
              </Link>
              <span className="text-surface-muted">·</span>
              <span className="text-surface-muted text-sm shrink-0">
                {formatTimeAgo(tweet.createdAt)}
              </span>
            </div>

            {isAuthor && (
              <button
                type="button"
                onClick={handleDelete}
                className="p-1.5 rounded-full text-surface-muted hover:text-rose-500 hover:bg-rose-500/10 transition"
                title="Delete post"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>

          {tweet.content && (
            <p className="mt-1 text-[15px] leading-relaxed text-surface-text whitespace-pre-wrap break-words">
              {renderContent(tweet.content)}
            </p>
          )}

          {tweet.media && (
            <div className="mt-3 rounded-2xl overflow-hidden border border-surface-border max-h-[420px]">
              <img
                src={resolveMediaUrl(tweet.media)}
                alt="Post attachment"
                loading="lazy"
                className="w-full max-h-[420px] object-cover"
              />
            </div>
          )}

          <div className="mt-3 flex items-center justify-between max-w-md text-surface-muted text-xs">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                navigate(`/tweet/${tweet._id}`);
              }}
              className="group flex items-center gap-1.5 hover:text-brand transition"
              title="Reply"
            >
              <span className="p-1.5 rounded-full group-hover:bg-brand-soft">
                <MessageCircle className="w-4 h-4" />
              </span>
              <span>{tweet.repliesCount || 0}</span>
            </button>

            <button
              type="button"
              onClick={handleRetweet}
              className={`group flex items-center gap-1.5 transition ${
                isRetweeted ? 'text-emerald-500' : 'hover:text-emerald-500'
              }`}
              title="Repost"
            >
              <span className="p-1.5 rounded-full group-hover:bg-emerald-500/10">
                <Repeat2 className="w-4 h-4" />
              </span>
              <span>{tweet.retweets?.length || 0}</span>
            </button>

            <button
              type="button"
              onClick={handleLike}
              className={`group flex items-center gap-1.5 transition ${
                isLiked ? 'text-rose-500' : 'hover:text-rose-500'
              }`}
              title="Like"
            >
              <span className="p-1.5 rounded-full group-hover:bg-rose-500/10">
                <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
              </span>
              <span>{tweet.likes?.length || 0}</span>
            </button>

            <span className="hidden sm:flex items-center gap-1" title="Views">
              <BarChart2 className="w-4 h-4" />
              <span>{tweet.views || 1}</span>
            </span>

            <button
              type="button"
              onClick={handleBookmark}
              className={`group p-1.5 rounded-full transition ${
                isBookmarked ? 'text-brand' : 'hover:text-brand hover:bg-brand-soft'
              }`}
              title={isBookmarked ? 'Remove bookmark' : 'Bookmark'}
            >
              <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-current' : ''}`} />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
