import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function AuthPage() {
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login, register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login(identifier, password);
        showToast('Welcome back!', 'success');
      } else {
        await register({ name, username, email, password });
        showToast('Account created successfully!', 'success');
      }
      navigate('/');
    } catch (error) {
      showToast(error.response?.data?.message || 'Authentication failed', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemoCredentials = () => {
    setMode('login');
    setIdentifier('demo@xclone.dev');
    setPassword('password123');
  };

  return (
    <div className="min-h-screen bg-surface-bg text-surface-text flex items-center justify-center p-4">
      <div className="w-full max-w-4xl grid md:grid-cols-2 gap-10 items-center">
        <div className="flex flex-col items-center md:items-start text-center md:text-left">
          <svg viewBox="0 0 24 24" className="w-16 h-16 md:w-28 md:h-28 fill-current mb-6">
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
          </svg>
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4">
            Happening now
          </h1>
          <p className="text-surface-muted text-lg">
            MERN Stack Twitter Clone powered by MongoDB Atlas, Express, React, and Node.js.
          </p>
        </div>

        <div className="p-6 sm:p-8 rounded-2xl bg-surface-card border border-surface-border shadow-xl">
          <div className="flex gap-2 p-1 rounded-full bg-surface-bg border border-surface-border mb-6">
            <button
              type="button"
              onClick={() => setMode('login')}
              className={`flex-1 py-2 rounded-full text-sm font-bold transition ${
                mode === 'login' ? 'bg-brand text-white' : 'text-surface-muted'
              }`}
            >
              Sign in
            </button>
            <button
              type="button"
              onClick={() => setMode('register')}
              className={`flex-1 py-2 rounded-full text-sm font-bold transition ${
                mode === 'register' ? 'bg-brand text-white' : 'text-surface-muted'
              }`}
            >
              Create account
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' ? (
              <>
                <div>
                  <label className="block text-xs text-surface-muted mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Raj Kumar"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-surface-bg border border-surface-border focus:border-brand focus:outline-none text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-surface-muted mb-1">Username</label>
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="rajkumar"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-surface-bg border border-surface-border focus:border-brand focus:outline-none text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-surface-muted mb-1">Email</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-surface-bg border border-surface-border focus:border-brand focus:outline-none text-sm"
                  />
                </div>
              </>
            ) : (
              <div>
                <label className="block text-xs text-surface-muted mb-1">
                  Email or Username
                </label>
                <input
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="demo@xclone.dev or rajkumar"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-surface-bg border border-surface-border focus:border-brand focus:outline-none text-sm"
                />
              </div>
            )}

            <div>
              <label className="block text-xs text-surface-muted mb-1">Password</label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full px-3.5 py-2.5 rounded-xl bg-surface-bg border border-surface-border focus:border-brand focus:outline-none text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 rounded-full bg-brand hover:bg-brand-hover text-white font-bold text-sm transition disabled:opacity-50"
            >
              {submitting
                ? 'Please wait...'
                : mode === 'login'
                ? 'Sign in'
                : 'Sign up'}
            </button>
          </form>

          <div className="mt-5 pt-4 border-t border-surface-border text-center">
            <button
              type="button"
              onClick={fillDemoCredentials}
              className="text-xs text-brand hover:underline font-medium"
            >
              Use seeded demo credentials (demo@xclone.dev / password123)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
