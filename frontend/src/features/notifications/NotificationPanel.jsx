import { useId, useState } from 'react';

export default function NotificationPanel({
  notifications = [],
  onMarkRead,
}) {
  // Track whether the notification list is open.
  const [isOpen, setIsOpen] = useState(false);

  // Give each panel a unique accessibility ID.
  const listId = useId();

  // Count only unread notifications.
  const unreadCount = notifications.filter(
    (notification) => !notification.read,
  ).length;

  return (
    <div>
      <button
        type="button"
        aria-label={`Notifications, ${unreadCount} unread`}
        aria-expanded={isOpen}
        aria-controls={isOpen ? listId : undefined}
        onClick={() => setIsOpen((open) => !open)}
      >
        <span aria-hidden="true">{'\u{1F514}'}</span>
        <span aria-hidden="true">{unreadCount}</span>
      </button>

      {isOpen && (
        <ul id={listId} aria-label="Notifications">
          {notifications.map((notification) => (
            <li key={notification.id}>
              <span>{notification.title}</span>

              {/* Offer the action for unread notifications. */}
              {!notification.read && (
                <button
                  type="button"
                  aria-label={`Mark ${notification.title} as read`}
                  disabled={!onMarkRead}
                  onClick={() => onMarkRead(notification.id)}
                >
                  Mark as read
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
