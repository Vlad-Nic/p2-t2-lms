
import Button from "../../../../components/atoms/Button.jsx";

export default function AssessmentResult({
    result,
    detail,
    onRetake,
    onBack,
    busy = false,
    historical = false,
    trainer = false
}) {
    const { attempt, answers } = result;

    return (
        <section className="m4-assessment-workspace">

            <div className="m4-card m4-result-card">

                <div
                    className={
                        "m4-score-circle " +
                        (attempt.passed
                            ? "m4-score-passed"
                            : "m4-score-failed")
                    }
                >
                    <strong>
                        {Number(attempt.percentage).toFixed(0)}%
                    </strong>
                    <span>{trainer ? "LEARNER SCORE" : "YOUR SCORE"}</span>
                </div>

                <span className={
                    attempt.passed
                        ? "m4-status"
                        : "m4-failed-status"
                }>
                    {attempt.passed
                        ? "Assessment passed"
                        : "Assessment not passed"}
                </span>

                {!trainer && <><h2>
                    {attempt.passed
                        ? "Well done."
                        : "Keep practicing."}
                </h2>

                <p>
                    {attempt.passed
                        ? "You've demonstrated your understanding."
                        : "Review the material and try again."}
                </p></>}

                <div className="m4-summary-grid">
                    <div>
                        <strong>
                            {attempt.score}/{attempt.maxScore}
                        </strong>
                        <p>Points earned</p>
                    </div>

                    <div>
                        <strong>
                            {detail?.assessment?.passingPercentage != null ? `${detail.assessment.passingPercentage}%` : "Unavailable"}
                        </strong>
                        <p>Pass mark</p>
                    </div>

                    <div>
                        <strong>
                            #{attempt.id}
                        </strong>
                        <p>Attempt ID</p>
                    </div>
                </div>
            </div>

            <div className="m4-card">
                <h2>Answer breakdown</h2>
                {!detail && <p>Question text and pass mark are unavailable for this historical attempt. Recorded scores are shown below.</p>}

                {answers.map(answer => {
                    const question = detail?.questions?.find(
                        q => q.id === answer.questionId
                    );

                    const option = question?.options?.find(
                        o => o.id === answer.selectedOptionId
                    );

                    return (
                        <div
                            className="m4-answer-review"
                            key={answer.id}
                        >
                            <strong>{question?.questionText ?? `Question #${answer.questionId}`}</strong>

                            <p>
                                {trainer ? "Selected answer" : "Your answer"}: {option?.optionText ?? `Option #${answer.selectedOptionId}`}
                            </p>

                            <span className={
                                answer.awardedPoints > 0
                                    ? "m4-status"
                                    : "m4-failed-status"
                            }>
                                {answer.awardedPoints}{question ? `/${question.points}` : ""} points
                            </span>
                        </div>
                    );
                })}
            </div>

            <div className="m4-attempt-actions">
                <Button
                    className="m4-button-secondary"
                    disabled={busy}
                    onClick={onBack}
                >
                    {trainer ? "Back to results" : "Back to assessments"}
                </Button>

                {!historical && onRetake && <Button
                    className="m4-button-primary"
                    disabled={busy}
                    onClick={onRetake}
                >
                    Retake assessment
                </Button>}
            </div>
        </section>
    );
}
