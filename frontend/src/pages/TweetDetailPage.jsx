import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import api from '../utils/api';
import TweetCard from '../components/TweetCard';
import TweetComposer from '../components/TweetComposer';

export default function TweetDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [tweet, setTweet] = useState(null);
  const [replies, setReplies] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .get(`/tweets/${id}`)
      .then((res) => {
        setTweet(res.data.tweet);
        setReplies(res.data.replies || []);
      })
      .catch(() => setTweet(null))
      .finally(() => setLoading(false));
  }, [id]);

  return (
    <div>
      <header className="sticky top-0 z-20 bg-surface-bg/85 backdrop-blur-md border-b border-surface-border px-4 py-3 flex items-center gap-5">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="p-2 rounded-full hover:bg-surface-hover transition"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-xl font-extrabold">Post</h1>
      </header>

      {loading ? (
        <div className="p-8 text-center text-surface-muted text-sm">Loading thread...</div>
      ) : !tweet ? (
        <div className="p-10 text-center text-surface-muted text-sm">Post not found.</div>
      ) : (
        <>
          <TweetCard
            tweet={tweet}
            onDelete={() => navigate('/')}
            onUpdate={(updated) => setTweet(updated)}
          />

          <TweetComposer
            replyTo={tweet._id}
            placeholder="Post your reply"
            buttonLabel="Reply"
            onSuccess={(newReply) => {
              setReplies((prev) => [...prev, newReply]);
              setTweet((prev) =>
                prev ? { ...prev, repliesCount: (prev.repliesCount || 0) + 1 } : prev
              );
            }}
          />

          <div>
            {replies.length === 0 ? (
              <div className="p-8 text-center text-surface-muted text-sm">
                No replies yet. Start the discussion!
              </div>
            ) : (
              replies.map((reply) => (
                <TweetCard
                  key={reply._id}
                  tweet={reply}
                  onDelete={(rid) =>
                    setReplies((prev) => prev.filter((r) => r._id !== rid))
                  }
                  onUpdate={(u) =>
                    setReplies((prev) => prev.map((r) => (r._id === u._id ? u : r)))
                  }
                />
              ))
            )}
          </div>
        </>
      )}
    </div>
  );
}
