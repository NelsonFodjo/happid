import { UserMinus } from 'lucide-react';
import { format } from 'date-fns';

export default function MemberCard({ member, isAdmin, onRemove }) {
  const name     = member.users?.name     || member.guest_name     || 'Unknown';
  const birthday = member.users?.birthday || member.guest_birthday;
  const photo    = member.users?.profile_photo || member.guest_photo;
  const wishlist = member.users?.wishlist  || member.guest_wishlist;

  return (
    <div className="card flex items-start gap-3">
      {photo ? (
        <img src={photo} alt={name} className="w-12 h-12 rounded-full object-cover shrink-0" />
      ) : (
        <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center text-primary font-bold text-lg shrink-0">
          {name.charAt(0)}
        </div>
      )}

      <div className="flex-1 min-w-0">
        <p className="font-bold">{name}</p>
        {birthday && (
          <p className="text-sm text-gray-500">
            🎂 {format(new Date(birthday), 'MMMM d')}
          </p>
        )}
        {wishlist && (
          <p className="text-sm text-gray-400 mt-0.5 line-clamp-2">🎁 {wishlist}</p>
        )}
      </div>

      {isAdmin && (
        <button
          onClick={onRemove}
          title="Remove member"
          className="text-gray-300 hover:text-red-400 transition-colors p-1 shrink-0"
        >
          <UserMinus size={16} />
        </button>
      )}
    </div>
  );
}
