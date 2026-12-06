
import { useId, useState } from "react";
import Button from "../../../../components/atoms/Button.jsx";

export default function QuestionEditor({ onSave, busy }) {
    const radioName = useId();
    const [questionText, setQuestionText] = useState("");
    const [points, setPoints] = useState(10);
    const [options, setOptions] = useState(["", "", "", ""]);
    const [correctIndex, setCorrectIndex] = useState(0);

    function updateOption(index, value) {
        setOptions(previous =>
            previous.map((option, i) =>
                i === index ? value : option
            )
        );
    }

    async function handleSubmit(event) {
        event.preventDefault();
        if (busy || !valid) return;

        const saved = await onSave({
            questionText: questionText.trim(),
            points: Number(points),
            options: options.map((option, index) => ({
                optionText: option.trim(),
                correct: index === correctIndex,
                displayOrder: index + 1
            }))
        });

        if (saved) {
            setQuestionText("");
            setPoints(10);
            setOptions(["", "", "", ""]);
            setCorrectIndex(0);
        }
    }

    const valid =
        questionText.trim() !== "" &&
        Number.isInteger(Number(points)) &&
        Number(points) > 0 &&
        Number(points) <= 2147483647 &&
        options.every(option => option.trim() !== "");

    return (
        <form
            className="m4-card m4-editor-form"
            onSubmit={handleSubmit}
        >
            <h2>Add a question</h2>

            <label>
                Question text
                <textarea
                    required
                    disabled={busy}
                    rows={3}
                    value={questionText}
                    onChange={event =>
                        setQuestionText(event.target.value)
                    }
                />
            </label>

            <label>
                Points
                <input
                    type="number"
                    min={1}
                    max={2147483647}
                    disabled={busy}
                    step={1}
                    required
                    value={points}
                    onChange={event =>
                        setPoints(event.target.value)
                    }
                />
            </label>

            <fieldset disabled={busy}>
                <legend>Answer options</legend>

                <p className="m4-page-description">
                    Select the radio button beside the correct answer.
                </p>

                {options.map((option, index) => (
                    <div
                        className="m4-option-editor"
                        key={index}
                    >
                        <input
                            type="radio"
                            name={radioName}
                            aria-label={`Option ${index + 1} is correct`}
                            checked={correctIndex === index}
                            onChange={() => setCorrectIndex(index)}
                        />

                        <input
                            type="text"
                            required
                            aria-label={`Option ${index + 1}`}
                            placeholder={`Option ${index + 1}`}
                            value={option}
                            onChange={event =>
                                updateOption(index, event.target.value)
                            }
                        />
                    </div>
                ))}
            </fieldset>

            <Button
                type="submit"
                className="m4-button-primary"
                disabled={busy || !valid}
            >
                {busy ? "Saving..." : "Add question"}
            </Button>
        </form>
    );
}
