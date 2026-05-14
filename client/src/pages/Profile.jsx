import { useState, useEffect } from 'react';
import { useAuth0 } from '@auth0/auth0-react';
import { Edit2, Save, X } from 'lucide-react';
import { format } from 'date-fns';
import api, { setAuthToken } from '../utils/api';

export default function Profile() {
  const { user, getAccessTokenSilently } = useAuth0();
  const [profile, setProfile] = useState(null);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ birthday: '', wishlist: '', profile_photo: '' });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  async function load() {
    const token = await getAccessTokenSilently();
    setAuthToken(token);
    const { data } = await api.get('/api/users/me');
    setProfile(data);
    setForm({
      birthday: data.birthday || '',
      wishlist: data.wishlist || '',
      profile_photo: data.profile_photo || '',
    });
  }

  useEffect(() => { load(); }, []);

  async function save() {
    setSaving(true);
    try {
      const { data } = await api.put('/api/users/me', form);
      setProfile(data);
      setEditing(false);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  }

  if (!profile) {
    return <div className="flex justify-center py-24"><div className="spinner" /></div>;
  }

  const photo = profile.profile_photo || user?.picture;

  return (
    <div className="page-container max-w-2xl">
      <h1 className="text-2xl font-bold mb-6">My Profile</h1>

      <div className="card mb-6">
        <div className="flex items-center gap-4 mb-6">
          {photo ? (
            <img src={photo} alt="Profile" className="w-16 h-16 rounded-full object-cover ring-2 ring-primary/20" />
          ) : (
            <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center text-primary text-2xl font-bold">
              {profile.name.charAt(0)}
            </div>
          )}
          <div className="flex-1">
            <h2 className="text-xl font-bold">{profile.name}</h2>
            <p className="text-gray-500 text-sm">{profile.email}</p>
          </div>
          <button
            onClick={() => { setEditing(e => !e); }}
            className="btn-ghost p-2"
            title={editing ? 'Cancel editing' : 'Edit profile'}
          >
            {editing ? <X size={18} /> : <Edit2 size={18} />}
          </button>
        </div>

        {editing ? (
          <div className="space-y-4">
            <div>
              <label className="label">Birthday</label>
              <input
                className="input"
                type="date"
                value={form.birthday}
                onChange={e => setForm(f => ({ ...f, birthday: e.target.value }))}
              />
            </div>
            <div>
              <label className="label">Profile Photo URL</label>
              <input
                className="input"
                type="url"
                placeholder="https://example.com/photo.jpg"
                value={form.profile_photo}
                onChange={e => setForm(f => ({ ...f, profile_photo: e.target.value }))}
              />
            </div>
            <div>
              <label className="label">Wishlist</label>
              <textarea
                className="input resize-none"
                rows={3}
                placeholder="What would you love as a birthday gift?"
                value={form.wishlist}
                onChange={e => setForm(f => ({ ...f, wishlist: e.target.value }))}
              />
            </div>
            <div className="flex gap-3 pt-1">
              <button onClick={save} disabled={saving} className="btn-primary flex items-center gap-2">
                <Save size={16} /> {saving ? 'Saving...' : 'Save Changes'}
              </button>
              <button onClick={() => setEditing(false)} className="btn-secondary">Cancel</button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {saved && (
              <div className="bg-green-50 border border-green-200 text-green-700 rounded-xl px-4 py-2 text-sm">
                Profile saved successfully!
              </div>
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">Birthday</p>
                <p className="font-medium">
                  {profile.birthday
                    ? format(new Date(profile.birthday), 'MMMM d')
                    : <span className="text-gray-400">Not set</span>}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">Wishlist</p>
                <p className="font-medium">
                  {profile.wishlist || <span className="text-gray-400">Not set</span>}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="card">
        <p className="text-xs text-gray-400 uppercase tracking-wide mb-3">Account Info</p>
        <div className="space-y-2 text-sm text-gray-600">
          <p><span className="font-medium">Email:</span> {profile.email}</p>
          <p>
            <span className="font-medium">Member since:</span>{' '}
            {format(new Date(profile.created_at), 'MMMM d, yyyy')}
          </p>
        </div>
      </div>
    </div>
  );
}
