import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, Hash } from 'lucide-react';
import api from '../utils/api';
import TweetCard from '../components/TweetCard';
import Avatar from '../components/Avatar';
import VerifiedBadge from '../components/VerifiedBadge';

export default function ExplorePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQ = searchParams.get('q') || '';
  const initialTag = searchParams.get('tag') || '';

  const [query, setQuery] = useState(initialQ);
  const [activeTab, setActiveTab] = useState('posts');
  const [tweets, setTweets] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = searchParams.get('q') || '';
    const tag = searchParams.get('tag') || '';
    setQuery(tag ? `#${tag}` : q);

    setLoading(true);
    Promise.all([
      api.get(`/tweets/explore?q=${encodeURIComponent(q)}&tag=${encodeURIComponent(tag)}`),
      api.get(`/users/search?q=${encodeURIComponent(q || tag)}`),
    ])
      .then(([tweetRes, userRes]) => {
        setTweets(tweetRes.data.tweets || []);
        setUsers(userRes.data.users || []);
      })
      .finally(() => setLoading(false));
  }, [searchParams]);

  const handleSearch = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (trimmed.startsWith('#')) {
      setSearchParams({ tag: trimmed.slice(1) });
    } else if (trimmed) {
      setSearchParams({ q: trimmed });
    } else {
      setSearchParams({});
    }
  };

  const activeTag = searchParams.get('tag');

  return (
    <div>
      <header className="sticky top-0 z-20 bg-surface-bg/90 backdrop-blur-md border-b border-surface-border p-3 space-y-2">
        <form onSubmit={handleSearch} className="relative">
          <Search className="w-4 h-4 text-surface-muted absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tweets, #hashtags, or people..."
            className="w-full pl-11 pr-4 py-2.5 rounded-full bg-surface-card border border-surface-border focus:border-brand focus:outline-none text-sm"
          />
        </form>

        {activeTag && (
          <div className="flex items-center justify-between px-2 text-sm">
            <span className="flex items-center gap-1.5 font-bold text-brand">
              <Hash className="w-4 h-4" />
              {activeTag}
            </span>
            <button
              type="button"
              onClick={() => setSearchParams({})}
              className="text-xs text-surface-muted hover:text-surface-text"
            >
              Clear filter
            </button>
          </div>
        )}

        <div className="grid grid-cols-2 border-t border-surface-border/60 pt-1">
          <button
            type="button"
            onClick={() => setActiveTab('posts')}
            className={`py-2 text-sm font-bold ${
              activeTab === 'posts'
                ? 'text-surface-text border-b-2 border-brand'
                : 'text-surface-muted'
            }`}
          >
            Posts ({tweets.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('people')}
            className={`py-2 text-sm font-bold ${
              activeTab === 'people'
                ? 'text-surface-text border-b-2 border-brand'
                : 'text-surface-muted'
            }`}
          >
            People ({users.length})
          </button>
        </div>
      </header>

      {loading ? (
        <div className="p-8 text-center text-surface-muted text-sm">Searching...</div>
      ) : activeTab === 'posts' ? (
        tweets.length === 0 ? (
          <div className="p-10 text-center text-surface-muted text-sm">
            No matching posts found.
          </div>
        ) : (
          tweets.map((tweet) => (
            <TweetCard
              key={tweet._id}
              tweet={tweet}
              onDelete={(id) => setTweets((prev) => prev.filter((t) => t._id !== id))}
              onUpdate={(u) =>
                setTweets((prev) => prev.map((t) => (t._id === u._id ? u : t)))
              }
            />
          ))
        )
      ) : users.length === 0 ? (
        <div className="p-10 text-center text-surface-muted text-sm">
          No matching people found.
        </div>
      ) : (
        users.map((person) => (
          <Link
            key={person._id}
            to={`/profile/${person.username}`}
            className="flex items-start gap-3 px-4 py-3.5 border-b border-surface-border hover:bg-surface-hover transition"
          >
            <Avatar user={person} size="md" />
            <div className="min-w-0 flex-1">
              <div className="font-bold text-sm flex items-center gap-1">
                <span>{person.name}</span>
                {person.verified && <VerifiedBadge />}
              </div>
              <div className="text-xs text-surface-muted">@{person.username}</div>
              {person.bio && <p className="text-sm mt-1 text-surface-text">{person.bio}</p>}
            </div>
          </Link>
        ))
      )}
    </div>
  );
}
