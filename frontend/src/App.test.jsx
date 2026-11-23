import { expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App.jsx';

it('lets a user open notifications and mark one as read from the app', async () => {
  const user = userEvent.setup();
  render(<App />);

  await user.click(
    screen.getByRole('button', {
      name: 'Notifications, 2 unread',
    }),
  );

  await user.click(
    screen.getByRole('button', {
      name: 'Mark Enrolment confirmed as read',
    }),
  );

  expect(
    screen.getByRole('button', {
      name: 'Notifications, 1 unread',
    }),
  ).toHaveTextContent('1');

  expect(
    screen.queryByRole('button', {
      name: 'Mark Enrolment confirmed as read',
    }),
  ).not.toBeInTheDocument();
});
