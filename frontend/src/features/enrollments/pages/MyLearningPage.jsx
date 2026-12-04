import { useEffect, useState } from "react";
import EnrollmentCard from "../components/organisms/EnrollmentCard.jsx";
import { enrollmentService } from "../services/enrollmentService.js";
import { useNavigate } from "react-router-dom";
import { demoCourses } from "../mocks/enrollmentMock.js";
import { USE_MOCK_API } from "../../../config/apiConfig.js";

import "../styles/m4-base.css";
import "../styles/my-learning.css";

export default function MyLearningPage() {

    const [enrollments, setEnrollments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const navigate = useNavigate();

    async function loadEnrollments() {
        setLoading(true);
        setError("");

        try {
            const data = await enrollmentService.getEnrollments();
            setEnrollments(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadEnrollments();
    }, []);

    async function handleEnroll(courseId) {
        setBusy(true);
        setError("");
        setMessage("");

        try {
            const enrollment =
                await enrollmentService.enroll(courseId);

            setEnrollments(previous => [
                ...previous.filter(e => e.id !== enrollment.id),
                enrollment
            ]);

            setMessage("Successfully enrolled in the course.");
        } catch (err) {
            setError(err.message);
        } finally {
            setBusy(false);
        }
    }

    async function handleCancel(enrollmentId) {
        if (!window.confirm(
            "Are you sure you want to unenroll from this course?"
        )) {
            return;
        }

        setBusy(true);
        setError("");
        setMessage("");

        try {
            await enrollmentService.cancelEnrollment(enrollmentId);

            setEnrollments(previous =>
                previous.filter(e => e.id !== enrollmentId)
            );

            setMessage("Enrollment cancelled successfully.");
        } catch (err) {
            setError(err.message);
        } finally {
            setBusy(false);
        }
    }

    function handleViewAssessments(courseId) {
        navigate(`/my-learning/${courseId}/assessments`);
    }

    const courses = USE_MOCK_API
        ? demoCourses
        : enrollments.map(e => ({
            id: e.courseId,
            title: `Course #${e.courseId}`,
            category: "COURSE",
            description: "Your enrolled course."
        }));

    const enrolledCourses = courses.filter(course =>
        enrollments.some(e => e.courseId === course.id)
    );

    const availableCourses = courses.filter(course =>
        !enrollments.some(e => e.courseId === course.id)
    );

    const completedCount = enrollments.filter(
        e => e.status === "COMPLETED"
    ).length;

    function renderCourse(course) {
        return (
            <EnrollmentCard
                key={course.id}
                course={course}
                enrollment={enrollments.find(
                    e => e.courseId === course.id
                )}
                busy={busy}
                onEnroll={handleEnroll}
                onCancel={handleCancel}
                onViewAssessments={handleViewAssessments}
            />
        );
    }

    return (
        <main className="m4-theme m4-page">

            <header className="m4-page-header">
                <p className="m4-eyebrow">
                    FIELDWORK / MY LEARNING
                </p>

                <h1 className="m4-page-title">
                    My learning.
                </h1>

                <p className="m4-page-description">
                    Keep building your skills, one course at a time.
                </p>

                {USE_MOCK_API && (
                    <p className="m4-enrollment-date">
                        Preview mode — sample course data
                    </p>
                )}
            </header>

            <div className="m4-summary-grid">
                <div className="m4-card m4-summary-card">
                    <span>Enrolled courses</span>
                    <strong>{enrollments.length}</strong>
                </div>

                <div className="m4-card m4-summary-card">
                    <span>Active courses</span>
                    <strong>
                        {enrollments.length - completedCount}
                    </strong>
                </div>

                <div className="m4-card m4-summary-card">
                    <span>Completed courses</span>
                    <strong>{completedCount}</strong>
                </div>
            </div>

            {error && (
                <div className="m4-error-message" role="alert">
                    {error}
                </div>
            )}

            {message && (
                <div className="m4-success-message" role="status">
                    {message}
                </div>
            )}

            {loading ? (
                <p role="status">Loading your courses...</p>
            ) : (
                <>
                    <section className="m4-learning-section">
                        <h2>Your courses</h2>

                        {enrolledCourses.length === 0 ? (
                            <div className="m4-card m4-empty-state">
                                <h3>Your learning journey starts here.</h3>
                                <p>
                                    Enroll in a course to get started.
                                </p>
                            </div>
                        ) : (
                            <div className="m4-course-grid">
                                {enrolledCourses.map(renderCourse)}
                            </div>
                        )}
                    </section>

                    {availableCourses.length > 0 && (
                        <section className="m4-learning-section">
                            <h2>Explore courses</h2>

                            <div className="m4-course-grid">
                                {availableCourses.map(renderCourse)}
                            </div>
                        </section>
                    )}
                </>
            )}
        </main>
    );
}