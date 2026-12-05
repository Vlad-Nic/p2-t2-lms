import { useEffect, useState } from "react";

import Button from "../../../components/atoms/Button.jsx";
import StatusBadge from "../components/atoms/StatusBadge.jsx";
import CourseSelector from "../components/molecules/CourseSelector.jsx";
import AssessmentCard from "../components/molecules/AssessmentCard.jsx";
import PageHeader from "../components/molecules/PageHeader.jsx";
import FeedbackMessage from "../components/molecules/FeedbackMessage.jsx";
import LoadingState from "../components/molecules/LoadingState.jsx";
import EmptyState from "../components/molecules/EmptyState.jsx";
import QuestionEditor from "../components/organisms/QuestionEditor.jsx";
import { assessmentService } from "../services/assessmentService.js";
import { demoCourses } from "../mocks/enrollmentMock.js";
import { USE_MOCK_API } from "../../../config/apiConfig.js";

import "../styles/m4-base.css";
import "../styles/my-learning.css";
import "../styles/assessments.css";
import "../styles/trainer-assessments.css";

function getErrorMessage(error, fallback) {
    const message = error?.message;

    return typeof message === "string"
        && message.trim() !== ""
        ? message
        : fallback;
}

export default function TrainerAssessmentsPage() {
    const [courseId, setCourseId] = useState(101);
    const [assessments, setAssessments] = useState([]);
    const [detail, setDetail] = useState(null);

    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [passingPercentage, setPassingPercentage] = useState(70);

    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState("");
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    async function loadAssessments() {
        const data =
            await assessmentService.getCourseAssessments(courseId);

        setAssessments(data);
    }

    async function loadAssessmentList() {
        setLoading(true);
        setLoadError("");
        setError("");
        setMessage("");
        setDetail(null);
        setAssessments([]);

        try {
            await loadAssessments();
        } catch (err) {
            setLoadError(
                getErrorMessage(
                    err,
                    "Unable to load assessments. Please try again."
                )
            );
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        if (!USE_MOCK_API || courseId === null) {
            setAssessments([]);
            setDetail(null);
            setLoadError("");
            setError("");
            setMessage("");
            setLoading(false);
            return;
        }

        loadAssessmentList();
    }, [courseId]);

    async function createAssessment(event) {
        event.preventDefault();

        if (courseId === null || busy || loading) {
            return;
        }

        setBusy(true);
        setError("");
        setMessage("");

        try {
            const assessment =
                await assessmentService.createAssessment(courseId, {
                    title: title.trim(),
                    description: description.trim(),
                    passingPercentage: Number(passingPercentage)
                });

            setDetail(
                await assessmentService.getAssessment(assessment.id)
            );

            setTitle("");
            setDescription("");
            setPassingPercentage(70);

            await loadAssessments();

            setMessage("Assessment draft created successfully.");
        } catch (err) {
            setError(
                getErrorMessage(
                    err,
                    "Unable to create assessment. Please try again."
                )
            );
        } finally {
            setBusy(false);
        }
    }

    async function openAssessment(assessmentId) {
        setBusy(true);
        setError("");
        setMessage("");

        try {
            const data =
                await assessmentService.getAssessment(assessmentId);

            setDetail(data);
        } catch (err) {
            setError(
                getErrorMessage(
                    err,
                    "Unable to load assessment details. Please try again."
                )
            );
        } finally {
            setBusy(false);
        }
    }

    async function addQuestion(data) {
        setBusy(true);
        setError("");
        setMessage("");

        try {
            const assessmentId = detail.assessment.id;

            const question = await assessmentService.addQuestion(
                assessmentId,
                {
                    questionText: data.questionText,
                    points: data.points,
                    displayOrder: detail.questions.length + 1
                }
            );

            for (const option of data.options) {
                await assessmentService.addOption(
                    question.id,
                    option
                );
            }

            setDetail(
                await assessmentService.getAssessment(assessmentId)
            );

            setMessage("Question added successfully.");

            return true;
        } catch (err) {
            setError(
                getErrorMessage(
                    err,
                    "Unable to add question. Please try again."
                )
            );
            return false;
        } finally {
            setBusy(false);
        }
    }

    async function changeStatus(action) {
        const assessmentId = detail.assessment.id;

        if (!window.confirm(
            `Are you sure you want to ${action} this assessment?`
        )) {
            return;
        }

        setBusy(true);
        setError("");
        setMessage("");

        try {
            if (action === "publish") {
                await assessmentService.publishAssessment(
                    assessmentId
                );
            } else {
                await assessmentService.closeAssessment(
                    assessmentId
                );
            }

            setDetail(
                await assessmentService.getAssessment(assessmentId)
            );

            await loadAssessments();

            setMessage(
                action === "publish"
                    ? "Assessment published successfully."
                    : "Assessment closed successfully."
            );
        } catch (err) {
            setError(
                getErrorMessage(
                    err,
                    "Unable to update assessment status. Please try again."
                )
            );
        } finally {
            setBusy(false);
        }
    }

    function backToList() {
        setDetail(null);
        setError("");
        setMessage("");
    }

    if (!USE_MOCK_API) {
        return (
            <main className="m4-theme m4-page">
                <h1 className="m4-page-title">
                    Manage assessments.
                </h1>

                <p>
                    Trainer preview currently requires mock mode.
                    Live course integration is pending.
                </p>
            </main>
        );
    }

    return (
        <main className="m4-theme m4-page">

            <header className="m4-page-header">
                <p className="m4-eyebrow">
                    FIELDWORK / TRAINER WORKSPACE
                </p>

                <PageHeader
                    title="Manage assessments."
                    description="Create assessments and evaluate learner understanding."
                />

                <p className="m4-enrollment-date">
                    Preview mode — simulated assessment service
                </p>
            </header>

            {error && (
                <FeedbackMessage
                    type="error"
                    message={error}
                    className="m4-trainer-feedback"
                />
            )}

            {message && (
                <FeedbackMessage
                    type="success"
                    message={message}
                    className="m4-trainer-feedback"
                />
            )}

            {detail ? (
                <div className="m4-trainer-workspace">

                    <Button
                        className="m4-button-secondary"
                        disabled={busy}
                        onClick={backToList}
                    >
                        Back to assessments
                    </Button>

                    <section className="m4-card">
                        <StatusBadge status={detail.assessment.status} />

                        <h2>{detail.assessment.title}</h2>

                        <p>{detail.assessment.description}</p>

                        <p>
                            Passing score:{" "}
                            {detail.assessment.passingPercentage}%
                        </p>

                        <p>
                            Questions: {detail.questions.length}
                            {" · "}
                            Total points:{" "}
                            {detail.questions.reduce(
                                (total, question) =>
                                    total + question.points,
                                0
                            )}
                        </p>

                        {detail.assessment.status === "DRAFT" && (
                            <Button
                                className="m4-button-primary"
                                disabled={busy}
                                onClick={() => changeStatus("publish")}
                            >
                                Publish assessment
                            </Button>
                        )}

                        {detail.assessment.status === "PUBLISHED" && (
                            <Button
                                className="m4-button-danger"
                                disabled={busy}
                                onClick={() => changeStatus("close")}
                            >
                                Close assessment
                            </Button>
                        )}
                    </section>

                    <section className="m4-card">
                        <h2>Assessment questions</h2>

                        {detail.questions.length === 0 && (
                            <p>No questions added yet.</p>
                        )}

                        {detail.questions.map((question, index) => (
                            <article
                                className="m4-trainer-question"
                                key={question.id}
                            >
                                <p className="m4-eyebrow">
                                    QUESTION {index + 1}
                                    {" · "}
                                    {question.points} POINTS
                                </p>

                                <h3>{question.questionText}</h3>

                                {question.options.map(option => (
                                    <div
                                        key={option.id}
                                        className={
                                            "m4-trainer-option" +
                                            (option.correct
                                                ? " m4-correct-option"
                                                : "")
                                        }
                                    >
                                        <span>{option.optionText}</span>

                                        {option.correct && (
                                            <strong>Correct answer</strong>
                                        )}
                                    </div>
                                ))}
                            </article>
                        ))}
                    </section>

                    {detail.assessment.status === "DRAFT" && (
                        <QuestionEditor
                            onSave={addQuestion}
                            busy={busy}
                        />
                    )}
                </div>
            ) : (
                <>
                    <div className="m4-card m4-trainer-course-selection">
                        <CourseSelector
                            courses={demoCourses}
                            value={courseId}
                            onChange={setCourseId}
                            disabled={busy || loading}
                        />
                    </div>

                    <div className="m4-trainer-grid">

                        <form
                            className="m4-card m4-editor-form"
                            onSubmit={createAssessment}
                        >
                            <h2>Create assessment</h2>

                            <label>
                                Assessment title
                                <input
                                    required
                                    value={title}
                                    onChange={event =>
                                        setTitle(event.target.value)
                                    }
                                />
                            </label>

                            <label>
                                Description
                                <textarea
                                    rows={4}
                                    value={description}
                                    onChange={event =>
                                        setDescription(event.target.value)
                                    }
                                />
                            </label>

                            <label>
                                Passing percentage
                                <input
                                    type="number"
                                    required
                                    min={0}
                                    max={100}
                                    step={1}
                                    value={passingPercentage}
                                    onChange={event =>
                                        setPassingPercentage(
                                            event.target.value
                                        )
                                    }
                                />
                            </label>

                            <Button
                                type="submit"
                                className="m4-button-primary"
                                disabled={
                                    busy
                                    || loading
                                    || courseId === null
                                    || !title.trim()
                                }
                            >
                                Create draft
                            </Button>
                        </form>

                        <section className="m4-card m4-trainer-assessment-list">
                            <h2>Course assessments</h2>

                            {loading ? (
                                <LoadingState message="Loading assessments..." />
                            ) : courseId === null ? (
                                <EmptyState
                                    title="Select a course."
                                    description="Choose a course to view and manage its assessments."
                                />
                            ) : loadError ? (
                                <div className="m4-trainer-load-failure">
                                    <FeedbackMessage
                                        type="error"
                                        message={loadError}
                                    />

                                    <Button
                                        className="m4-button-secondary"
                                        onClick={loadAssessmentList}
                                    >
                                        Try again
                                    </Button>
                                </div>
                            ) : assessments.length === 0 ? (
                                <EmptyState
                                    title="No assessments yet."
                                    description="Create an assessment draft to get started."
                                />
                            ) : (
                                <div className="m4-trainer-assessment-cards">
                                    {assessments.map(assessment => (
                                        <AssessmentCard
                                            key={assessment.id}
                                            assessment={assessment}
                                            onViewDetails={openAssessment}
                                            busy={busy}
                                        />
                                    ))}
                                </div>
                            )}
                        </section>
                    </div>
                </>
            )}
        </main>
    );
}
