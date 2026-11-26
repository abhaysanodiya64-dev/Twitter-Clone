import { useState, useRef } from 'react';
import { Image, Smile, X } from 'lucide-react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Avatar from './Avatar';

const QUICK_EMOJIS = ['🔥', '🚀', '❤️', '😂', '👏', '✨', '💡', '💻'];

export default function TweetComposer({
  replyTo = null,
  placeholder = "What is happening?!",
  buttonLabel = 'Post',
  onSuccess,
}) {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [content, setContent] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [showEmojis, setShowEmojis] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const fileInputRef = useRef(null);

  const maxChars = 280;
  const remaining = maxChars - content.length;
  const progress = Math.min(1, content.length / maxChars);
  const circumference = 2 * Math.PI * 10;

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      showToast('Image must be smaller than 5MB', 'error');
      return;
    }
    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const clearImage = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setImageFile(null);
    setPreviewUrl('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if ((!content.trim() && !imageFile) || content.length > maxChars || submitting) return;

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('content', content.trim());
      if (replyTo) formData.append('replyTo', replyTo);
      if (imageFile) formData.append('media', imageFile);

      const { data } = await api.post('/tweets', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setContent('');
      setShowEmojis(false);
      clearImage();
      showToast(replyTo ? 'Reply posted!' : 'Post published!', 'success');
      if (onSuccess) onSuccess(data.tweet);
    } catch (error) {
      showToast(error.response?.data?.message || 'Failed to publish post', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (!user) return null;

  return (
    <form onSubmit={handleSubmit} className="flex gap-3 px-4 py-3 border-b border-surface-border">
      <Avatar user={user} size="md" />
      <div className="flex-1 min-w-0">
        <textarea
          rows={replyTo ? 2 : 3}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder={placeholder}
          className="w-full bg-transparent text-surface-text placeholder:text-surface-muted text-[17px] leading-snug resize-none focus:outline-none py-1.5"
        />

        {previewUrl && (
          <div className="relative mt-2 mb-3 rounded-2xl overflow-hidden border border-surface-border max-h-80">
            <img src={previewUrl} alt="Upload preview" className="w-full max-h-80 object-cover" />
            <button
              type="button"
              onClick={clearImage}
              className="absolute top-2 right-2 w-8 h-8 rounded-full bg-black/75 text-white flex items-center justify-center hover:bg-black transition"
              title="Remove image"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {showEmojis && (
          <div className="flex flex-wrap gap-1.5 mb-2 p-2 rounded-xl bg-surface-card border border-surface-border">
            {QUICK_EMOJIS.map((emoji) => (
              <button
                key={emoji}
                type="button"
                onClick={() => setContent((prev) => prev + emoji)}
                className="text-lg px-1.5 py-0.5 rounded hover:bg-surface-hover transition"
              >
                {emoji}
              </button>
            ))}
          </div>
        )}

        <div className="flex items-center justify-between pt-2 border-t border-surface-border/60">
          <div className="flex items-center gap-1">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="p-2 rounded-full text-brand hover:bg-brand-soft transition"
              title="Add image"
            >
              <Image className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => setShowEmojis((s) => !s)}
              className="p-2 rounded-full text-brand hover:bg-brand-soft transition"
              title="Insert emoji"
            >
              <Smile className="w-5 h-5" />
            </button>
          </div>

          <div className="flex items-center gap-3">
            {content.length > 0 && (
              <div className="flex items-center gap-2">
                <svg className="w-6 h-6 -rotate-90" viewBox="0 0 24 24">
                  <circle
                    cx="12"
                    cy="12"
                    r="10"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    className="text-surface-border"
                  />
                  <circle
                    cx="12"
                    cy="12"
                    r="10"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeDasharray={circumference}
                    strokeDashoffset={circumference * (1 - progress)}
                    className={
                      remaining < 0
                        ? 'text-rose-500'
                        : remaining <= 20
                        ? 'text-amber-500'
                        : 'text-brand'
                    }
                  />
                </svg>
                {remaining <= 20 && (
                  <span
                    className={`text-xs font-medium ${
                      remaining < 0 ? 'text-rose-500' : 'text-amber-500'
                    }`}
                  >
                    {remaining}
                  </span>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={(!content.trim() && !imageFile) || remaining < 0 || submitting}
              className="px-4 py-1.5 rounded-full bg-brand hover:bg-brand-hover disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-sm transition"
            >
              {submitting ? 'Posting...' : buttonLabel}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}
