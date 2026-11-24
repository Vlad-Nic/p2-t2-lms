import { useState } from 'react';
import LoginPage from './features/identity/pages/LoginPage.jsx';
import RegisterPage from './features/identity/pages/RegisterPage.jsx';
import { httpAuthApi } from './features/identity/services/authApi.js';
import { mockAuthApi } from './features/identity/mocks/authMock.js';
import {
  loadSession,
  clearSession,
} from './features/identity/services/session.js';
import { USE_MOCK_API } from './config/apiConfig.js';
import NotificationCenter from './features/notifications/NotificationCenter.jsx';
import AdminDashboardPage from './features/reporting/pages/AdminDashboardPage.jsx';

const defaultAuthApi = USE_MOCK_API ? mockAuthApi : httpAuthApi;

const previewNotifications = [
  { id: 1, title: 'Enrolment confirmed', read: false },
  { id: 2, title: 'Assessment result available', read: false },
  { id: 3, title: 'Course published', read: true },
];

const previewSummary = {
  totalUsers: 120,
  totalCourses: 18,
  totalEnrolments: 240,
  totalCompletions: 86,
};

export default function App({ authApi = defaultAuthApi }) {
  const [user, setUser] = useState(() => loadSession()?.user ?? null);
  const [view, setView] = useState('login');
  const [notice, setNotice] = useState('');

  if (!user && view === 'register') {
    return (
      <RegisterPage
        authApi={authApi}
        onGoToLogin={() => setView('login')}
        onRegistered={(email) => {
          setNotice(`Account created for ${email}. You can now log in.`);
          setView('login');
        }}
      />
    );
  }

  if (!user) {
    return (
      <LoginPage
        authApi={authApi}
        notice={notice}
        onLoggedIn={setUser}
        onGoToRegister={() => {
          setNotice('');
          setView('register');
        }}
      />
    );
  }

  // Grant dashboard visibility only through a valid roles array.
  const roles = Array.isArray(user.roles) ? user.roles : [];
  const isAdmin = roles.includes('ADMIN');

  return (
    <main style={{ fontFamily: 'sans-serif', padding: '2rem' }}>
      <header
        style={{
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '1rem',
        }}
      >
        <h1 style={{ margin: 0 }}>Welcome, {user.firstName}</h1>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '1rem',
          }}
        >
          <NotificationCenter
            key={user.id}
            initialNotifications={previewNotifications}
          />

          <button
            type="button"
            onClick={() => {
              clearSession();
              setUser(null);
            }}
          >
            Log out
          </button>
        </div>
      </header>

      <p>Roles: {roles.join(', ')}</p>
      <p>Notification preview uses sample data.</p>

      {isAdmin && (
        <>
          <p>Dashboard preview uses sample data.</p>
          <AdminDashboardPage summary={previewSummary} />
        </>
      )}
    </main>
  );
}
