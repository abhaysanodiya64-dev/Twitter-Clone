import { useState } from 'react';
import { X, Camera } from 'lucide-react';
import api, { resolveMediaUrl } from '../utils/api';
import { useToast } from '../context/ToastContext';

export default function EditProfileModal({ user, onClose, onSaved }) {
  const { showToast } = useToast();
  const [name, setName] = useState(user.name || '');
  const [bio, setBio] = useState(user.bio || '');
  const [location, setLocation] = useState(user.location || '');
  const [website, setWebsite] = useState(user.website || '');
  const [avatarFile, setAvatarFile] = useState(null);
  const [coverFile, setCoverFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(resolveMediaUrl(user.avatar));
  const [coverPreview, setCoverPreview] = useState(resolveMediaUrl(user.coverImage));
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const formData = new FormData();
      formData.append('name', name);
      formData.append('bio', bio);
      formData.append('location', location);
      formData.append('website', website);
      if (avatarFile) formData.append('avatar', avatarFile);
      if (coverFile) formData.append('coverImage', coverFile);

      const { data } = await api.put('/users/profile', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      showToast('Profile updated!', 'success');
      onSaved(data.user);
      onClose();
    } catch (error) {
      showToast(error.response?.data?.message || 'Failed to update profile', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-lg rounded-2xl bg-surface-bg border border-surface-border overflow-hidden shadow-2xl"
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-surface-border">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-full hover:bg-surface-hover transition"
            >
              <X className="w-5 h-5" />
            </button>
            <h2 className="font-bold text-lg">Edit profile</h2>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="px-4 py-1.5 rounded-full bg-surface-text text-surface-bg font-bold text-sm hover:opacity-90 disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save'}
          </button>
        </div>

        {/* Cover */}
        <div className="relative h-36 bg-surface-card">
          {coverPreview && (
            <img src={coverPreview} alt="Cover" className="w-full h-full object-cover" />
          )}
          <label className="absolute inset-0 bg-black/35 flex items-center justify-center cursor-pointer hover:bg-black/45 transition">
            <Camera className="w-6 h-6 text-white" />
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) {
                  setCoverFile(f);
                  setCoverPreview(URL.createObjectURL(f));
                }
              }}
            />
          </label>
        </div>

        {/* Avatar */}
        <div className="px-4 -mt-12 mb-4">
          <div className="relative w-24 h-24 rounded-full border-4 border-surface-bg bg-surface-card overflow-hidden">
            {avatarPreview && (
              <img src={avatarPreview} alt="Avatar" className="w-full h-full object-cover" />
            )}
            <label className="absolute inset-0 bg-black/40 flex items-center justify-center cursor-pointer hover:bg-black/50 transition">
              <Camera className="w-5 h-5 text-white" />
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) {
                    setAvatarFile(f);
                    setAvatarPreview(URL.createObjectURL(f));
                  }
                }}
              />
            </label>
          </div>
        </div>

        <div className="px-4 pb-5 space-y-4">
          <div>
            <label className="block text-xs text-surface-muted mb-1">Name</label>
            <input
              type="text"
              required
              maxLength={50}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-surface-card border border-surface-border focus:border-brand focus:outline-none text-sm"
            />
          </div>
          <div>
            <label className="block text-xs text-surface-muted mb-1">Bio</label>
            <textarea
              rows={3}
              maxLength={160}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-surface-card border border-surface-border focus:border-brand focus:outline-none text-sm resize-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-surface-muted mb-1">Location</label>
              <input
                type="text"
                maxLength={50}
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-surface-card border border-surface-border focus:border-brand focus:outline-none text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-surface-muted mb-1">Website</label>
              <input
                type="text"
                maxLength={100}
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                placeholder="https://..."
                className="w-full px-3 py-2 rounded-lg bg-surface-card border border-surface-border focus:border-brand focus:outline-none text-sm"
              />
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
