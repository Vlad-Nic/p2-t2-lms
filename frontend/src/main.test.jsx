import { act } from 'react';
import ReactDOM from 'react-dom/client';
import { within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { saveSession, clearSession } from './features/identity/services/session.js';

beforeEach(() => clearSession());
afterEach(() => clearSession());

it('starts the real app: an admin session opens on /admin with the dashboard and bell', async () => {
  const user = userEvent.setup();
  saveSession({ accessToken: 'test-token', user: { id: 1, firstName: 'Alice', roles: ['ADMIN', 'TRAINER'] } });

  const container = document.createElement('div');
  container.id = 'root';
  document.body.appendChild(container);
  const createRootSpy = jest.spyOn(ReactDOM, 'createRoot');

  try {
    // main.jsx wraps App in BrowserRouter; "/" redirects an admin to /admin.
    await act(async () => {
      require('./main.jsx');
    });
    const app = within(container);

    expect(await app.findByRole('heading', { name: 'Admin dashboard' })).toBeVisible();
    expect(window.location.pathname).toBe('/admin');

    await user.click(app.getByRole('button', { name: 'Notifications, 2 unread' }));
    await user.click(app.getByRole('button', { name: 'Mark Enrolment confirmed as read' }));
    expect(app.getByRole('button', { name: 'Notifications, 1 unread' })).toHaveTextContent('1');
  } finally {
    const appRoot = createRootSpy.mock.results[0]?.value;
    if (appRoot && typeof appRoot.unmount === 'function') {
      await act(async () => {
        appRoot.unmount();
      });
    }
    createRootSpy.mockRestore();
    container.remove();
  }
});
