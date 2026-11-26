import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import TweetComposer from '../components/TweetComposer';
import TweetCard from '../components/TweetCard';

export default function HomePage() {
  const { user } = useAuth();
  const [feedType, setFeedType] = useState('foryou');
  const [tweets, setTweets] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadFeed = useCallback(
    async (pageNum = 1, append = false) => {
      if (feedType === 'following' && !user) {
        setTweets([]);
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        const { data } = await api.get(
          `/tweets/feed?type=${feedType}&page=${pageNum}&limit=15`
        );
        setTweets((prev) => (append ? [...prev, ...data.tweets] : data.tweets));
        setHasMore(data.hasMore);
        setPage(pageNum);
      } catch {
        // handled silently or empty state
      } finally {
        setLoading(false);
      }
    },
    [feedType, user]
  );

  useEffect(() => {
    loadFeed(1, false);
  }, [loadFeed]);

  const handleNewTweet = (newTweet) => {
    setTweets((prev) => [newTweet, ...prev]);
  };

  const handleDeleteTweet = (id) => {
    setTweets((prev) => prev.filter((t) => t._id !== id));
  };

  const handleUpdateTweet = (updated) => {
    setTweets((prev) => prev.map((t) => (t._id === updated._id ? updated : t)));
  };

  return (
    <div>
      {/* Sticky Top Tabs */}
      <header className="sticky top-0 z-20 bg-surface-bg/85 backdrop-blur-md border-b border-surface-border">
        <div className="grid grid-cols-2">
          <button
            type="button"
            onClick={() => setFeedType('foryou')}
            className="py-3.5 text-sm font-bold hover:bg-surface-hover transition relative"
          >
            <span className={feedType === 'foryou' ? 'text-surface-text' : 'text-surface-muted'}>
              For you
            </span>
            {feedType === 'foryou' && (
              <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-14 h-1 rounded-full bg-brand" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setFeedType('following')}
            className="py-3.5 text-sm font-bold hover:bg-surface-hover transition relative"
          >
            <span
              className={feedType === 'following' ? 'text-surface-text' : 'text-surface-muted'}
            >
              Following
            </span>
            {feedType === 'following' && (
              <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-16 h-1 rounded-full bg-brand" />
            )}
          </button>
        </div>
      </header>

      {user ? (
        <TweetComposer onSuccess={handleNewTweet} />
      ) : (
        <div className="px-4 py-5 border-b border-surface-border flex items-center justify-between gap-4 bg-surface-card/50">
          <div>
            <h2 className="font-bold text-base">Join the conversation</h2>
            <p className="text-sm text-surface-muted">
              Sign in to post tweets, reply, like, and follow developers.
            </p>
          </div>
          <Link
            to="/auth"
            className="px-4 py-2 rounded-full bg-brand hover:bg-brand-hover text-white font-bold text-sm shrink-0 transition"
          >
            Sign in
          </Link>
        </div>
      )}

      {loading && tweets.length === 0 ? (
        <div className="p-6 space-y-4">
          {[1, 2, 3].map((n) => (
            <div key={n} className="flex gap-3 animate-pulse">
              <div className="w-10 h-10 rounded-full bg-surface-card shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="h-4 w-1/3 rounded bg-surface-card" />
                <div className="h-4 w-5/6 rounded bg-surface-card" />
                <div className="h-4 w-2/3 rounded bg-surface-card" />
              </div>
            </div>
          ))}
        </div>
      ) : tweets.length === 0 ? (
        <div className="p-10 text-center text-surface-muted">
          <p className="font-bold text-surface-text text-lg mb-1">No posts yet</p>
          <p className="text-sm">
            {feedType === 'following'
              ? 'Follow some accounts from Explore or Who to follow to see their posts here.'
              : 'Be the first to share something!'}
          </p>
        </div>
      ) : (
        <>
          {tweets.map((tweet) => (
            <TweetCard
              key={tweet._id}
              tweet={tweet}
              onDelete={handleDeleteTweet}
              onUpdate={handleUpdateTweet}
            />
          ))}

          {hasMore && (
            <div className="py-4 text-center">
              <button
                type="button"
                onClick={() => loadFeed(page + 1, true)}
                className="px-5 py-2 rounded-full border border-surface-border text-brand text-sm font-bold hover:bg-brand-soft transition"
              >
                Load more posts
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
