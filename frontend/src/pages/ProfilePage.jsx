import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, Link as LinkIcon, MapPin } from 'lucide-react';
import api, { resolveMediaUrl } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Avatar from '../components/Avatar';
import VerifiedBadge from '../components/VerifiedBadge';
import TweetCard from '../components/TweetCard';
import EditProfileModal from '../components/EditProfileModal';

export default function ProfilePage() {
  const { username } = useParams();
  const navigate = useNavigate();
  const { user: currentUser, setUser: setCurrentUser } = useAuth();
  const { showToast } = useToast();

  const [profile, setProfile] = useState(null);
  const [postsCount, setPostsCount] = useState(0);
  const [tweets, setTweets] = useState([]);
  const [activeTab, setActiveTab] = useState('posts');
  const [loading, setLoading] = useState(true);
  const [showEdit, setShowEdit] = useState(false);

  const isOwnProfile = currentUser && profile && currentUser._id === profile._id;
  const isFollowing =
    currentUser &&
    profile &&
    currentUser.following?.some((id) => id === profile._id);

  useEffect(() => {
    setLoading(true);
    api
      .get(`/users/${username}`)
      .then((res) => {
        setProfile(res.data.user);
        setPostsCount(res.data.postsCount || 0);
      })
      .catch(() => setProfile(null))
      .finally(() => setLoading(false));
  }, [username]);

  useEffect(() => {
    if (!username) return;
    api
      .get(`/users/${username}/tweets?tab=${activeTab}`)
      .then((res) => setTweets(res.data.tweets || []))
      .catch(() => setTweets([]));
  }, [username, activeTab]);

  const handleFollowToggle = async () => {
    if (!currentUser) return navigate('/auth');
    try {
      const { data } = await api.put(`/users/${profile._id}/follow`);
      setCurrentUser((prev) =>
        prev ? { ...prev, following: data.currentUserFollowing } : prev
      );
      setProfile((prev) => {
        if (!prev) return prev;
        const followers = data.following
          ? [...(prev.followers || []), currentUser._id]
          : (prev.followers || []).filter((id) => id !== currentUser._id);
        return { ...prev, followers };
      });
      showToast(data.following ? `Followed @${profile.username}` : `Unfollowed @${profile.username}`);
    } catch {
      showToast('Failed to update follow status', 'error');
    }
  };

  if (loading) {
    return <div className="p-8 text-center text-surface-muted text-sm">Loading profile...</div>;
  }

  if (!profile) {
    return (
      <div className="p-10 text-center">
        <p className="font-bold text-lg">This account doesn&apos;t exist</p>
        <Link to="/" className="text-brand text-sm hover:underline mt-2 inline-block">
          Return home
        </Link>
      </div>
    );
  }

  const coverSrc = resolveMediaUrl(profile.coverImage);

  return (
    <div>
      {/* Sticky Header */}
      <header className="sticky top-0 z-20 bg-surface-bg/85 backdrop-blur-md border-b border-surface-border px-4 py-2.5 flex items-center gap-5">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="p-2 rounded-full hover:bg-surface-hover transition"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="font-extrabold text-lg flex items-center gap-1">
            {profile.name}
            {profile.verified && <VerifiedBadge />}
          </h1>
          <p className="text-xs text-surface-muted">{postsCount} posts</p>
        </div>
      </header>

      {/* Cover Banner */}
      <div className="h-44 sm:h-48 bg-surface-card relative">
        {coverSrc && (
          <img src={coverSrc} alt="Cover banner" className="w-full h-full object-cover" />
        )}
      </div>

      {/* Avatar & Action Button */}
      <div className="px-4 pb-4">
        <div className="flex items-end justify-between -mt-14 sm:-mt-16 mb-3">
          <div className="rounded-full border-4 border-surface-bg bg-surface-bg">
            <Avatar user={profile} size="xl" />
          </div>

          {isOwnProfile ? (
            <button
              type="button"
              onClick={() => setShowEdit(true)}
              className="px-4 py-1.5 rounded-full border border-surface-border font-bold text-sm hover:bg-surface-hover transition"
            >
              Edit profile
            </button>
          ) : (
            <button
              type="button"
              onClick={handleFollowToggle}
              className={`px-5 py-1.5 rounded-full font-bold text-sm transition ${
                isFollowing
                  ? 'border border-surface-border text-surface-text hover:border-rose-500 hover:text-rose-500'
                  : 'bg-surface-text text-surface-bg hover:opacity-90'
              }`}
            >
              {isFollowing ? 'Following' : 'Follow'}
            </button>
          )}
        </div>

        <h2 className="font-extrabold text-xl flex items-center gap-1.5">
          {profile.name}
          {profile.verified && <VerifiedBadge className="w-5 h-5" />}
        </h2>
        <p className="text-sm text-surface-muted">@{profile.username}</p>

        {profile.bio && <p className="mt-3 text-sm leading-relaxed">{profile.bio}</p>}

        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-surface-muted">
          {profile.location && (
            <span className="flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5" />
              {profile.location}
            </span>
          )}
          {profile.website && (
            <a
              href={profile.website.startsWith('http') ? profile.website : `https://${profile.website}`}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1 text-brand hover:underline"
            >
              <LinkIcon className="w-3.5 h-3.5" />
              {profile.website.replace(/^https?:\/\//, '')}
            </a>
          )}
          <span className="flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5" />
            Joined{' '}
            {new Date(profile.createdAt).toLocaleDateString('en-US', {
              month: 'long',
              year: 'numeric',
            })}
          </span>
        </div>

        <div className="mt-3 flex gap-5 text-sm">
          <span>
            <strong className="text-surface-text">{profile.following?.length || 0}</strong>{' '}
            <span className="text-surface-muted">Following</span>
          </span>
          <span>
            <strong className="text-surface-text">{profile.followers?.length || 0}</strong>{' '}
            <span className="text-surface-muted">Followers</span>
          </span>
        </div>
      </div>

      {/* Tabs */}
      <div className="grid grid-cols-4 border-b border-surface-border text-sm font-bold">
        {['posts', 'replies', 'media', 'likes'].map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className="py-3 capitalize hover:bg-surface-hover transition relative"
          >
            <span className={activeTab === tab ? 'text-surface-text' : 'text-surface-muted'}>
              {tab}
            </span>
            {activeTab === tab && (
              <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-12 h-1 rounded-full bg-brand" />
            )}
          </button>
        ))}
      </div>

      {tweets.length === 0 ? (
        <div className="p-10 text-center text-surface-muted text-sm">
          No {activeTab} to display yet.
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

      {showEdit && (
        <EditProfileModal
          user={profile}
          onClose={() => setShowEdit(false)}
          onSaved={(updatedUser) => {
            setProfile(updatedUser);
            setCurrentUser(updatedUser);
          }}
        />
      )}
    </div>
  );
}
