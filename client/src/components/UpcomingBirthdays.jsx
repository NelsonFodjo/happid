import { format, isBefore } from 'date-fns';

function getMemberBirthday(m) { return m.users?.birthday || m.guest_birthday; }
function getMemberName(m)     { return m.users?.name || m.guest_name || 'Unknown'; }
function getMemberPhoto(m)    { return m.users?.profile_photo || m.guest_photo; }
function getMemberWishlist(m) { return m.users?.wishlist || m.guest_wishlist; }

function getNextBirthday(birthdayStr) {
  if (!birthdayStr) return null;
  const bd = new Date(birthdayStr);
  const now = new Date();
  const next = new Date(now.getFullYear(), bd.getUTCMonth(), bd.getUTCDate());
  if (isBefore(next, now)) next.setFullYear(now.getFullYear() + 1);
  return next;
}

function getDaysUntil(date) {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  return Math.floor((date - now) / 86400000);
}

function proximityLabel(days) {
  if (days === 0) return '🎉 Today!';
  if (days === 1) return 'Tomorrow';
  if (days <= 7)  return `In ${days} days`;
  return `In ${days} days`;
}

export default function UpcomingBirthdays({ members }) {
  const upcoming = members
    .map(m => {
      const bd = getMemberBirthday(m);
      const next = getNextBirthday(bd);
      const daysUntil = next ? getDaysUntil(next) : Infinity;
      return { m, next, daysUntil };
    })
    .filter(({ daysUntil }) => daysUntil <= 60)
    .sort((a, b) => a.daysUntil - b.daysUntil);

  if (upcoming.length === 0) {
    return (
      <div className="card text-center text-gray-400 text-sm py-10">
        No birthdays in the next 60 days. 🎈
      </div>
    );
  }

  return (
    <div className="card">
      <h2 className="font-bold mb-4">Upcoming Birthdays</h2>
      <div className="space-y-4">
        {upcoming.map(({ m, next, daysUntil }) => {
          const name = getMemberName(m);
          const photo = getMemberPhoto(m);
          const wishlist = getMemberWishlist(m);
          const isToday = daysUntil === 0;

          return (
            <div key={m.id} className={`flex items-center gap-3 ${isToday ? 'bg-red-50 -mx-2 px-2 py-2 rounded-xl' : ''}`}>
              {photo ? (
                <img src={photo} alt={name} className="w-10 h-10 rounded-full object-cover shrink-0" />
              ) : (
                <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center text-primary font-bold text-sm shrink-0">
                  {name.charAt(0)}
                </div>
              )}
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm">{name}</p>
                <p className="text-xs text-gray-400">
                  {format(next, 'MMMM d')} · {proximityLabel(daysUntil)}
                </p>
                {wishlist && (
                  <p className="text-xs text-gray-400 truncate mt-0.5">🎁 {wishlist}</p>
                )}
              </div>
              {isToday && <span className="text-2xl shrink-0">🎂</span>}
            </div>
          );
        })}
      </div>
    </div>
  );
}
