import { BrowserRouter, Navigate, Route, Routes, Link } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import { NetworkProvider } from './context/NetworkContext.jsx';
import Layout from './components/Layout.jsx';
import { ErrorMessage, Loading } from './components/ui.jsx';
import AuthPage from './pages/AuthPage.jsx';
import FeedPage from './pages/FeedPage.jsx';
import PeoplePage from './pages/PeoplePage.jsx';
import ConnectionsPage from './pages/ConnectionsPage.jsx';
import RequestsPage from './pages/RequestsPage.jsx';
import NotificationsPage from './pages/NotificationsPage.jsx';
import ProfilePage from './pages/ProfilePage.jsx';

function ProtectedLayout() {
  const { token, user, account, retryAccount, logout } = useAuth();
  if (!token) return <Navigate to="/login" replace />;
  if (!user) return <main className="mx-auto mt-20 max-w-md px-4">
    <div className="panel space-y-4 p-6">
      {account.loading ? <Loading label="Loading your account…" /> : <>
        <ErrorMessage message={account.error || 'Could not load your account.'} />
        <div className="flex gap-3"><button className="btn-primary" onClick={retryAccount}>Retry</button><button className="btn-secondary" onClick={logout}>Sign out</button></div>
      </>}
    </div>
  </main>;
  return <NetworkProvider key={user.id}><Layout /></NetworkProvider>;
}

function NotFound() {
  return <div className="panel p-10 text-center"><h1 className="page-title">Page not found</h1><Link to="/feed" className="btn-primary mt-5">Back to feed</Link></div>;
}

export default function App() {
  return <BrowserRouter>
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<AuthPage key="login" mode="login" />} />
        <Route path="/signup" element={<AuthPage key="signup" mode="signup" />} />
        <Route element={<ProtectedLayout />}>
          <Route index element={<Navigate to="/feed" replace />} />
          <Route path="feed" element={<FeedPage />} />
          <Route path="people" element={<PeoplePage />} />
          <Route path="connections" element={<ConnectionsPage />} />
          <Route path="requests" element={<RequestsPage />} />
          <Route path="notifications" element={<NotificationsPage />} />
          <Route path="profile/:userId" element={<ProfilePage />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </AuthProvider>
  </BrowserRouter>;
}
