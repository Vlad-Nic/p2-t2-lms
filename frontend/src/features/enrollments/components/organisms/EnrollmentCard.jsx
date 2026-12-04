import Button from "../../../../components/atoms/Button.jsx";

export default function EnrollmentCard({
    course,
    enrollment,
    busy,
    onEnroll,
    onCancel,
    onViewAssessments
}) {
    return (
        <article className="m4-card m4-enrollment-card">

            <div className="m4-course-banner">
                <span className="m4-course-decoration" />
            </div>

            <div className="m4-card-content">

                <div className="m4-card-meta">
                    <span className="m4-category">
                        {course.category}
                    </span>

                    {enrollment && (
                        <span className="m4-status">
                            {enrollment.status === "COMPLETED"
                                ? "Completed"
                                : "Enrolled"}
                        </span>
                    )}
                </div>

                <h2>{course.title}</h2>

                <p>{course.description}</p>

                {enrollment && (
                    <p className="m4-enrollment-date">
                        Enrolled on{" "}
                        {new Date(
                            enrollment.enrolledAt
                        ).toLocaleDateString()}
                    </p>
                )}

                <div className="m4-card-actions">

                    {enrollment ? (
                        <>
                            <Button
                                className="m4-button-primary"
                                disabled={busy}
                                onClick={() =>
                                    onViewAssessments(course.id)
                                }
                            >
                                View assessments
                            </Button>

                            <Button
                                className="m4-button-secondary"
                                disabled={busy}
                                onClick={() =>
                                    onCancel(enrollment.id)
                                }
                            >
                                Unenroll
                            </Button>
                        </>
                    ) : (
                        <Button
                            className="m4-button-primary"
                            disabled={busy}
                            onClick={() => onEnroll(course.id)}
                        >
                            {busy ? "Please wait..." : "Enroll now"}
                        </Button>
                    )}

                </div>
            </div>
        </article>
    );
}