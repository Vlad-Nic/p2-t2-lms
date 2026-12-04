import { loadSession } from "../../identity/services/session.js";

export const demoCourses = [
    {
        id: 101,
        title: "Java Fundamentals",
        category: "DEVELOPMENT",
        description: "Build a strong foundation in Java programming."
    },
    {
        id: 102,
        title: "Foundations of SQL",
        category: "DATA",
        description: "Learn to query and manage relational databases."
    },
    {
        id: 103,
        title: "Build with JavaScript",
        category: "DEVELOPMENT",
        description: "Create interactive web applications."
    }
];

let enrollments = [];
let nextId = 1;

function currentLearnerId() {
    const id = loadSession()?.user?.id;

    if (id == null) {
        throw new Error("Authentication required.");
    }

    return id;
}

export const enrollmentMock = {

    async enroll(courseId) {
        const learnerId = currentLearnerId();

        const existing = enrollments.find(
            e => e.courseId === courseId &&
                 e.learnerId === learnerId
        );

        if (existing) {
            if (existing.status !== "CANCELLED") {
                throw new Error(
                    "You are already enrolled in this course."
                );
            }

            existing.status = "ACTIVE";
            return { ...existing };
        }

        const enrollment = {
            id: nextId++,
            learnerId,
            courseId,
            status: "ACTIVE",
            enrolledAt: new Date().toISOString()
        };

        enrollments.push(enrollment);

        return { ...enrollment };
    },

    async getEnrollments() {
        const learnerId = currentLearnerId();

        return enrollments
            .filter(e =>
                e.learnerId === learnerId &&
                e.status !== "CANCELLED"
            )
            .map(e => ({ ...e }));
    },

    async getEnrollment(enrollmentId) {
        const learnerId = currentLearnerId();

        const enrollment = enrollments.find(
            e => e.id === enrollmentId &&
                 e.learnerId === learnerId
        );

        if (!enrollment) {
            throw new Error("Enrollment not found.");
        }

        return { ...enrollment };
    },

    async cancelEnrollment(enrollmentId) {
        const learnerId = currentLearnerId();

        const enrollment = enrollments.find(
            e => e.id === enrollmentId &&
                 e.learnerId === learnerId
        );

        if (!enrollment) {
            throw new Error("Enrollment not found.");
        }

        enrollment.status = "CANCELLED";
    }
};