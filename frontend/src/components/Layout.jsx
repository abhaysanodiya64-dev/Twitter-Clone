import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Home,
  Search,
  Bell,
  Mail,
  Bookmark,
  User as UserIcon,
  LogOut,
  Feather,
  Sun,
  Moon,
  Sparkles,
  LogIn,
} from 'lucide-react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import Avatar from './Avatar';
import VerifiedBadge from './VerifiedBadge';

export default function Layout({ children }) {
  const { user, logout, setUser } = useAuth();
  const { theme, cycleTheme } = useTheme();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [trends, setTrends] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    api
      .get('/tweets/trending')
      .then((res) => setTrends(res.data.trends || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!user) {
      setSuggestions([]);
      setUnreadCount(0);
      return;
    }

    api
      .get('/users/suggestions')
      .then((res) => setSuggestions(res.data.users || []))
      .catch(() => {});

    api
      .get('/notifications')
      .then((res) => setUnreadCount(res.data.unreadCount || 0))
      .catch(() => {});
  }, [user]);

  const handleFollowSuggestion = async (targetId) => {
    try {
      const { data } = await api.put(`/users/${targetId}/follow`);
      setUser((prev) =>
        prev ? { ...prev, following: data.currentUserFollowing } : prev
      );
      setSuggestions((prev) => prev.filter((u) => u._id !== targetId));
      showToast('Following user!', 'success');
    } catch {
      showToast('Failed to follow user', 'error');
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    navigate(`/explore?q=${encodeURIComponent(searchQuery.trim())}`);
  };

  const navItems = [
    { to: '/', label: 'Home', icon: Home },
    { to: '/explore', label: 'Explore', icon: Search },
    ...(user
      ? [
          {
            to: '/notifications',
            label: 'Notifications',
            icon: Bell,
            badge: unreadCount,
          },
          { to: '/messages', label: 'Messages', icon: Mail },
          { to: '/bookmarks', label: 'Bookmarks', icon: Bookmark },
          { to: `/profile/${user.username}`, label: 'Profile', icon: UserIcon },
        ]
      : []),
  ];

  const themeLabel =
    theme === 'dark' ? 'Lights Out' : theme === 'dim' ? 'Dim Mode' : 'Light Mode';

  return (
    <div className="min-h-screen bg-surface-bg text-surface-text">
      <div className="max-w-7xl mx-auto flex justify-center">
        {/* Left Sidebar */}
        <aside className="hidden sm:flex flex-col justify-between w-20 xl:w-[260px] h-screen sticky top-0 px-2 xl:px-4 py-3 border-r border-surface-border">
          <div className="flex flex-col items-center xl:items-stretch gap-1">
            <Link
              to="/"
              className="w-12 h-12 rounded-full flex items-center justify-center hover:bg-surface-hover transition mb-1"
              title="X Clone Home"
            >
              <svg viewBox="0 0 24 24" className="w-7 h-7 fill-current text-surface-text">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
            </Link>

            {navItems.map(({ to, label, icon: Icon, badge }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  `flex items-center gap-4 px-3.5 py-3 rounded-full text-xl transition hover:bg-surface-hover ${
                    isActive ? 'font-bold text-surface-text' : 'font-normal text-surface-text'
                  }`
                }
              >
                <div className="relative">
                  <Icon className="w-6 h-6" />
                  {badge > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-brand text-white text-[11px] font-bold flex items-center justify-center">
                      {badge > 9 ? '9+' : badge}
                    </span>
                  )}
                </div>
                <span className="hidden xl:inline text-[19px]">{label}</span>
              </NavLink>
            ))}

            <button
              type="button"
              onClick={cycleTheme}
              className="flex items-center gap-4 px-3.5 py-3 rounded-full hover:bg-surface-hover transition text-surface-text"
              title={`Theme: ${themeLabel}`}
            >
              {theme === 'light' ? (
                <Sun className="w-6 h-6 text-amber-500" />
              ) : theme === 'dim' ? (
                <Sparkles className="w-6 h-6 text-sky-400" />
              ) : (
                <Moon className="w-6 h-6 text-indigo-400" />
              )}
              <span className="hidden xl:inline text-[17px]">{themeLabel}</span>
            </button>

            {user ? (
              <Link
                to="/"
                className="mt-3 flex items-center justify-center gap-2 bg-brand hover:bg-brand-hover text-white font-bold rounded-full p-3 xl:py-3 xl:px-6 shadow transition"
              >
                <Feather className="w-5 h-5 xl:hidden" />
                <span className="hidden xl:inline text-[16px]">Post</span>
              </Link>
            ) : (
              <Link
                to="/auth"
                className="mt-3 flex items-center justify-center gap-2 bg-brand hover:bg-brand-hover text-white font-bold rounded-full p-3 xl:py-3 xl:px-6 shadow transition"
              >
                <LogIn className="w-5 h-5 xl:hidden" />
                <span className="hidden xl:inline text-[16px]">Sign In</span>
              </Link>
            )}
          </div>

          {user && (
            <div className="flex items-center justify-between gap-2 p-2.5 rounded-full hover:bg-surface-hover transition">
              <Link
                to={`/profile/${user.username}`}
                className="flex items-center gap-2.5 min-w-0"
              >
                <Avatar user={user} size="md" />
                <div className="hidden xl:block min-w-0">
                  <div className="font-bold text-sm truncate flex items-center gap-1">
                    <span className="truncate">{user.name}</span>
                    {user.verified && <VerifiedBadge className="w-3.5 h-3.5" />}
                  </div>
                  <div className="text-xs text-surface-muted truncate">
                    @{user.username}
                  </div>
                </div>
              </Link>

              <button
                type="button"
                onClick={logout}
                className="hidden xl:flex p-2 rounded-full text-surface-muted hover:text-rose-500 hover:bg-rose-500/10 transition"
                title="Sign out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          )}
        </aside>

        {/* Center Main Column */}
        <main className="w-full max-w-[600px] min-h-screen border-r border-surface-border pb-16 sm:pb-0">
          {children}
        </main>

        {/* Right Sidebar */}
        <aside className="hidden lg:flex flex-col gap-4 w-[350px] pl-7 pr-4 py-3 sticky top-0 h-screen overflow-y-auto">
          <form onSubmit={handleSearchSubmit} className="sticky top-0 bg-surface-bg pt-1 pb-2 z-10">
            <div className="relative">
              <Search className="w-4 h-4 text-surface-muted absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search posts, #tags, @users"
                className="w-full pl-11 pr-4 py-2.5 rounded-full bg-surface-card border border-transparent focus:border-brand focus:bg-surface-bg text-sm text-surface-text placeholder:text-surface-muted focus:outline-none transition"
              />
            </div>
          </form>

          {/* Trending Hashtags */}
          <div className="rounded-2xl bg-surface-card border border-surface-border overflow-hidden">
            <h2 className="px-4 py-3 font-extrabold text-lg">What&apos;s happening</h2>
            {trends.length === 0 ? (
              <p className="px-4 pb-4 text-sm text-surface-muted">
                Post with #hashtags to generate live trends!
              </p>
            ) : (
              <div>
                {trends.map((item) => (
                  <Link
                    key={item.tag}
                    to={`/explore?tag=${encodeURIComponent(item.tag)}`}
                    className="block px-4 py-3 hover:bg-surface-hover transition"
                  >
                    <div className="text-xs text-surface-muted">Trending in Tech</div>
                    <div className="font-bold text-[15px]">#{item.tag}</div>
                    <div className="text-xs text-surface-muted">
                      {item.count} {item.count === 1 ? 'post' : 'posts'}
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Who to follow */}
          {user && suggestions.length > 0 && (
            <div className="rounded-2xl bg-surface-card border border-surface-border overflow-hidden">
              <h2 className="px-4 py-3 font-extrabold text-lg">Who to follow</h2>
              {suggestions.map((person) => (
                <div
                  key={person._id}
                  className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-surface-hover transition"
                >
                  <Link
                    to={`/profile/${person.username}`}
                    className="flex items-center gap-2.5 min-w-0"
                  >
                    <Avatar user={person} size="md" />
                    <div className="min-w-0">
                      <div className="font-bold text-sm truncate flex items-center gap-1">
                        <span className="truncate">{person.name}</span>
                        {person.verified && <VerifiedBadge className="w-3.5 h-3.5" />}
                      </div>
                      <div className="text-xs text-surface-muted truncate">
                        @{person.username}
                      </div>
                    </div>
                  </Link>

                  <button
                    type="button"
                    onClick={() => handleFollowSuggestion(person._id)}
                    className="px-4 py-1.5 rounded-full bg-surface-text text-surface-bg font-bold text-xs hover:opacity-90 transition shrink-0"
                  >
                    Follow
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="px-2 text-xs text-surface-muted leading-relaxed">
            MERN Major Project · MongoDB Atlas + Express + React + Node.js
          </div>
        </aside>
      </div>

      {/* Mobile Bottom Nav */}
      <nav className="sm:hidden fixed bottom-0 inset-x-0 bg-surface-bg/95 backdrop-blur border-t border-surface-border flex items-center justify-around py-2 z-40">
        <NavLink to="/" end className="p-2 text-surface-text">
          <Home className="w-6 h-6" />
        </NavLink>
        <NavLink to="/explore" className="p-2 text-surface-text">
          <Search className="w-6 h-6" />
        </NavLink>
        {user ? (
          <>
            <NavLink to="/notifications" className="p-2 relative text-surface-text">
              <Bell className="w-6 h-6" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-brand" />
              )}
            </NavLink>
            <NavLink to="/messages" className="p-2 text-surface-text">
              <Mail className="w-6 h-6" />
            </NavLink>
            <NavLink to={`/profile/${user.username}`} className="p-2 text-surface-text">
              <Avatar user={user} size="xs" />
            </NavLink>
          </>
        ) : (
          <NavLink to="/auth" className="p-2 text-brand font-bold text-sm">
            Sign In
          </NavLink>
        )}
      </nav>
    </div>
  );
}
