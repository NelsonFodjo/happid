import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth0 } from '@auth0/auth0-react';
import { Plus, Users, ShieldCheck } from 'lucide-react';
import api, { setAuthToken } from '../utils/api';
import CommunityCard from '../components/CommunityCard';

function CreateModal({ onClose, onCreate }) {
  const [form, setForm] = useState({ name: '', description: '' });
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      await onCreate(form);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="card w-full max-w-md">
        <h2 className="text-xl font-bold mb-5">Create a Community</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Community Name *</label>
            <input
              className="input"
              required
              placeholder="e.g., Family, Work Team, Football Club"
              value={form.name}
              onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
            />
          </div>
          <div>
            <label className="label">Description (optional)</label>
            <input
              className="input"
              placeholder="A short description"
              value={form.description}
              onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
            />
          </div>
          <div className="flex gap-3 pt-1">
            <button type="submit" disabled={loading} className="btn-primary flex-1">
              {loading ? 'Creating...' : 'Create Community'}
            </button>
            <button type="button" onClick={onClose} className="btn-secondary flex-1">
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [communities, setCommunities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const { getAccessTokenSilently } = useAuth0();
  const navigate = useNavigate();

  async function load() {
    try {
      const token = await getAccessTokenSilently();
      setAuthToken(token);
      const { data } = await api.get('/api/communities');
      setCommunities(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  async function handleCreate(form) {
    const { data } = await api.post('/api/communities', form);
    setShowCreate(false);
    navigate(`/community/${data.id}`);
  }

  const adminCommunities = communities.filter(c => c.role === 'admin');
  const memberCommunities = communities.filter(c => c.role === 'member');

  if (loading) {
    return <div className="flex justify-center py-24"><div className="spinner" /></div>;
  }

  return (
    <div className="page-container">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold">My Communities</h1>
        <button onClick={() => setShowCreate(true)} className="btn-primary flex items-center gap-2">
          <Plus size={18} /> Create
        </button>
      </div>

      {showCreate && (
        <CreateModal onClose={() => setShowCreate(false)} onCreate={handleCreate} />
      )}

      {communities.length === 0 ? (
        <div className="text-center py-24">
          <div className="text-6xl mb-4">🎂</div>
          <h2 className="text-xl font-semibold mb-2">No communities yet</h2>
          <p className="text-gray-500 mb-6">Create one or ask someone to share an invite link with you.</p>
          <button onClick={() => setShowCreate(true)} className="btn-primary">
            Create your first community
          </button>
        </div>
      ) : (
        <div className="space-y-8">
          {adminCommunities.length > 0 && (
            <section>
              <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3 flex items-center gap-2">
                <ShieldCheck size={16} /> Communities I Admin
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {adminCommunities.map(c => (
                  <CommunityCard key={c.id} community={c} onClick={() => navigate(`/community/${c.id}`)} />
                ))}
              </div>
            </section>
          )}
          {memberCommunities.length > 0 && (
            <section>
              <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3 flex items-center gap-2">
                <Users size={16} /> Communities I'm In
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {memberCommunities.map(c => (
                  <CommunityCard key={c.id} community={c} onClick={() => navigate(`/community/${c.id}`)} />
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
