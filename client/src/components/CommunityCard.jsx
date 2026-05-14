import { Users, ShieldCheck } from 'lucide-react';

export default function CommunityCard({ community, onClick }) {
  return (
    <div
      onClick={onClick}
      className="card cursor-pointer hover:shadow-md hover:border-primary/20 transition-all active:scale-[0.98]"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1 min-w-0">
          <h3 className="font-bold text-lg leading-tight truncate">{community.name}</h3>
          {community.description && (
            <p className="text-gray-500 text-sm mt-0.5 line-clamp-2">{community.description}</p>
          )}
        </div>
        {community.role === 'admin' && (
          <span className="flex items-center gap-1 text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full font-medium ml-2 shrink-0">
            <ShieldCheck size={11} /> Admin
          </span>
        )}
      </div>
      <div className="flex items-center gap-1.5 text-sm text-gray-400">
        <Users size={14} />
        <span>{community.memberCount ?? 0} member{community.memberCount !== 1 ? 's' : ''}</span>
      </div>
    </div>
  );
}
