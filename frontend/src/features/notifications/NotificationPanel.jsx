import { useId, useState } from 'react';
import NotificationBell from './components/atoms/NotificationBell.jsx';
import NotificationItem from './components/molecules/NotificationItem.jsx';
import './NotificationPanel.css';

export default function NotificationPanel({
  notifications = [],
  onMarkRead,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const panelId = useId();

  // Derive the count from the notification data.
  const unreadCount = notifications.filter(
    (notification) => !notification.read,
  ).length;

  return (
    <div className="m6-notifications">
      <NotificationBell
        unreadCount={unreadCount}
        isOpen={isOpen}
        panelId={panelId}
        onToggle={() => setIsOpen((open) => !open)}
      />

      {isOpen && (
        <div
          className="m6-notifications__dropdown"
          id={panelId}
          role="region"
          aria-label="Notifications"
        >
          <header className="m6-notifications__header">
            <h2>Notifications</h2>
            <span>{unreadCount} unread</span>
          </header>

          {notifications.length === 0 ? (
            <p className="m6-notifications__empty" role="status">
              No notifications yet.
            </p>
          ) : (
            <ul
              className="m6-notifications__list"
              aria-label="Notifications"
            >
              {notifications.map((notification) => (
                <NotificationItem
                  key={notification.id}
                  notification={notification}
                  onMarkRead={onMarkRead}
                />
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
