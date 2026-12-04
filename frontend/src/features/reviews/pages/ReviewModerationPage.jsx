import { useEffect, useState } from "react";
import ModerationQueueItem from "../components/molecules/ModerationQueueItem.jsx";
import { getModerationQueue, moderateReview } from "../services/reviewApi.js";
import "../reviews.css";

const RESULT_MESSAGES = {
    PUBLISHED: "Review published.",
    HIDDEN: "Review hidden.",
};

export default function ReviewModerationPage({ loadQueue = getModerationQueue, moderate = moderateReview }) {
    const [state, setState] = useState({ status: "loading", reviews: [] });
    const [busyId, setBusyId] = useState(null);
    const [notice, setNotice] = useState(null);

    useEffect(() => {
        let current = true;

        loadQueue()
            .then((reviews) => {
                if (current) setState({ status: "success", reviews: Array.isArray(reviews) ? reviews : [] });
            })
            .catch(() => {
                if (current) setState({ status: "error", reviews: [] });
            });

        return () => {
            current = false;
        };
    }, [loadQueue]);

    async function handleModerate(review, status) {
        setBusyId(review.id);
        setNotice(null);
        try {
            await moderate(review.id, status);
            setState((prev) => ({ ...prev, reviews: prev.reviews.filter((r) => r.id !== review.id) }));
            setNotice({ type: "success", message: RESULT_MESSAGES[status] });
        } catch {
            setNotice({ type: "error", message: "Could not update the review. Please try again." });
        } finally {
            setBusyId(null);
        }
    }

    return (
        <section aria-labelledby="moderation-heading">
            <h1 id="moderation-heading">Review moderation</h1>
            <p>Reviews stay hidden from learners until you publish them.</p>

            {notice?.type === "success" && <p role="status">{notice.message}</p>}
            {notice?.type === "error" && <p role="alert">{notice.message}</p>}

            {state.status === "loading" && <p role="status">Loading reviews...</p>}
            {state.status === "error" && <p role="alert">Unable to load the moderation queue.</p>}
            {state.status === "success" && state.reviews.length === 0 && <p>No reviews waiting for moderation.</p>}
            {state.status === "success" && state.reviews.length > 0 && (
                <ul aria-label="Reviews waiting for moderation" className="review-list">
                    {state.reviews.map((review) => (
                        <ModerationQueueItem
                            key={review.id}
                            review={review}
                            busy={busyId === review.id}
                            onModerate={handleModerate}
                        />
                    ))}
                </ul>
            )}
        </section>
    );
}
