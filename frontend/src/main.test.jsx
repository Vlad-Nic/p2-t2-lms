import { act } from 'react';
import ReactDOM from 'react-dom/client';
import { within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

it('starts the app with working notification controls', async () => {
  const user = userEvent.setup();

  // Provide the HTML container used by the application.
  const container = document.createElement('div');
  container.id = 'root';
  document.body.appendChild(container);

  // Keep the real renderer and capture its root for cleanup.
  const createRootSpy = jest.spyOn(ReactDOM, 'createRoot');

  try {
    // Start the application through its actual entry point.
    await act(async () => {
      require('./main.jsx');
    });

    const app = within(container);

    expect(
      app.getByRole('heading', { name: 'LMS Project' }),
    ).toBeVisible();

    // Verify that the mounted application's controls work.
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
    // Unmount React and restore the document after the test.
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
