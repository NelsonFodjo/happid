import { Link, useLocation } from 'react-router-dom';
import { useAuth0 } from '@auth0/auth0-react';
import { LayoutDashboard, User, Settings, LogOut } from 'lucide-react';

export default function Navbar() {
  const { user, logout } = useAuth0();
  const { pathname } = useLocation();

  const links = [
    { to: '/dashboard', icon: <LayoutDashboard size={19} />, label: 'Dashboard' },
    { to: '/profile', icon: <User size={19} />, label: 'Profile' },
    { to: '/settings', icon: <Settings size={19} />, label: 'Settings' },
  ];

  return (
    <nav className="bg-white border-b border-gray-100 sticky top-0 z-40 shadow-sm">
      <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link to="/dashboard" className="text-xl font-bold text-primary tracking-tight select-none">
          HAPPID
        </Link>

        <div className="flex items-center gap-1">
          {links.map(link => (
            <Link
              key={link.to}
              to={link.to}
              title={link.label}
              className={`p-2 rounded-xl transition-colors ${
                pathname === link.to
                  ? 'bg-red-50 text-primary'
                  : 'text-gray-400 hover:text-gray-700 hover:bg-gray-50'
              }`}
            >
              {link.icon}
            </Link>
          ))}

          {user?.picture ? (
            <img
              src={user.picture}
              alt={user.name}
              className="w-8 h-8 rounded-full object-cover ml-2 ring-2 ring-gray-100"
            />
          ) : (
            <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-bold ml-2">
              {user?.name?.charAt(0)}
            </div>
          )}

          <button
            onClick={() => logout({ logoutParams: { returnTo: window.location.origin } })}
            title="Log out"
            className="p-2 text-gray-400 hover:text-gray-700 hover:bg-gray-50 rounded-xl transition-colors ml-1"
          >
            <LogOut size={17} />
          </button>
        </div>
      </div>
    </nav>
  );
}
