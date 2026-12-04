
import { loadSession } from "../../identity/services/session.js";
import { enrollmentMock } from "./enrollmentMock.js";

const assessments = [
    {
        id: 1,
        courseId: 101,
        title: "Java Fundamentals Quiz",
        description: "Test your understanding of core Java concepts.",
        status: "PUBLISHED",
        passingPercentage: 70
    }
];

const questions = [
    {
        id: 1,
        questionText: "Which keyword is used to inherit a class in Java?",
        points: 10,
        displayOrder: 1,
        options: [
            { id: 1, optionText: "implements", displayOrder: 1 },
            { id: 2, optionText: "extends", displayOrder: 2 },
            { id: 3, optionText: "inherits", displayOrder: 3 },
            { id: 4, optionText: "super", displayOrder: 4 }
        ]
    },
    {
        id: 2,
        questionText: "Which data type stores true or false values?",
        points: 10,
        displayOrder: 2,
        options: [
            { id: 5, optionText: "int", displayOrder: 1 },
            { id: 6, optionText: "String", displayOrder: 2 },
            { id: 7, optionText: "boolean", displayOrder: 3 },
            { id: 8, optionText: "double", displayOrder: 4 }
        ]
    },
    {
        id: 3,
        questionText: "Which collection prevents duplicate elements?",
        points: 10,
        displayOrder: 3,
        options: [
            { id: 9, optionText: "ArrayList", displayOrder: 1 },
            { id: 10, optionText: "LinkedList", displayOrder: 2 },
            { id: 11, optionText: "HashSet", displayOrder: 3 },
            { id: 12, optionText: "Array", displayOrder: 4 }
        ]
    },
    {
        id: 4,
        questionText: "Which principle hides internal implementation details?",
        points: 10,
        displayOrder: 4,
        options: [
            { id: 13, optionText: "Encapsulation", displayOrder: 1 },
            { id: 14, optionText: "Compilation", displayOrder: 2 },
            { id: 15, optionText: "Iteration", displayOrder: 3 },
            { id: 16, optionText: "Instantiation", displayOrder: 4 }
        ]
    },
    {
        id: 5,
        questionText: "Which block executes after try and catch, even when an exception occurs?",
        points: 10,
        displayOrder: 5,
        options: [
            { id: 17, optionText: "throw", displayOrder: 1 },
            { id: 18, optionText: "throws", displayOrder: 2 },
            { id: 19, optionText: "final", displayOrder: 3 },
            { id: 20, optionText: "finally", displayOrder: 4 }
        ]
    }
];

const correctAnswers = {
    1: 2,
    2: 7,
    3: 11,
    4: 13,
    5: 20
};

const questionBank = new Map([
    [1, questions]
]);

const answerKeys = new Map([
    [1, correctAnswers]
]);

let nextAssessmentId = 2;
let nextQuestionId = 6;
let nextOptionId = 21;

let attempts = [];
let nextAttemptId = 1;
let nextAnswerId = 1;

function currentLearnerId() {
    const id = loadSession()?.user?.id;

    if (id == null) {
        throw new Error("Authentication required.");
    }

    return id;
}

async function requireEnrollment(courseId) {
    const enrollments = await enrollmentMock.getEnrollments();

    const enrollment = enrollments.find(
        e => e.courseId === courseId &&
            e.status !== "CANCELLED"
    );

    if (!enrollment) {
        throw new Error(
            "You must enroll in this course first."
        );
    }

    return enrollment;
}

async function requireAssessment(assessmentId) {
    const assessment = assessments.find(
        a => a.id === assessmentId &&
            a.status === "PUBLISHED"
    );

    if (!assessment) {
        throw new Error("Assessment not found.");
    }

    await requireEnrollment(assessment.courseId);

    return assessment;
}

function requireTrainer() {
    const roles = loadSession()?.user?.roles ?? [];

    if (!roles.includes("TRAINER")) {
        throw new Error("Trainer access required.");
    }
}

export const assessmentMock = {

    async getPublishedAssessments(courseId) {
        await requireEnrollment(courseId);

        return assessments.filter(
            a => a.courseId === courseId &&
                a.status === "PUBLISHED"
        );
    },

    async getLearnerAssessment(assessmentId) {
        const assessment = await requireAssessment(assessmentId);
        const questions = questionBank.get(assessmentId) ?? [];

        return {
            assessment: { ...assessment },
            questions: questions.map(question => ({
                ...question,
                options: question.options.map(option => ({
                    ...option
                }))
            }))
        };
    },

    async submitAssessment(assessmentId, answers) {
        const assessment = await requireAssessment(assessmentId);
        const questions = questionBank.get(assessmentId) ?? [];
        const correctAnswers = answerKeys.get(assessmentId) ?? {};

        const enrollment = await requireEnrollment(
            assessment.courseId
        );

        if (answers.length !== questions.length ||
            new Set(answers.map(a => a.questionId)).size
            !== questions.length) {
            throw new Error("Answer every question before submitting.");
        }

        const gradedAnswers = answers.map(answer => {
            const question = questions.find(
                q => q.id === answer.questionId
            );

            if (!question || !question.options.some(
                o => o.id === answer.selectedOptionId
            )) {
                throw new Error("Invalid answer selection.");
            }

            return {
                id: nextAnswerId++,
                questionId: answer.questionId,
                selectedOptionId: answer.selectedOptionId,
                awardedPoints:
                    correctAnswers[answer.questionId] ===
                        answer.selectedOptionId
                        ? question.points
                        : 0
            };
        });

        const maxScore = questions.reduce(
            (total, question) => total + question.points,
            0
        );

        const score = gradedAnswers.reduce(
            (total, answer) => total + answer.awardedPoints,
            0
        );

        const percentage = score / maxScore * 100;

        const result = {
            attempt: {
                id: nextAttemptId++,
                assessmentId,
                enrollmentId: enrollment.id,
                learnerId: currentLearnerId(),
                score,
                maxScore,
                percentage,
                passed: percentage >= assessment.passingPercentage,
                submittedAt: new Date().toISOString()
            },
            answers: gradedAnswers
        };

        attempts.push(result);

        return result;
    },

    async getAssessmentAttempts(assessmentId) {
        const learnerId = currentLearnerId();

        return attempts
            .filter(result =>
                result.attempt.assessmentId === assessmentId &&
                result.attempt.learnerId === learnerId
            )
            .map(result => result.attempt)
            .reverse();
    },

    async getMyAttempts() {
        const learnerId = currentLearnerId();

        return attempts
            .filter(result =>
                result.attempt.learnerId === learnerId
            )
            .map(result => result.attempt)
            .reverse();
    },

    async getAttemptDetails(attemptId) {
        const learnerId = currentLearnerId();

        const result = attempts.find(
            r => r.attempt.id === attemptId &&
                r.attempt.learnerId === learnerId
        );

        if (!result) {
            throw new Error("Attempt not found.");
        }

        return result;
    },


async getCourseAssessments(courseId) {
        requireTrainer();

        return assessments
            .filter(a => a.courseId === courseId)
            .map(a => ({ ...a }));
    },

    async createAssessment(courseId, data) {
        requireTrainer();

        const assessment = {
            id: nextAssessmentId++,
            courseId,
            title: data.title,
            description: data.description,
            passingPercentage: Number(data.passingPercentage),
            status: "DRAFT"
        };

        assessments.push(assessment);
        questionBank.set(assessment.id, []);
        answerKeys.set(assessment.id, {});

        return { ...assessment };
    },

    async getAssessment(assessmentId) {
        requireTrainer();

        const assessment = assessments.find(
            a => a.id === assessmentId
        );

        if (!assessment) {
            throw new Error("Assessment not found.");
        }

        const key = answerKeys.get(assessmentId) ?? {};

        return {
            assessment: { ...assessment },
            questions: (questionBank.get(assessmentId) ?? [])
                .map(question => ({
                    ...question,
                    options: question.options.map(option => ({
                        ...option,
                        correct: key[question.id] === option.id
                    }))
                }))
        };
    },

    async addQuestion(assessmentId, data) {
        requireTrainer();

        const assessment = assessments.find(
            a => a.id === assessmentId
        );

        if (!assessment || assessment.status !== "DRAFT") {
            throw new Error("Only draft assessments can be edited.");
        }

        const questions = questionBank.get(assessmentId);

        const question = {
            id: nextQuestionId++,
            questionText: data.questionText,
            points: Number(data.points),
            displayOrder: data.displayOrder,
            options: []
        };

        questions.push(question);

        return { ...question };
    },

    async addOption(assessmentId, questionId, data) {
        requireTrainer();

        const assessment = assessments.find(
            a => a.id === assessmentId
        );

        if (!assessment || assessment.status !== "DRAFT") {
            throw new Error("Only draft assessments can be edited.");
        }

        const question = questionBank.get(assessmentId)
            ?.find(q => q.id === questionId);

        if (!question) {
            throw new Error("Question not found.");
        }

        const option = {
            id: nextOptionId++,
            optionText: data.optionText,
            displayOrder: data.displayOrder
        };

        question.options.push(option);

        if (data.correct) {
            answerKeys.get(assessmentId)[questionId] = option.id;
        }

        return { ...option, correct: data.correct };
    },

    async publishAssessment(assessmentId) {
        requireTrainer();

        const assessment = assessments.find(
            a => a.id === assessmentId
        );

        if (!assessment || assessment.status !== "DRAFT") {
            throw new Error("Only draft assessments can be published.");
        }

        const questions = questionBank.get(assessmentId);
        const key = answerKeys.get(assessmentId);

        if (!questions.length) {
            throw new Error("Add at least one question before publishing.");
        }

        if (questions.some(q =>
            q.options.length < 2 ||
            !q.options.some(o => o.id === key[q.id])
        )) {
            throw new Error(
                "Every question needs at least two options and a correct answer."
            );
        }

        assessment.status = "PUBLISHED";

        return { ...assessment };
    },

    async closeAssessment(assessmentId) {
        requireTrainer();

        const assessment = assessments.find(
            a => a.id === assessmentId
        );

        if (!assessment || assessment.status !== "PUBLISHED") {
            throw new Error("Only published assessments can be closed.");
        }

        assessment.status = "CLOSED";

        return { ...assessment };
    },
};
