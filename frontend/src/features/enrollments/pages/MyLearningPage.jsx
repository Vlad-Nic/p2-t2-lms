import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import Button from "../../../components/atoms/Button.jsx";

import EnrollmentCard from "../components/organisms/EnrollmentCard.jsx";
import LiveCourseExplorer from "../components/organisms/LiveCourseExplorer.jsx";
import LearnerAttemptHistoryPage from "./LearnerAttemptHistoryPage.jsx";

import PageHeader from "../components/molecules/PageHeader.jsx";
import SummaryMetric from "../components/molecules/SummaryMetric.jsx";
import FeedbackMessage from "../components/molecules/FeedbackMessage.jsx";
import LoadingState from "../components/molecules/LoadingState.jsx";
import EmptyState from "../components/molecules/EmptyState.jsx";

import { enrollmentService } from "../services/enrollmentService.js";
import { loadEnrollmentCourses } from "../services/enrollmentCourseService.js";
import { USE_MOCK_API } from "../../../config/apiConfig.js";

import "../styles/m4-base.css";
import "../styles/my-learning.css";

function getErrorMessage(error, fallback) {
    const message = error?.message;

    return typeof message === "string" &&
        message.trim() !== ""
        ? message
        : fallback;
}

export default function MyLearningPage() {
    const [showHistory, setShowHistory] = useState(false);
    const [showCatalogue, setShowCatalogue] = useState(false);
    const [enrollments, setEnrollments] = useState([]);
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState("");
    const [busyCourseIds, setBusyCourseIds] = useState(
        () => new Set()
    );
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const navigate = useNavigate();

    async function loadEnrollments() {
        setLoading(true);
        setLoadError("");
        setError("");
        setMessage("");

        try {
            const data =
                await enrollmentService.getEnrollments();

            const courseData =
                await loadEnrollmentCourses(
                    data,
                    USE_MOCK_API
                );

            setEnrollments(data);
            setCourses(courseData);
        } catch (err) {
            setLoadError(
                getErrorMessage(
                    err,
                    "Unable to load your courses. Please try again."
                )
            );
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadEnrollments();
    }, []);

    function startOperation(courseId) {
        setBusyCourseIds(previous => {
            const next = new Set(previous);

            next.add(courseId);

            return next;
        });

        setError("");
        setMessage("");
    }

    function finishOperation(courseId) {
        setBusyCourseIds(previous => {
            const next = new Set(previous);

            next.delete(courseId);

            return next;
        });
    }

    async function handleEnroll(courseId, catalogueCourse) {
        if (!window.confirm("Are you sure you want to enroll in this course?")) {
            return;
        }

        startOperation(courseId);

        try {
            const enrollment =
                await enrollmentService.enroll(courseId);

            setEnrollments(previous => [
                ...previous.filter(
                    item => item.courseId !== courseId
                ),
                enrollment,
            ]);

            if (catalogueCourse) {
                setCourses(previous => [
                    ...previous.filter(course => String(course.id) !== String(courseId)),
                    catalogueCourse,
                ]);
            }

            setError("");
            setMessage(
                "Successfully enrolled in the course."
            );
        } catch (err) {
            setMessage("");
            setError(
                getErrorMessage(
                    err,
                    "Unable to enroll in this course. Please try again."
                )
            );
        } finally {
            finishOperation(courseId);
        }
    }

    async function handleCancel(enrollmentId, courseId) {
        if (!window.confirm(
            "Are you sure you want to unenroll from this course?"
        )) {
            return;
        }

        startOperation(courseId);

        try {
            await enrollmentService.cancelEnrollment(
                enrollmentId
            );

            setEnrollments(previous =>
                previous.filter(
                    item => item.id !== enrollmentId
                )
            );

            if (!USE_MOCK_API) {
                setCourses(previous =>
                    previous.filter(
                        course => course.id !== courseId
                    )
                );
            }

            setError("");
            setMessage(
                "Enrollment cancelled successfully."
            );
        } catch (err) {
            setMessage("");
            setError(
                getErrorMessage(
                    err,
                    "Unable to cancel this enrollment. Please try again."
                )
            );
        } finally {
            finishOperation(courseId);
        }
    }

    function handleViewAssessments(courseId) {
        navigate(
            `/my-learning/${courseId}/assessments`
        );
    }

    function handleLeaveReview(courseId) {
        navigate(`/courses/${courseId}/reviews`);
    }

    const enrolledCourses = courses.filter(course =>
        enrollments.some(
            enrollment =>
                enrollment.courseId === course.id
        )
    );

    const availableCourses = USE_MOCK_API
        ? courses.filter(course =>
            !enrollments.some(
                enrollment =>
                    enrollment.courseId === course.id
            )
        )
        : [];

    const activeCount = enrollments.filter(
        enrollment => enrollment.status === "ACTIVE"
    ).length;

    const completedCount = enrollments.filter(
        enrollment => enrollment.status === "COMPLETED"
    ).length;

    const enrolledCount = activeCount + completedCount;

    function renderCourse(course) {
        return (
            <EnrollmentCard
                key={course.id}
                course={course}
                enrollment={enrollments.find(
                    enrollment =>
                        enrollment.courseId === course.id
                )}
                busy={busyCourseIds.has(course.id)}
                onEnroll={handleEnroll}
                onCancel={enrollmentId =>
                    handleCancel(enrollmentId, course.id)
                }
                onViewAssessments={handleViewAssessments}
                onLeaveReview={handleLeaveReview}
            />
        );
    }

    if (showHistory) {
        return <LearnerAttemptHistoryPage onBackToLearning={() => setShowHistory(false)} />;
    }

    return (
        <main className="m4-theme m4-page">
            <p className="m4-eyebrow">
                FIELDWORK / MY LEARNING
            </p>

            <PageHeader
                title="My learning."
                description="Keep building your skills, one course at a time."
            />

            {USE_MOCK_API && (
                <p className="m4-enrollment-date">
                    Preview mode — sample course data
                </p>
            )}

            {!USE_MOCK_API && (
                <Button
                    className="m4-button-secondary m4-history-action"
                    disabled={busyCourseIds.size > 0}
                    onClick={() => setShowHistory(true)}
                >
                    View assessment history
                </Button>
            )}

            {loading ? (
                <LoadingState
                    message="Loading your courses..."
                />
            ) : loadError ? (
                <div className="m4-load-failure">
                    <FeedbackMessage
                        type="error"
                        message={loadError}
                    />

                    <Button
                        className="m4-button-primary"
                        onClick={loadEnrollments}
                    >
                        Try again
                    </Button>
                </div>
            ) : (
                <>
                    <div className="m4-summary-grid">
                        <SummaryMetric
                            label="Enrolled courses"
                            value={enrolledCount}
                            className="m4-learning-metric"
                        />

                        <SummaryMetric
                            label="Active courses"
                            value={activeCount}
                            className="m4-learning-metric"
                        />

                        <SummaryMetric
                            label="Completed courses"
                            value={completedCount}
                            className="m4-learning-metric"
                        />
                    </div>

                    <FeedbackMessage
                        type="error"
                        message={error}
                        className="m4-learning-feedback"
                    />

                    <FeedbackMessage
                        type="success"
                        message={message}
                        className="m4-learning-feedback"
                    />

                    <section className="m4-learning-section">
                        <h2>Your courses</h2>

                        {enrolledCourses.length === 0 ? (
                            <EmptyState
                                title="Your learning journey starts here."
                                description="Enroll in a course to get started."
                            />
                        ) : (
                            <div className="m4-course-grid">
                                {enrolledCourses.map(
                                    renderCourse
                                )}
                            </div>
                        )}
                    </section>

                    {!USE_MOCK_API && (
                        <>
                            <Button className="m4-button-secondary m4-catalogue-action"
                                onClick={() => setShowCatalogue(value => !value)}>
                                {showCatalogue ? "Hide course catalogue" : "Browse published courses"}
                            </Button>
                            {showCatalogue && (
                                <LiveCourseExplorer enrollments={enrollments}
                                    busyCourseIds={busyCourseIds}
                                    onEnroll={course => handleEnroll(course.id, course)} />
                            )}
                        </>
                    )}

                    {availableCourses.length > 0 && (
                        <section className="m4-learning-section">
                            <h2>Explore courses</h2>

                            <div className="m4-course-grid">
                                {availableCourses.map(
                                    renderCourse
                                )}
                            </div>
                        </section>
                    )}
                </>
            )}
        </main>
    );
}