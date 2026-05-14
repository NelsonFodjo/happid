import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth0 } from '@auth0/auth0-react';
import { useEffect } from 'react';
import Landing from './pages/Landing';
import Dashboard from './pages/Dashboard';
import CommunityView from './pages/CommunityView';
import CommunityForm from './pages/CommunityForm';
import Profile from './pages/Profile';
import Settings from './pages/Settings';
import Navbar from './components/Navbar';
import { setAuthToken } from './utils/api';
import api from './utils/api';

function Spinner() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="spinner" />
    </div>
  );
}

function ProtectedRoute({ children }) {
  const { isAuthenticated, isLoading } = useAuth0();
  if (isLoading) return <Spinner />;
  if (!isAuthenticated) return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  const { isAuthenticated, isLoading, getAccessTokenSilently, user } = useAuth0();

  useEffect(() => {
    if (!isAuthenticated || !user) return;

    getAccessTokenSilently()
      .then(token => {
        setAuthToken(token);
        return api.post('/api/users/sync', {
          name: user.name,
          email: user.email,
          picture: user.picture,
        });
      })
      .catch(console.error);
  }, [isAuthenticated, user]);

  if (isLoading) return <Spinner />;

  return (
    <div className="min-h-screen flex flex-col">
      {isAuthenticated && <Navbar />}
      <main className="flex-1">
        <Routes>
          <Route path="/" element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <Landing />} />
          <Route path="/join/:inviteCode" element={<CommunityForm />} />
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/community/:id" element={<ProtectedRoute><CommunityView /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
          <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}
