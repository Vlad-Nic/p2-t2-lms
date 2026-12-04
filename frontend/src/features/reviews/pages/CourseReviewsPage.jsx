import { useState } from "react";
import CourseRatingSummary from "../components/organisms/CourseRatingSummary.jsx";
import LearnerReviewPanel from "../components/organisms/LearnerReviewPanel.jsx";
import ReviewList from "../components/organisms/ReviewList.jsx";
import {
    createReview,
    getCourseRating,
    getCourseReviews,
    getMyEnrollments,
} from "../services/reviewApi.js";

export default function CourseReviewsPage({
    courseId,
    isLearner = false,
    loadRating = getCourseRating,
    loadReviews = getCourseReviews,
    loadEnrollments = getMyEnrollments,
    submitReview = createReview,
}) {
    const [refreshKey, setRefreshKey] = useState(0);

    return (
        <article aria-label="Course reviews page">
            <h1>Course reviews</h1>
            <CourseRatingSummary courseId={courseId} loadRating={loadRating} refreshKey={refreshKey} />

            {isLearner && (
                <LearnerReviewPanel
                    courseId={courseId}
                    loadEnrollments={loadEnrollments}
                    submitReview={submitReview}
                    onSubmitted={() => setRefreshKey((value) => value + 1)}
                />
            )}

            <h2>What learners say</h2>
            <ReviewList courseId={courseId} loadReviews={loadReviews} refreshKey={refreshKey} />
        </article>
    );
}
