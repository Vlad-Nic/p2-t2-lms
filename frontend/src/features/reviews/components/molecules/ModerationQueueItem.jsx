import { Link } from "react-router-dom";
import Button from "../../../../components/atoms/Button.jsx";
import RatingStars from "../atoms/RatingStars.jsx";

function formatDate(value) {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? "" : date.toLocaleDateString();
}

export default function ModerationQueueItem({ review, busy = false, onModerate }) {
    return (
        <li aria-label={`Review ${review.id}`}>
            <RatingStars value={review.rating} />
            {review.content ? <p>{review.content}</p> : <p><em>No written review</em></p>}
            <small>
                <Link to={`/courses/${review.courseId}/reviews`}>Course {review.courseId}</Link>
                {" · "}Learner {review.learnerId}
                {" · "}{formatDate(review.createdAt)}
            </small>
            <div className="moderation-actions">
                <Button disabled={busy} onClick={() => onModerate(review, "PUBLISHED")}>
                    Publish
                </Button>
                <Button disabled={busy} onClick={() => onModerate(review, "HIDDEN")}>
                    Hide
                </Button>
            </div>
        </li>
    );
}
