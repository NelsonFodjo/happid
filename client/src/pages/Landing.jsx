import { useAuth0 } from '@auth0/auth0-react';
import { Calendar, Bell, Users, Gift } from 'lucide-react';

export default function Landing() {
  const { loginWithRedirect } = useAuth0();

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="flex items-center justify-between px-6 md:px-12 py-5 border-b border-gray-100">
        <span className="text-2xl font-bold text-primary tracking-tight">HAPPID</span>
        <button onClick={() => loginWithRedirect()} className="btn-primary">
          Sign In with Google
        </button>
      </header>

      {/* Hero */}
      <section className="text-center px-6 pt-20 pb-16 max-w-3xl mx-auto">
        <div className="text-7xl mb-6 select-none">🎂</div>
        <h1 className="text-5xl font-bold text-gray-900 leading-tight mb-4">
          Never miss a birthday again.
        </h1>
        <p className="text-lg text-gray-500 mb-10 max-w-xl mx-auto">
          Create birthday communities for your WhatsApp groups, families, and teams.
          Sync everyone's birthdays to Google Calendar automatically.
        </p>
        <div className="flex gap-4 justify-center flex-wrap">
          <button onClick={() => loginWithRedirect()} className="btn-primary text-base px-8 py-3">
            Get Started — It's Free
          </button>
          <button
            onClick={() => loginWithRedirect({ appState: { returnTo: '/dashboard' } })}
            className="btn-secondary text-base px-8 py-3"
          >
            Join a Community
          </button>
        </div>
      </section>

      {/* How it works */}
      <section className="bg-gray-50 py-20 px-6">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">How it works</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { emoji: '🎉', step: '1. Create', desc: 'Create a birthday community for your group in seconds.' },
              { emoji: '🔗', step: '2. Share', desc: 'Share the invite link or QR code with your group members.' },
              { emoji: '🎊', step: '3. Celebrate', desc: 'Everyone's birthdays land on your Google Calendar automatically.' },
            ].map(item => (
              <div key={item.step} className="card text-center hover:shadow-md transition-shadow">
                <div className="text-5xl mb-4">{item.emoji}</div>
                <h3 className="text-xl font-bold mb-2 text-gray-800">{item.step}</h3>
                <p className="text-gray-500 text-sm">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-4xl mx-auto px-6 py-20">
        <h2 className="text-3xl font-bold text-center mb-12">Everything you need</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {[
            {
              icon: <Calendar size={22} />,
              title: 'Google Calendar Sync',
              desc: 'Approved birthdays automatically appear in your Google Calendar as yearly all-day events.',
            },
            {
              icon: <Bell size={22} />,
              title: 'Smart Notifications',
              desc: 'Email and push reminders before every birthday. Consolidated — never duplicated across communities.',
            },
            {
              icon: <Users size={22} />,
              title: 'Admin Approval Flow',
              desc: 'Admins review and approve member submissions before birthdays go live to the community.',
            },
            {
              icon: <Gift size={22} />,
              title: 'Wishlists',
              desc: 'Members share their wishlists so you always know exactly what to gift.',
            },
          ].map(f => (
            <div key={f.title} className="card flex gap-4 hover:shadow-md transition-shadow">
              <div className="text-primary mt-0.5 shrink-0">{f.icon}</div>
              <div>
                <h3 className="font-semibold mb-1">{f.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-primary py-16 px-6 text-center text-white">
        <h2 className="text-3xl font-bold mb-4">Ready to never miss a birthday?</h2>
        <p className="text-red-200 mb-8">Free to use. No credit card required.</p>
        <button
          onClick={() => loginWithRedirect()}
          className="bg-white text-primary font-bold px-8 py-3 rounded-xl hover:bg-red-50 transition-colors"
        >
          Get Started with Google
        </button>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 py-8 text-center text-gray-400 text-sm">
        © {new Date().getFullYear()} Happid · Help · Privacy Policy · Terms
      </footer>
    </div>
  );
}
