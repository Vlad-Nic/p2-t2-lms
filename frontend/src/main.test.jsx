import { act } from 'react';
import ReactDOM from 'react-dom/client';
import { within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  saveSession,
  clearSession,
} from './features/identity/services/session.js';

beforeEach(() => clearSession());
afterEach(() => clearSession());

it('starts the signed-in app with dashboard and notification controls', async () => {
  const user = userEvent.setup();

  // Simulate reopening the app with an existing administrator session.
  saveSession({
    accessToken: 'test-token',
    user: {
      id: 1,
      firstName: 'Alice',
      roles: ['ADMIN', 'TRAINER'],
    },
  });

  const container = document.createElement('div');
  container.id = 'root';
  document.body.appendChild(container);

  // Keep React's real renderer and capture its root for cleanup.
  const createRootSpy = jest.spyOn(ReactDOM, 'createRoot');

  try {
    await act(async () => {
      require('./main.jsx');
    });

    const app = within(container);

    expect(
      app.getByRole('heading', { name: 'Welcome, Alice' }),
    ).toBeVisible();

    expect(
      app.getByRole('heading', { name: 'Admin dashboard' }),
    ).toBeVisible();

    await user.click(
      app.getByRole('button', {
        name: 'Notifications, 2 unread',
      }),
    );

    await user.click(
      app.getByRole('button', {
        name: 'Mark Enrolment confirmed as read',
      }),
    );

    expect(
      app.getByRole('button', {
        name: 'Notifications, 1 unread',
      }),
    ).toHaveTextContent('1');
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
