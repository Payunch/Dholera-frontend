'use client';

import { useState, useEffect } from 'react';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || '';

export default function AccountPrivacyPage() {
  const [mode, setMode] = useState('signup'); // 'signup' | 'login'
  const [user, setUser] = useState(null);
  const [token, setToken] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  // Form fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [acceptedPrivacy, setAcceptedPrivacy] = useState(false);
  const [dataConsent, setDataConsent] = useState(true);

  useEffect(() => {
    const saved = typeof window !== 'undefined' ? localStorage.getItem('dholera_user_token') : null;
    if (saved) {
      setToken(saved);
      fetchMe(saved);
    }
  }, []);

  async function fetchMe(authToken) {
    try {
      const res = await fetch(`${API_BASE}/api/user-auth/me`, {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (!res.ok) {
        localStorage.removeItem('dholera_user_token');
        setToken('');
        setUser(null);
        return;
      }
      const data = await res.json();
      setUser(data.user);
      setDataConsent(data.user?.data_improvement_consent !== false);
    } catch {
      // Ignore network errors on initial load
    }
  }

  async function handleSignup(e) {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/user-auth/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          phone,
          password,
          accepted_terms: acceptedTerms,
          accepted_privacy: acceptedPrivacy,
          data_improvement_consent: dataConsent,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Signup failed.');
      } else {
        localStorage.setItem('dholera_user_token', data.token);
        setToken(data.token);
        setUser(data.user);
        setMessage('Account created successfully.');
      }
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  async function handleLogin(e) {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/user-auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Login failed.');
      } else {
        localStorage.setItem('dholera_user_token', data.token);
        setToken(data.token);
        setUser(data.user);
        setDataConsent(data.user?.data_improvement_consent !== false);
        setMessage('Signed in.');
      }
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  async function handleToggleConsent() {
    if (!token) return;
    setError('');
    setMessage('');
    const nextValue = !dataConsent;
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/user-auth/consent`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ data_improvement_consent: nextValue }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to update consent.');
      } else {
        setDataConsent(data.user?.data_improvement_consent !== false);
        setUser(data.user);
        setMessage(nextValue ? 'Consent enabled.' : 'Consent withdrawn.');
      }
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  async function handleDeleteAccount() {
    if (!token) return;
    if (!window.confirm('Permanently delete your account and all personal data? This cannot be undone.')) {
      return;
    }
    setError('');
    setMessage('');
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/user-auth/me`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to delete account.');
      } else {
        localStorage.removeItem('dholera_user_token');
        setToken('');
        setUser(null);
        setMessage('Your account and personal data have been permanently deleted.');
      }
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  function handleLogout() {
    localStorage.removeItem('dholera_user_token');
    setToken('');
    setUser(null);
    setMessage('Signed out.');
  }

  return (
    <main className="mx-auto max-w-xl px-4 py-12">
      <h1 className="text-2xl font-bold mb-6">Account &amp; Privacy (DPDP)</h1>

      {message && (
        <div className="mb-4 rounded border border-green-300 bg-green-50 p-3 text-sm text-green-800">
          {message}
        </div>
      )}
      {error && (
        <div className="mb-4 rounded border border-red-300 bg-red-50 p-3 text-sm text-red-800">
          {error}
        </div>
      )}

      {user ? (
        <section className="space-y-6 rounded-lg border p-6">
          <div>
            <h2 className="text-lg font-semibold">Profile</h2>
            <p className="text-sm text-gray-600 mt-1">
              {user.name} &middot; {user.email} &middot; {user.phone}
            </p>
          </div>

          <div className="border-t pt-4">
            <h3 className="font-medium">Data &amp; Privacy Consent</h3>
            <p className="text-sm text-gray-600 mt-1">
              You can withdraw or grant consent for optional service improvement analytics at any time.
            </p>
            <label className="mt-3 flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={dataConsent}
                disabled={loading}
                onChange={handleToggleConsent}
                className="h-4 w-4"
              />
              <span className="text-sm font-medium">
                Allow optional data improvement &amp; personalization
              </span>
            </label>
          </div>

          <div className="border-t pt-4 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleLogout}
              className="rounded border px-4 py-2 text-sm hover:bg-gray-50"
            >
              Sign Out
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={handleDeleteAccount}
              className="rounded bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
            >
              Delete Account &amp; Data
            </button>
          </div>
        </section>
      ) : (
        <section className="rounded-lg border p-6">
          <div className="mb-4 flex gap-4 border-b pb-2 text-sm font-medium">
            <button
              type="button"
              onClick={() => setMode('signup')}
              className={mode === 'signup' ? 'text-blue-600 underline' : 'text-gray-500'}
            >
              Create Account
            </button>
            <button
              type="button"
              onClick={() => setMode('login')}
              className={mode === 'login' ? 'text-blue-600 underline' : 'text-gray-500'}
            >
              Sign In
            </button>
          </div>

          {mode === 'signup' ? (
            <form onSubmit={handleSignup} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded border px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded border px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Mobile Number</label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="10-digit mobile"
                  className="w-full rounded border px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">4-Digit PIN</label>
                <input
                  type="password"
                  required
                  maxLength={4}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded border px-3 py-2 text-sm"
                />
              </div>

              <div className="rounded bg-gray-50 p-3 text-xs text-gray-700 space-y-2">
                <p className="font-semibold">DPDP Consent Notice</p>
                <p>
                  We collect your name, email address, and mobile number to create and secure your
                  account, deliver requested updates, and comply with legal obligations. You may
                  withdraw optional consent or permanently delete your account and personal data at
                  any time from your Account &amp; Privacy settings.
                </p>
              </div>

              <label className="flex items-start gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={acceptedTerms}
                  onChange={(e) => setAcceptedTerms(e.target.checked)}
                  className="mt-1"
                />
                <span>I accept the Terms &amp; Conditions</span>
              </label>

              <label className="flex items-start gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={acceptedPrivacy}
                  onChange={(e) => setAcceptedPrivacy(e.target.checked)}
                  className="mt-1"
                />
                <span>I accept the Privacy Policy</span>
              </label>

              <label className="flex items-start gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={dataConsent}
                  onChange={(e) => setDataConsent(e.target.checked)}
                  className="mt-1"
                />
                <span>Allow optional data improvement &amp; personalization (can be withdrawn anytime)</span>
              </label>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {loading ? 'Creating account...' : 'Create Account'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Email or Mobile</label>
                <input
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  className="w-full rounded border px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">4-Digit PIN</label>
                <input
                  type="password"
                  required
                  maxLength={4}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded border px-3 py-2 text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {loading ? 'Signing in...' : 'Sign In'}
              </button>
            </form>
          )}
        </section>
      )}
    </main>
  );
}
