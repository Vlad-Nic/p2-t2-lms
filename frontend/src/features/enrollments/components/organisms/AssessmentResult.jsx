
import Button from "../../../../components/atoms/Button.jsx";

export default function AssessmentResult({
    result,
    detail,
    onRetake,
    onBack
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
                    <span>YOUR SCORE</span>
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

                <h2>
                    {attempt.passed
                        ? "Well done."
                        : "Keep practicing."}
                </h2>

                <p>
                    {attempt.passed
                        ? "You've demonstrated your understanding."
                        : "Review the material and try again."}
                </p>

                <div className="m4-summary-grid">
                    <div>
                        <strong>
                            {attempt.score}/{attempt.maxScore}
                        </strong>
                        <p>Points earned</p>
                    </div>

                    <div>
                        <strong>
                            {detail.assessment.passingPercentage}%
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

                {answers.map(answer => {
                    const question = detail.questions.find(
                        q => q.id === answer.questionId
                    );

                    const option = question?.options.find(
                        o => o.id === answer.selectedOptionId
                    );

                    return (
                        <div
                            className="m4-answer-review"
                            key={answer.id}
                        >
                            <strong>{question?.questionText}</strong>

                            <p>
                                Your answer: {option?.optionText}
                            </p>

                            <span className={
                                answer.awardedPoints > 0
                                    ? "m4-status"
                                    : "m4-failed-status"
                            }>
                                {answer.awardedPoints}/
                                {question?.points} points
                            </span>
                        </div>
                    );
                })}
            </div>

            <div className="m4-attempt-actions">
                <Button
                    className="m4-button-secondary"
                    onClick={onBack}
                >
                    Back to assessments
                </Button>

                <Button
                    className="m4-button-primary"
                    onClick={onRetake}
                >
                    Retake assessment
                </Button>
            </div>
        </section>
    );
}
