import { resolveMediaUrl } from '../utils/api';

const COLORS = [
  'bg-sky-600',
  'bg-violet-600',
  'bg-emerald-600',
  'bg-amber-600',
  'bg-rose-600',
  'bg-indigo-600',
];

export default function Avatar({ user, size = 'md', className = '' }) {
  const sizes = {
    xs: 'w-7 h-7 text-xs',
    sm: 'w-9 h-9 text-sm',
    md: 'w-10 h-10 text-sm',
    lg: 'w-14 h-14 text-lg',
    xl: 'w-28 h-28 md:w-32 md:h-32 text-3xl',
  };

  const sizeClass = sizes[size] || sizes.md;
  const src = resolveMediaUrl(user?.avatar);

  if (src) {
    return (
      <img
        src={src}
        alt={user?.name || 'User'}
        className={`${sizeClass} rounded-full object-cover shrink-0 bg-surface-card ${className}`}
      />
    );
  }

  const initials = (user?.name || user?.username || 'U')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const colorIdx = (user?.username?.charCodeAt(0) || 0) % COLORS.length;

  return (
    <div
      className={`${sizeClass} ${COLORS[colorIdx]} rounded-full flex items-center justify-center font-bold text-white shrink-0 select-none ${className}`}
    >
      {initials}
    </div>
  );
}
