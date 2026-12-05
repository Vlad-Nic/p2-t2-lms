import { useState } from 'react';
import Button from '../../../../components/atoms/Button.jsx';
import Card from '../atoms/Card.jsx';

const MAX_INT = 2147483647;
const validInteger = value => Number.isInteger(Number(value)) && Number(value) > 0 && Number(value) <= MAX_INT;
const nextOrder = items => Math.max(0, ...items.map(item => item.displayOrder)) + 1;

function QuestionMetadataForm({ question, busy, onSave, onCancel }) {
    const [text, setText] = useState(question.questionText);
    const [points, setPoints] = useState(String(question.points));
    const [order, setOrder] = useState(String(question.displayOrder));
    const valid = text.trim() && validInteger(points) && validInteger(order);
    return <form className="m4-editor-form m4-inline-editor" onSubmit={event => {
        event.preventDefault();
        if (!busy && valid) onSave({ questionText: text.trim(), points: Number(points), displayOrder: Number(order) });
    }}>
        <label>Edit question text<textarea required value={text} disabled={busy} onChange={e => setText(e.target.value)} /></label>
        <label>Edit question points<input required type="number" min="1" max={MAX_INT} step="1" value={points} disabled={busy} onChange={e => setPoints(e.target.value)} /></label>
        <label>Question display order<input required type="number" min="1" max={MAX_INT} step="1" value={order} disabled={busy} onChange={e => setOrder(e.target.value)} /></label>
        <div className="m4-trainer-actions">
            <Button type="submit" className="m4-button-primary" disabled={busy || !valid}>Save question</Button>
            <Button className="m4-button-secondary" disabled={busy} onClick={onCancel}>Cancel</Button>
        </div>
    </form>;
}

function OptionForm({ option, defaultOrder, busy, onSave, onCancel }) {
    const [text, setText] = useState(option?.optionText ?? '');
    const [correct, setCorrect] = useState(option?.correct ?? false);
    const [order, setOrder] = useState(String(option?.displayOrder ?? defaultOrder));
    const valid = text.trim() && validInteger(order);
    return <form className="m4-editor-form m4-inline-editor" onSubmit={event => {
        event.preventDefault();
        if (!busy && valid) onSave({ optionText: text.trim(), correct, displayOrder: Number(order) });
    }}>
        <label>Answer text<input required value={text} disabled={busy} onChange={e => setText(e.target.value)} /></label>
        <label>Option display order<input required type="number" min="1" max={MAX_INT} step="1" value={order} disabled={busy} onChange={e => setOrder(e.target.value)} /></label>
        <label className="m4-correct-toggle"><input type="checkbox" checked={correct} disabled={busy} onChange={e => setCorrect(e.target.checked)} /> Correct answer</label>
        <div className="m4-trainer-actions">
            <Button type="submit" className="m4-button-primary" disabled={busy || !valid}>Save option</Button>
            <Button className="m4-button-secondary" disabled={busy} onClick={onCancel}>Cancel</Button>
        </div>
    </form>;
}

export default function QuestionManagement({ questions, editable, busy, onUpdateQuestion, onDeleteQuestion, onAddOption, onUpdateOption, onDeleteOption }) {
    const [editor, setEditor] = useState(null);
    const cancel = () => setEditor(null);
    async function save(operation) {
        if (await operation()) cancel();
    }
    const locked = busy || Boolean(editor);
    return <Card as="section">
        <h2>Assessment questions</h2>
        {questions.length === 0 && <p>No questions added yet.</p>}
        {questions.map((question, index) => <article className="m4-trainer-question" key={question.id}>
            <p className="m4-eyebrow">QUESTION {index + 1} · {question.points} POINTS</p>
            <h3>{question.questionText}</h3>
            {editable && <div className="m4-trainer-actions">
                <Button className="m4-button-secondary" disabled={locked} onClick={() => setEditor({ type: 'question', questionId: question.id })}>Edit question</Button>
                <Button className="m4-button-danger" disabled={locked} onClick={() => onDeleteQuestion(question.id)}>Delete question</Button>
                <Button className="m4-button-secondary" disabled={locked} onClick={() => setEditor({ type: 'add', questionId: question.id })}>Add option</Button>
            </div>}
            {editable && editor?.type === 'question' && editor.questionId === question.id && <QuestionMetadataForm question={question} busy={busy} onCancel={cancel} onSave={data => save(() => onUpdateQuestion(question.id, data))} />}
            {question.options.length === 0 && <p>No answer options yet.</p>}
            {question.options.map(option => <div key={option.id} className={'m4-trainer-option' + (option.correct ? ' m4-correct-option' : '')}>
                <span>{option.optionText}</span>
                {option.correct && <strong>Correct answer</strong>}
                {editable && <div className="m4-trainer-actions">
                    <Button className="m4-button-secondary" disabled={locked} onClick={() => setEditor({ type: 'option', questionId: question.id, optionId: option.id })}>Edit option</Button>
                    <Button className="m4-button-danger" disabled={locked} onClick={() => onDeleteOption(question.id, option.id)}>Delete option</Button>
                </div>}
                {editable && editor?.type === 'option' && editor.questionId === question.id && editor.optionId === option.id && <OptionForm option={option} busy={busy} onCancel={cancel} onSave={data => save(() => onUpdateOption(question.id, option.id, data))} />}
            </div>)}
            {editable && editor?.type === 'add' && editor.questionId === question.id && <OptionForm defaultOrder={nextOrder(question.options)} busy={busy} onCancel={cancel} onSave={data => save(() => onAddOption(question.id, data))} />}
        </article>)}
    </Card>;
}
