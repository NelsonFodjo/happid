import { Check, X } from 'lucide-react';
import { format } from 'date-fns';

export default function PendingApprovals({ members, onApprove, onReject }) {
  if (members.length === 0) {
    return (
      <div className="card text-center text-gray-400 text-sm py-10">
        No pending approvals. 👍
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {members.map(m => {
        const name     = m.users?.name     || m.guest_name     || 'Unknown';
        const birthday = m.users?.birthday || m.guest_birthday;
        const photo    = m.users?.profile_photo || m.guest_photo;
        const wishlist = m.users?.wishlist  || m.guest_wishlist;
        const email    = m.users?.email    || m.guest_email;

        return (
          <div key={m.id} className="card flex items-start gap-4">
            {photo ? (
              <img src={photo} alt={name} className="w-12 h-12 rounded-full object-cover shrink-0" />
            ) : (
              <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center text-primary font-bold shrink-0">
                {name.charAt(0)}
              </div>
            )}

            <div className="flex-1 min-w-0">
              <p className="font-bold text-base">{name}</p>
              {email && <p className="text-xs text-gray-400">{email}</p>}
              {birthday && (
                <p className="text-sm text-gray-600 mt-0.5">
                  🎂 {format(new Date(birthday), 'MMMM d')}
                </p>
              )}
              {wishlist && (
                <p className="text-sm text-gray-500 mt-1">🎁 {wishlist}</p>
              )}
            </div>

            <div className="flex gap-2 shrink-0">
              <button
                onClick={() => onApprove(m.id)}
                title="Approve"
                className="p-2 bg-green-100 text-green-700 rounded-xl hover:bg-green-200 transition-colors active:scale-95"
              >
                <Check size={17} />
              </button>
              <button
                onClick={() => onReject(m.id)}
                title="Reject"
                className="p-2 bg-red-100 text-red-700 rounded-xl hover:bg-red-200 transition-colors active:scale-95"
              >
                <X size={17} />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
