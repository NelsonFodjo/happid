import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth0 } from '@auth0/auth0-react';
import { ArrowLeft, Copy, QrCode, Trash2, LogOut } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import api, { setAuthToken } from '../utils/api';
import BirthdayCalendar from '../components/BirthdayCalendar';
import UpcomingBirthdays from '../components/UpcomingBirthdays';
import PendingApprovals from '../components/PendingApprovals';
import MemberCard from '../components/MemberCard';

function QRModal({ community, onClose }) {
  const inviteLink = `${window.location.origin}/join/${community.invite_link}`;
  return (
    <div
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div className="card text-center max-w-xs w-full" onClick={e => e.stopPropagation()}>
        <h2 className="font-bold mb-1">Scan to join</h2>
        <p className="text-gray-500 text-sm mb-4">{community.name}</p>
        <QRCodeSVG value={inviteLink} size={200} className="mx-auto" />
        <p className="text-xs text-gray-400 mt-3 break-all">{inviteLink}</p>
        <button onClick={onClose} className="btn-secondary w-full mt-4">Close</button>
      </div>
    </div>
  );
}

export default function CommunityView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getAccessTokenSilently } = useAuth0();
  const [community, setCommunity] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('calendar');
  const [copied, setCopied] = useState(false);
  const [showQR, setShowQR] = useState(false);

  async function load() {
    try {
      const token = await getAccessTokenSilently();
      setAuthToken(token);
      const { data } = await api.get(`/api/communities/${id}`);
      setCommunity(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, [id]);

  function copyLink() {
    const link = `${window.location.origin}/join/${community.invite_link}`;
    navigator.clipboard.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function handleApprove(memberId) {
    await api.put(`/api/members/${memberId}/approve`);
    load();
  }

  async function handleReject(memberId) {
    await api.put(`/api/members/${memberId}/reject`);
    load();
  }

  async function handleRemove(memberId) {
    if (!confirm('Remove this member from the community?')) return;
    await api.delete(`/api/members/${memberId}`);
    load();
  }

  async function handleDeleteCommunity() {
    if (!confirm(`Delete "${community.name}"? This will remove all members and unsync all birthdays. This cannot be undone.`)) return;
    await api.delete(`/api/communities/${id}`);
    navigate('/dashboard');
  }

  async function handleLeave() {
    if (!confirm('Leave this community? You can rejoin later with the invite link.')) return;
    await api.delete(`/api/members/leave/${id}`);
    navigate('/dashboard');
  }

  if (loading) {
    return <div className="flex justify-center py-24"><div className="spinner" /></div>;
  }
  if (!community) {
    return (
      <div className="page-container text-center py-24">
        <p className="text-gray-500">Community not found or access denied.</p>
        <button onClick={() => navigate('/dashboard')} className="btn-primary mt-4">Back to Dashboard</button>
      </div>
    );
  }

  const isAdmin = community.admin_user_id === community.currentUserId;
  const approved = (community.community_members || []).filter(m => m.status === 'approved');
  const pending = (community.community_members || []).filter(m => m.status === 'pending');

  const tabs = ['calendar', 'members', ...(isAdmin ? ['approvals'] : [])];

  return (
    <div className="page-container">
      {showQR && <QRModal community={community} onClose={() => setShowQR(false)} />}

      {/* Header */}
      <div className="flex items-start gap-3 mb-6">
        <button onClick={() => navigate('/dashboard')} className="btn-ghost mt-0.5 p-1.5">
          <ArrowLeft size={20} />
        </button>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-2xl font-bold">{community.name}</h1>
            {isAdmin && (
              <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full font-medium">
                Admin
              </span>
            )}
          </div>
          {community.description && (
            <p className="text-gray-500 text-sm mt-1">{community.description}</p>
          )}
          <p className="text-sm text-gray-400 mt-1">{approved.length} members</p>
        </div>
        <div className="flex gap-2 shrink-0">
          <button onClick={copyLink} className="btn-secondary flex items-center gap-1.5 text-sm px-3 py-2">
            <Copy size={14} /> {copied ? 'Copied!' : 'Copy Link'}
          </button>
          <button onClick={() => setShowQR(true)} className="btn-secondary flex items-center gap-1.5 text-sm px-3 py-2">
            <QrCode size={14} /> QR
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200 mb-6 gap-1">
        {tabs.map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2.5 text-sm capitalize transition-colors ${
              activeTab === tab ? 'tab-active' : 'tab-inactive'
            }`}
          >
            {tab}
            {tab === 'approvals' && pending.length > 0 && (
              <span className="ml-1.5 bg-primary text-white text-xs rounded-full px-1.5 py-0.5">
                {pending.length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Calendar Tab */}
      {activeTab === 'calendar' && (
        <div className="space-y-6">
          <BirthdayCalendar members={approved} />
          <UpcomingBirthdays members={approved} />
        </div>
      )}

      {/* Members Tab */}
      {activeTab === 'members' && (
        <div>
          {approved.length === 0 ? (
            <p className="text-center text-gray-400 py-12">No approved members yet.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              {approved.map(m => (
                <MemberCard
                  key={m.id}
                  member={m}
                  isAdmin={isAdmin}
                  onRemove={() => handleRemove(m.id)}
                />
              ))}
            </div>
          )}
          <div className="pt-4 border-t border-gray-100">
            {isAdmin ? (
              <button
                onClick={handleDeleteCommunity}
                className="flex items-center gap-2 text-red-600 border border-red-200 px-4 py-2 rounded-xl text-sm hover:bg-red-50 transition-colors"
              >
                <Trash2 size={15} /> Delete Community
              </button>
            ) : (
              <button
                onClick={handleLeave}
                className="flex items-center gap-2 text-red-600 border border-red-200 px-4 py-2 rounded-xl text-sm hover:bg-red-50 transition-colors"
              >
                <LogOut size={15} /> Leave Community
              </button>
            )}
          </div>
        </div>
      )}

      {/* Approvals Tab (admin only) */}
      {activeTab === 'approvals' && isAdmin && (
        <PendingApprovals
          members={pending}
          onApprove={handleApprove}
          onReject={handleReject}
        />
      )}
    </div>
  );
}
