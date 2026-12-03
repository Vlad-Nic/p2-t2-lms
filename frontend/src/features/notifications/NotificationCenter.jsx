import { useState } from 'react';
import NotificationPanel from './NotificationPanel.jsx';

export default function NotificationCenter({ initialNotifications = [] }) {
  // Store notification data so changes update the screen.
  const [notifications, setNotifications] = useState(initialNotifications);

  function handleMarkRead(notificationId) {
    // Create an updated copy of the selected notification.
    setNotifications((currentNotifications) =>
      currentNotifications.map((notification) =>
        notification.id === notificationId
          ? { ...notification, read: true }
          : notification,
      ),
    );
  }

  return (
    <NotificationPanel
      notifications={notifications}
      onMarkRead={handleMarkRead}
    />
  );
}
