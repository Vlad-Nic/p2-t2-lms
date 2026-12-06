import { useEffect, useState } from "react";
import ReviewForm from "./ReviewForm.jsx";
import { createReview, getMyEnrollments } from "../../services/reviewApi.js";

export default function LearnerReviewPanel({
    courseId,
    loadEnrollments = getMyEnrollments,
    submitReview = createReview,
    onSubmitted,
}) {
    const [state, setState] = useState({ status: "loading", enrollment: null });

    useEffect(() => {
        let current = true;
        setState({ status: "loading", enrollment: null });

        loadEnrollments()
            .then((enrollments) => {
                const enrollment = (Array.isArray(enrollments) ? enrollments : []).find(
                    (item) => String(item.courseId) === String(courseId) && item.status !== "CANCELLED",
                );
                if (current) setState({ status: "success", enrollment: enrollment ?? null });
            })
            .catch(() => {
                if (current) setState({ status: "error", enrollment: null });
            });

        return () => {
            current = false;
        };
    }, [courseId, loadEnrollments]);

    if (state.status === "loading") {
        return <p role="status">Checking your enrollment...</p>;
    }

    if (state.status === "error") {
        return <p role="alert" className="m4-feedback-message m4-feedback-message--error m5-panel-note">Unable to check your enrollment for this course.</p>;
    }

    if (!state.enrollment) {
        return <p className="m4-feedback-message m4-feedback-message--info m5-panel-note">Enroll in this course to leave a review.</p>;
    }

    if (state.enrollment.status !== "COMPLETED") {
        return <p className="m4-feedback-message m4-feedback-message--info m5-panel-note">Finish this course to leave a review.</p>;
    }

    return (
        <section aria-label="Your review" className="m4-card m5-section">
            <h2>Leave a review</h2>
            <ReviewForm enrollmentId={state.enrollment.id} submitReview={submitReview} onSubmitted={onSubmitted} />
        </section>
    );
}
