import { expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import NotificationCenter from './NotificationCenter.jsx';

it('decreases the unread count after marking a notification as read', async () => {
  const user = userEvent.setup();

  render(
    <NotificationCenter
      initialNotifications={[
        { id: 1, title: 'Enrolment confirmed', read: false },
        { id: 2, title: 'Assessment result available', read: false },
        { id: 3, title: 'Course published', read: true },
      ]}
    />,
  );

  // Open the list and mark the first notification as read.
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

  // The unread count decreases.
  expect(
    screen.getByRole('button', {
      name: 'Notifications, 1 unread',
    }),
  ).toHaveTextContent('1');

  // The notification remains visible, with its read action removed.
  expect(screen.getByText('Enrolment confirmed')).toBeVisible();

  expect(
    screen.queryByRole('button', {
      name: 'Mark Enrolment confirmed as read',
    }),
  ).not.toBeInTheDocument();
});
