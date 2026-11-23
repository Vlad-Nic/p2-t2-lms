import NotificationCenter from './features/notifications/NotificationCenter.jsx';

// Sample data for the frontend preview.
const previewNotifications = [
  { id: 1, title: 'Enrolment confirmed', read: false },
  { id: 2, title: 'Assessment result available', read: false },
  { id: 3, title: 'Course published', read: true },
];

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

        <NotificationCenter
          initialNotifications={previewNotifications}
        />
      </header>

      <p>Your React frontend is ready.</p>
      <p>Add your pages, components, and API calls next.</p>
      <p>Notification preview uses sample data.</p>
    </main>
  );
}
