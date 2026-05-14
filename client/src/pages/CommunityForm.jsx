import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useAuth0 } from '@auth0/auth0-react';
import { CheckCircle, AlertCircle } from 'lucide-react';
import api from '../utils/api';

export default function CommunityForm() {
  const { inviteCode } = useParams();
  const { loginWithRedirect } = useAuth0();
  const [community, setCommunity] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    name: '',
    birthday: '',
    wishlist: '',
    email: '',
    profile_photo: '',
  });

  useEffect(() => {
    api.get(`/api/communities/invite/${inviteCode}`)
      .then(({ data }) => setCommunity(data))
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [inviteCode]);

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post(`/api/members/join/${inviteCode}`, form);
      setSubmitted(true);
    } catch (err) {
      alert(err.response?.data?.error || 'Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center"><div className="spinner" /></div>;
  }

  if (notFound) {
    return (
      <div className="min-h-screen flex items-center justify-center text-center px-4">
        <div>
          <AlertCircle size={48} className="text-red-400 mx-auto mb-4" />
          <h1 className="text-2xl font-bold mb-2">Invalid invite link</h1>
          <p className="text-gray-500">This community invite link doesn't exist or has expired.</p>
        </div>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="card w-full max-w-md text-center">
          <CheckCircle size={52} className="text-green-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold mb-2">You're in the queue! 🎉</h1>
          <p className="text-gray-500 mb-6">
            Your birthday info has been submitted to{' '}
            <strong className="text-gray-800">{community.name}</strong>. The admin
            will review and approve your request shortly.
          </p>
          <button
            onClick={() => loginWithRedirect({ appState: { returnTo: '/dashboard' } })}
            className="btn-primary w-full"
          >
            Sign in to view the community calendar
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4 py-12">
      <div className="card w-full max-w-md">
        <div className="text-center mb-6">
          <div className="text-5xl mb-3">🎂</div>
          <h1 className="text-xl font-bold">
            Join <span className="text-primary">{community.name}</span>
          </h1>
          {community.description && (
            <p className="text-gray-500 text-sm mt-1">{community.description}</p>
          )}
          <p className="text-xs text-gray-400 mt-3">
            No account needed — just fill in your details below.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Full Name *</label>
            <input
              className="input"
              required
              placeholder="Your full name"
              value={form.name}
              onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
            />
          </div>
          <div>
            <label className="label">Birthday *</label>
            <input
              className="input"
              type="date"
              required
              value={form.birthday}
              onChange={e => setForm(f => ({ ...f, birthday: e.target.value }))}
            />
          </div>
          <div>
            <label className="label">Email (optional)</label>
            <input
              className="input"
              type="email"
              placeholder="your@email.com — for birthday reminders"
              value={form.email}
              onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
            />
          </div>
          <div>
            <label className="label">Profile Photo URL (optional)</label>
            <input
              className="input"
              type="url"
              placeholder="https://example.com/photo.jpg"
              value={form.profile_photo}
              onChange={e => setForm(f => ({ ...f, profile_photo: e.target.value }))}
            />
          </div>
          <div>
            <label className="label">Wishlist (optional)</label>
            <textarea
              className="input resize-none"
              rows={3}
              placeholder="What would you love as a birthday gift?"
              value={form.wishlist}
              onChange={e => setForm(f => ({ ...f, wishlist: e.target.value }))}
            />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="submit" disabled={submitting} className="btn-primary flex-1">
              {submitting ? 'Submitting...' : 'Submit'}
            </button>
            <button
              type="button"
              onClick={() => window.history.back()}
              className="btn-secondary flex-1"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
