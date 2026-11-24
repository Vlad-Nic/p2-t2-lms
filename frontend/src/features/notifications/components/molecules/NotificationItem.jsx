export default function NotificationItem({ notification, onMarkRead }) {
  return (
    <li
      className={`m6-notifications__item ${
        notification.read ? '' : 'm6-notifications__item--unread'
      }`}
    >
      <div className="m6-notifications__content">
        <p className="m6-notifications__title">
          {notification.title}
        </p>

        <span className="m6-notifications__state">
          {notification.read ? 'Read' : 'Unread'}
        </span>
      </div>

      {!notification.read && (
        <button
          className="m6-notifications__mark-read"
          type="button"
          aria-label={`Mark ${notification.title} as read`}
          disabled={!onMarkRead}
          onClick={() => onMarkRead(notification.id)}
        >
          Mark as read
        </button>
      )}
    </li>
  );
}
