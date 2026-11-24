import NotificationCenter from './features/notifications/NotificationCenter.jsx';
import AdminDashboardPage from './features/reporting/pages/AdminDashboardPage.jsx';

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

export default function App() {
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
        <h1 style={{ margin: 0 }}>LMS Project</h1>
        <NotificationCenter initialNotifications={previewNotifications} />
      </header>

      <p>Notification preview uses sample data.</p>
      <p>Dashboard preview uses sample data.</p>

      <AdminDashboardPage summary={previewSummary} />
    </main>
  );
}
