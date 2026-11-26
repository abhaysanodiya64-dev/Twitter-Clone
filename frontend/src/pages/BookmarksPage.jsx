import { useEffect, useState } from 'react';
import api from '../utils/api';
import TweetCard from '../components/TweetCard';

export default function BookmarksPage() {
  const [tweets, setTweets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/tweets/bookmarks/all')
      .then((res) => setTweets(res.data.tweets || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <header className="sticky top-0 z-20 bg-surface-bg/85 backdrop-blur-md border-b border-surface-border px-4 py-3">
        <h1 className="text-xl font-extrabold">Bookmarks</h1>
        <p className="text-xs text-surface-muted">Saved posts only visible to you</p>
      </header>

      {loading ? (
        <div className="p-8 text-center text-surface-muted text-sm">Loading bookmarks...</div>
      ) : tweets.length === 0 ? (
        <div className="p-10 text-center">
          <p className="font-bold text-lg mb-1">Save posts for later</p>
          <p className="text-sm text-surface-muted">
            Bookmark posts to easily find them again in the future.
          </p>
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
      )}
    </div>
  );
}
