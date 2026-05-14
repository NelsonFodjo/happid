import { useState, useEffect } from 'react';
import { useAuth0 } from '@auth0/auth0-react';
import api, { setAuthToken } from '../utils/api';

export default function Settings() {
  const { logout, getAccessTokenSilently } = useAuth0();
  const [syncSettings, setSyncSettings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);

  async function load() {
    const token = await getAccessTokenSilently();
    setAuthToken(token);
    const { data } = await api.get('/api/calendar/settings');
    setSyncSettings(data);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function toggleSync(communityId, enabled) {
    setSyncSettings(prev =>
      prev.map(s => s.community_id === communityId ? { ...s, sync_enabled: enabled } : s)
    );
    try {
      await api.put(`/api/calendar/settings/${communityId}`, { sync_enabled: enabled });
    } catch (err) {
      console.error(err);
      setSyncSettings(prev =>
        prev.map(s => s.community_id === communityId ? { ...s, sync_enabled: !enabled } : s)
      );
    }
  }

  async function deleteAccount() {
    if (!confirm(
      'Delete your account? This will remove all your data, leave all communities, and unsync your birthday from all Google Calendars. This cannot be undone.'
    )) return;
    setDeleting(true);
    try {
      await api.delete('/api/users/me');
      logout({ logoutParams: { returnTo: window.location.origin } });
    } catch (err) {
      console.error(err);
      setDeleting(false);
    }
  }

  return (
    <div className="page-container max-w-2xl">
      <h1 className="text-2xl font-bold mb-6">Settings</h1>

      {/* Google Calendar Sync */}
      <section className="card mb-6">
        <h2 className="font-semibold mb-1">Google Calendar Sync</h2>
        <p className="text-sm text-gray-500 mb-4">
          Toggle which communities sync birthdays to your Google Calendar.
        </p>
        {loading ? (
          <div className="flex justify-center py-4"><div className="spinner" /></div>
        ) : syncSettings.length === 0 ? (
          <p className="text-gray-400 text-sm">No communities to configure yet.</p>
        ) : (
          <div className="space-y-3">
            {syncSettings.map(s => (
              <div key={s.community_id} className="flex items-center justify-between py-1">
                <span className="text-sm font-medium">{s.communities?.name}</span>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    className="sr-only peer"
                    checked={s.sync_enabled}
                    onChange={e => toggleSync(s.community_id, e.target.checked)}
                  />
                  <div className="w-11 h-6 bg-gray-200 rounded-full peer
                    peer-focus:ring-2 peer-focus:ring-primary
                    peer-checked:bg-primary
                    after:content-[''] after:absolute after:top-[2px] after:left-[2px]
                    after:bg-white after:rounded-full after:h-5 after:w-5
                    after:transition-all peer-checked:after:translate-x-full" />
                </label>
              </div>
            ))}
          </div>
        )}
        <p className="text-xs text-gray-400 mt-4">
          Note: Google Calendar sync requires granting calendar access when prompted by Auth0.
        </p>
      </section>

      {/* Notification Preferences (placeholder) */}
      <section className="card mb-6">
        <h2 className="font-semibold mb-1">Notifications</h2>
        <p className="text-sm text-gray-500">
          Email and push notification preferences will be available in a future update.
        </p>
      </section>

      {/* Danger Zone */}
      <section className="card border border-red-200">
        <h2 className="font-semibold text-red-700 mb-1">Danger Zone</h2>
        <p className="text-sm text-gray-500 mb-4">
          Deleting your account permanently removes all your data and unsyncs your birthday
          from every community member's Google Calendar.
        </p>
        <button
          onClick={deleteAccount}
          disabled={deleting}
          className="bg-red-600 text-white px-4 py-2 rounded-xl text-sm font-medium
                     hover:bg-red-700 active:scale-95 transition-all
                     disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {deleting ? 'Deleting account...' : 'Delete My Account'}
        </button>
      </section>
    </div>
  );
}
