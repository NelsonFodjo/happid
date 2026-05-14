import { useState } from 'react';
import {
  format, startOfMonth, endOfMonth, eachDayOfInterval,
  getDay, isSameDay, addMonths, subMonths,
} from 'date-fns';
import { ChevronLeft, ChevronRight } from 'lucide-react';

function getMemberBirthday(m) {
  return m.users?.birthday || m.guest_birthday;
}
function getMemberName(m) {
  return m.users?.name || m.guest_name || 'Unknown';
}

function hasBirthdayOnDay(member, day) {
  const bd = getMemberBirthday(member);
  if (!bd) return false;
  const date = new Date(bd);
  return date.getUTCMonth() === day.getMonth() && date.getUTCDate() === day.getDate();
}

export default function BirthdayCalendar({ members }) {
  const [month, setMonth] = useState(new Date());
  const start = startOfMonth(month);
  const end = endOfMonth(month);
  const days = eachDayOfInterval({ start, end });
  const offset = getDay(start);
  const today = new Date();

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={() => setMonth(m => subMonths(m, 1))}
          className="btn-ghost p-1.5"
        >
          <ChevronLeft size={18} />
        </button>
        <h2 className="font-bold text-base">{format(month, 'MMMM yyyy')}</h2>
        <button
          onClick={() => setMonth(m => addMonths(m, 1))}
          className="btn-ghost p-1.5"
        >
          <ChevronRight size={18} />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
          <div key={d} className="text-center text-xs font-medium text-gray-400 py-1">
            {d}
          </div>
        ))}

        {Array.from({ length: offset }).map((_, i) => (
          <div key={`empty-${i}`} />
        ))}

        {days.map(day => {
          const birthdays = members.filter(m => hasBirthdayOnDay(m, day));
          const isToday = isSameDay(day, today);

          return (
            <div
              key={day.toISOString()}
              className={`relative min-h-[2.5rem] flex flex-col items-center justify-start pt-1 rounded-lg text-center
                ${isToday ? 'bg-primary/10 ring-1 ring-primary/30' : ''}
                ${birthdays.length > 0 && !isToday ? 'bg-red-50' : ''}
              `}
              title={birthdays.map(getMemberName).join(', ')}
            >
              <span className={`text-xs font-medium leading-none ${isToday ? 'text-primary font-bold' : 'text-gray-700'}`}>
                {format(day, 'd')}
              </span>
              {birthdays.length > 0 && (
                <span className="text-sm leading-none mt-0.5" title={birthdays.map(getMemberName).join(', ')}>
                  🎂
                </span>
              )}
              {birthdays.length > 1 && (
                <span className="text-[9px] text-primary font-semibold">×{birthdays.length}</span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
