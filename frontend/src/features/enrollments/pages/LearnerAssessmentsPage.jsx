
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

import Button from "../../../components/atoms/Button.jsx";
import AssessmentAttempt from "../components/organisms/AssessmentAttempt.jsx";
import AssessmentResult from "../components/organisms/AssessmentResult.jsx";
import { assessmentService } from "../services/assessmentService.js";
import { demoCourses } from "../mocks/enrollmentMock.js";
import { USE_MOCK_API } from "../../../config/apiConfig.js";

import "../styles/m4-base.css";
import "../styles/my-learning.css";
import "../styles/assessments.css";

export default function LearnerAssessmentsPage() {
    const { courseId } = useParams();
    const navigate = useNavigate();

    const [assessments, setAssessments] = useState([]);
    const [detail, setDetail] = useState(null);
    const [result, setResult] = useState(null);
    const [attempts, setAttempts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const [stage, setStage] = useState("list");

    const course = USE_MOCK_API
        ? demoCourses.find(c => c.id === Number(courseId))
        : null;

    useEffect(() => {
        async function loadAssessments() {
            setLoading(true);
            setError("");
            setStage("list");
            setDetail(null);
            setResult(null);

            try {
                const data =
                    await assessmentService.getPublishedAssessments(
                        Number(courseId)
                    );

                setAssessments(data);

                const history = await Promise.all(
                    data.map(a =>
                        assessmentService.getAssessmentAttempts(a.id)
                    )
                );

                setAttempts(history.flat().sort(
                    (a, b) =>
                        new Date(b.submittedAt) -
                        new Date(a.submittedAt)
                ));
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        }

        loadAssessments();
    }, [courseId]);

    async function startAssessment(assessmentId) {
        setBusy(true);
        setError("");

        try {
            const data =
                await assessmentService.getLearnerAssessment(
                    assessmentId
                );

            if (!data.questions.length) {
                throw new Error("This assessment has no questions.");
            }

            setDetail(data);
            setResult(null);
            setStage("attempt");
        } catch (err) {
            setError(err.message);
        } finally {
            setBusy(false);
        }
    }

    async function submitAssessment(answers) {
        setBusy(true);
        setError("");

        try {
            const data =
                await assessmentService.submitAssessment(
                    detail.assessment.id,
                    answers
                );

            setResult(data);
            setStage("result");

            setAttempts(previous => [
                data.attempt,
                ...previous.filter(a => a.id !== data.attempt.id)
            ]);
        } catch (err) {
            setError(err.message);
        } finally {
            setBusy(false);
        }
    }

    function backToList() {
        setStage("list");
        setDetail(null);
        setResult(null);
        setError("");
    }

    function exitAssessment() {
        if (window.confirm(
            "Exit this assessment? Your unsaved answers will be lost."
        )) {
            backToList();
        }
    }

    return (
        <main className="m4-theme m4-page">

            <header className="m4-page-header">

                {stage === "list" && (
                    <Button
                        className="m4-button-secondary"
                        onClick={() => navigate("/my-learning")}
                    >
                        Back to My Learning
                    </Button>
                )}

                <p className="m4-eyebrow">
                    FIELDWORK / ASSESSMENTS
                </p>

                <h1 className="m4-page-title">
                    {stage === "list"
                        ? "Test your knowledge."
                        : stage === "result"
                            ? "Your results."
                            : detail?.assessment.title}
                </h1>

                <p className="m4-page-description">
                    {course?.title ?? `Course #${courseId}`}
                </p>

                {USE_MOCK_API && (
                    <p className="m4-enrollment-date">
                        Preview mode — simulated assessment service
                    </p>
                )}
            </header>

            {error && (
                <div className="m4-error-message" role="alert">
                    {error}
                </div>
            )}

            {loading ? (
                <p role="status">Loading assessments...</p>
            ) : stage === "list" ? (
                <>
                    <section className="m4-learning-section">
                        <h2>Available assessments</h2>

                        {assessments.length === 0 ? (
                            <div className="m4-card m4-empty-state">
                                <h3>No assessments available yet.</h3>
                                <p>
                                    Published assessments will appear here.
                                </p>
                            </div>
                        ) : (
                            <div className="m4-course-grid">
                                {assessments.map(assessment => (
                                    <article
                                        className="m4-card"
                                        key={assessment.id}
                                    >
                                        <span className="m4-status">
                                            Available
                                        </span>

                                        <h2>{assessment.title}</h2>
                                        <p>{assessment.description}</p>

                                        <p>
                                            Passing score:{" "}
                                            <strong>
                                                {assessment.passingPercentage}%
                                            </strong>
                                        </p>

                                        <Button
                                            className="m4-button-primary"
                                            disabled={busy}
                                            onClick={() =>
                                                startAssessment(assessment.id)
                                            }
                                        >
                                            Start assessment
                                        </Button>
                                    </article>
                                ))}
                            </div>
                        )}
                    </section>

                    <section className="m4-learning-section">
                        <h2>Attempt history</h2>

                        {attempts.length === 0 ? (
                            <div className="m4-card">
                                No assessments attempted yet.
                            </div>
                        ) : (
                            <div className="m4-card m4-table-wrapper">
                                <table className="m4-attempt-table">
                                    <thead>
                                        <tr>
                                            <th>Assessment</th>
                                            <th>Score</th>
                                            <th>Result</th>
                                            <th>Submitted</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {attempts.map(attempt => (
                                            <tr key={attempt.id}>
                                                <td>
                                                    {assessments.find(
                                                        a => a.id ===
                                                            attempt.assessmentId
                                                    )?.title ??
                                                        "Assessment"}
                                                </td>
                                                <td>
                                                    {Number(
                                                        attempt.percentage
                                                    ).toFixed(0)}%
                                                </td>
                                                <td>
                                                    <span className={
                                                        attempt.passed
                                                            ? "m4-status"
                                                            : "m4-failed-status"
                                                    }>
                                                        {attempt.passed
                                                            ? "Passed"
                                                            : "Failed"}
                                                    </span>
                                                </td>
                                                <td>
                                                    {new Date(
                                                        attempt.submittedAt
                                                    ).toLocaleString()}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </section>
                </>
            ) : stage === "attempt" ? (
                <AssessmentAttempt
                    detail={detail}
                    busy={busy}
                    onSubmit={submitAssessment}
                    onCancel={exitAssessment}
                />
            ) : (
                <AssessmentResult
                    result={result}
                    detail={detail}
                    onRetake={() =>
                        startAssessment(detail.assessment.id)
                    }
                    onBack={backToList}
                />
            )}
        </main>
    );
}
