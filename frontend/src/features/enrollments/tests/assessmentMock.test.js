jest.mock("../../identity/services/session.js", () => ({
    loadSession: jest.fn()
}));

describe("assessmentMock", () => {
    let assessmentMock;
    let loadSession;
    let enrollmentMock;

    const trainerId = 2;
    const courseId = 101;

    const assessmentData = {
        title: "Practice Assessment",
        description: "A practice assessment for learners.",
        passingPercentage: 75
    };

    beforeEach(() => {
        jest.resetModules();

        ({ loadSession } = require(
            "../../identity/services/session.js"
        ));

        ({ assessmentMock } = require(
            "../mocks/assessmentMock.js"
        ));

        ({ enrollmentMock } = require(
            "../mocks/enrollmentMock.js"
        ));

        loadSession.mockReturnValue({
            user: {
                id: trainerId,
                roles: ["TRAINER"]
            }
        });
    });

    test("creates a draft assessment for the specified course", async () => {
        const assessment = await assessmentMock.createAssessment(
            courseId,
            assessmentData
        );

        expect(assessment).toEqual({
            id: 2,
            courseId,
            title: assessmentData.title,
            description: assessmentData.description,
            passingPercentage: 75,
            status: "DRAFT"
        });
    });

    test("generates unique IDs for newly created assessments", async () => {
        const first = await assessmentMock.createAssessment(
            courseId,
            assessmentData
        );

        const second = await assessmentMock.createAssessment(
            courseId,
            assessmentData
        );

        expect(first.id).toBe(2);
        expect(second.id).toBe(3);
    });

    test("initializes a new assessment without questions", async () => {
        const created = await assessmentMock.createAssessment(
            courseId,
            assessmentData
        );

        const details = await assessmentMock.getAssessment(
            created.id
        );

        expect(details).toEqual({
            assessment: created,
            questions: []
        });
    });

    test("retrieves the seeded Java Fundamentals assessment", async () => {
        const details = await assessmentMock.getAssessment(1);

        expect(details.assessment).toMatchObject({
            id: 1,
            courseId: 101,
            title: "Java Fundamentals Quiz",
            status: "PUBLISHED",
            passingPercentage: 70
        });

        expect(details.questions).toHaveLength(5);
    });

    test("includes correct answer information in trainer assessment details", async () => {
        const details = await assessmentMock.getAssessment(1);

        const firstQuestion = details.questions[0];

        expect(firstQuestion.options).toHaveLength(4);

        const correctOptions = firstQuestion.options.filter(
            option => option.correct
        );

        expect(correctOptions).toHaveLength(1);
        expect(correctOptions[0].optionText).toBe("extends");
    });

    test("lists assessments belonging to the specified course", async () => {
        const created = await assessmentMock.createAssessment(
            courseId,
            assessmentData
        );

        const assessments = await assessmentMock.getCourseAssessments(
            courseId
        );

        expect(assessments).toHaveLength(2);

        expect(assessments).toEqual(
            expect.arrayContaining([
                expect.objectContaining({ id: 1 }),
                created
            ])
        );
    });

    test("excludes assessments belonging to other courses", async () => {
        const created = await assessmentMock.createAssessment(
            102,
            assessmentData
        );

        const assessments = await assessmentMock.getCourseAssessments(
            102
        );

        expect(assessments).toEqual([created]);
    });

    test("returns an empty list for a course without assessments", async () => {
        await expect(
            assessmentMock.getCourseAssessments(103)
        ).resolves.toEqual([]);
    });

    test("rejects retrieval of a nonexistent assessment", async () => {
        await expect(
            assessmentMock.getAssessment(999)
        ).rejects.toThrow("Assessment not found.");
    });

    test("allows assessment creation by a user with multiple roles including trainer", async () => {
        loadSession.mockReturnValue({
            user: {
                id: trainerId,
                roles: ["LEARNER", "TRAINER"]
            }
        });

        const assessment = await assessmentMock.createAssessment(
            courseId,
            assessmentData
        );

        expect(assessment.status).toBe("DRAFT");
    });

    test.each([
        ["createAssessment", [courseId, assessmentData]],
        ["getCourseAssessments", [courseId]],
        ["getAssessment", [1]]
    ])("rejects learner access to %s", async (method, args) => {
        loadSession.mockReturnValue({
            user: {
                id: 1,
                roles: ["LEARNER"]
            }
        });

        await expect(
            assessmentMock[method](...args)
        ).rejects.toThrow("Trainer access required.");
    });

    test.each([
        ["createAssessment", [courseId, assessmentData]],
        ["getCourseAssessments", [courseId]],
        ["getAssessment", [1]]
    ])("rejects unauthenticated access to %s", async (method, args) => {
        loadSession.mockReturnValue(null);

        await expect(
            assessmentMock[method](...args)
        ).rejects.toThrow("Trainer access required.");
    });

    test.each([
        0,
        -1,
        null,
        undefined,
        1.5
    ])("rejects assessment creation with invalid course ID: %s", async (invalidCourseId) => {
        await expect(
            assessmentMock.createAssessment(
                invalidCourseId,
                assessmentData
            )
        ).rejects.toThrow("A valid course ID is required.");
    });

    test.each([
        "",
        "   ",
        null,
        undefined,
        123
    ])("rejects assessment creation with invalid title: %s", async (invalidTitle) => {
        await expect(
            assessmentMock.createAssessment(courseId, {
                ...assessmentData,
                title: invalidTitle
            })
        ).rejects.toThrow("Assessment title is required.");
    });

    test("rejects assessment titles longer than 255 characters", async () => {
        await expect(
            assessmentMock.createAssessment(courseId, {
                ...assessmentData,
                title: "A".repeat(256)
            })
        ).rejects.toThrow(
            "Assessment title must not exceed 255 characters."
        );
    });

    test("accepts an assessment title of exactly 255 characters", async () => {
        const title = "A".repeat(255);

        const created = await assessmentMock.createAssessment(
            courseId,
            {
                ...assessmentData,
                title
            }
        );

        expect(created.title).toBe(title);
    });

    test("trims leading and trailing whitespace from assessment titles", async () => {
        const created = await assessmentMock.createAssessment(
            courseId,
            {
                ...assessmentData,
                title: "   Practice Assessment   "
            }
        );

        expect(created.title).toBe("Practice Assessment");
    });

    test.each([
        -1,
        101,
        null,
        undefined,
        NaN,
        Infinity,
        "75"
    ])("rejects invalid passing percentage: %s", async (invalidPercentage) => {
        await expect(
            assessmentMock.createAssessment(courseId, {
                ...assessmentData,
                passingPercentage: invalidPercentage
            })
        ).rejects.toThrow(
            "Passing percentage must be a number between 0 and 100."
        );
    });

    test.each([
        0,
        50,
        100
    ])("accepts a valid passing percentage of %s", async (percentage) => {
        const created = await assessmentMock.createAssessment(
            courseId,
            {
                ...assessmentData,
                passingPercentage: percentage
            }
        );

        expect(created.passingPercentage).toBe(percentage);
    });

    test("rejects fractional passing percentages on create and update", async () => {
        const created = await assessmentMock.createAssessment(courseId, assessmentData);
        const fractional = { ...assessmentData, passingPercentage: 75.5 };
        await expect(assessmentMock.createAssessment(courseId, fractional))
            .rejects.toThrow("Passing percentage must be a whole number.");
        await expect(assessmentMock.updateAssessment(created.id, fractional))
            .rejects.toThrow("Passing percentage must be a whole number.");
        expect((await assessmentMock.getAssessment(created.id)).assessment.passingPercentage).toBe(75);
        expect(await assessmentMock.getCourseAssessments(courseId)).toHaveLength(2);
    });

    test("does not persist an assessment when validation fails", async () => {
        await expect(
            assessmentMock.createAssessment(courseId, {
                ...assessmentData,
                title: ""
            })
        ).rejects.toThrow();

        const assessments = await assessmentMock.getCourseAssessments(
            courseId
        );

        expect(assessments).toHaveLength(1);
        expect(assessments[0].id).toBe(1);
    });

    test("does not consume an assessment ID when validation fails", async () => {
        await expect(
            assessmentMock.createAssessment(courseId, {
                ...assessmentData,
                passingPercentage: 101
            })
        ).rejects.toThrow();

        const created = await assessmentMock.createAssessment(
            courseId,
            assessmentData
        );

        expect(created.id).toBe(2);
    });

    test("updates the editable fields of a draft assessment", async () => {
        const created = await assessmentMock.createAssessment(
            courseId,
            assessmentData
        );

        const updatedData = {
            title: "Updated Assessment",
            description: "Updated description.",
            passingPercentage: 85
        };

        const updated = await assessmentMock.updateAssessment(
            created.id,
            updatedData
        );

        expect(updated).toEqual({
            ...created,
            ...updatedData
        });

        const details = await assessmentMock.getAssessment(
            created.id
        );

        expect(details.assessment).toEqual(updated);
    });

    test("preserves immutable assessment fields during an update", async () => {
        const created = await assessmentMock.createAssessment(
            courseId,
            assessmentData
        );

        const updated = await assessmentMock.updateAssessment(
            created.id,
            {
                ...assessmentData,
                title: "Updated Assessment",
                id: 999,
                courseId: 102,
                status: "PUBLISHED"
            }
        );

        expect(updated.id).toBe(created.id);
        expect(updated.courseId).toBe(created.courseId);
        expect(updated.status).toBe("DRAFT");
        expect(updated.title).toBe("Updated Assessment");
    });

    test("rejects updates to a nonexistent assessment", async () => {
        await expect(
            assessmentMock.updateAssessment(999, assessmentData)
        ).rejects.toThrow("Assessment not found.");
    });

    test("rejects updates to a published assessment", async () => {
        await expect(
            assessmentMock.updateAssessment(1, assessmentData)
        ).rejects.toThrow(
            "Only draft assessments can be modified."
        );
    });

    test("rejects updates to a closed assessment", async () => {
        await assessmentMock.closeAssessment(1);

        await expect(
            assessmentMock.updateAssessment(1, assessmentData)
        ).rejects.toThrow(
            "Only draft assessments can be modified."
        );
    });

    test("rejects assessment updates by a learner", async () => {
        const created = await assessmentMock.createAssessment(
            courseId,
            assessmentData
        );

        loadSession.mockReturnValue({
            user: {
                id: 1,
                roles: ["LEARNER"]
            }
        });

        await expect(
            assessmentMock.updateAssessment(
                created.id,
                assessmentData
            )
        ).rejects.toThrow("Trainer access required.");
    });

    test("rejects unauthenticated assessment updates", async () => {
        const created = await assessmentMock.createAssessment(
            courseId,
            assessmentData
        );

        loadSession.mockReturnValue(null);

        await expect(
            assessmentMock.updateAssessment(
                created.id,
                assessmentData
            )
        ).rejects.toThrow("Trainer access required.");
    });

    test("rejects assessment updates with a blank title", async () => {
        const created = await assessmentMock.createAssessment(
            courseId,
            assessmentData
        );

        await expect(
            assessmentMock.updateAssessment(created.id, {
                ...assessmentData,
                title: "   "
            })
        ).rejects.toThrow("Assessment title is required.");
    });

    test("rejects assessment updates with titles exceeding 255 characters", async () => {
        const created = await assessmentMock.createAssessment(
            courseId,
            assessmentData
        );

        await expect(
            assessmentMock.updateAssessment(created.id, {
                ...assessmentData,
                title: "A".repeat(256)
            })
        ).rejects.toThrow(
            "Assessment title must not exceed 255 characters."
        );
    });

    test("rejects assessment updates with invalid passing percentages", async () => {
        const created = await assessmentMock.createAssessment(
            courseId,
            assessmentData
        );

        await expect(
            assessmentMock.updateAssessment(created.id, {
                ...assessmentData,
                passingPercentage: 101
            })
        ).rejects.toThrow(
            "Passing percentage must be a number between 0 and 100."
        );
    });

    test("trims whitespace from updated assessment titles", async () => {
        const created = await assessmentMock.createAssessment(
            courseId,
            assessmentData
        );

        const updated = await assessmentMock.updateAssessment(
            created.id,
            {
                ...assessmentData,
                title: "   Updated Assessment   "
            }
        );

        expect(updated.title).toBe("Updated Assessment");
    });

    test("preserves the original assessment when an update fails validation", async () => {
        const created = await assessmentMock.createAssessment(
            courseId,
            assessmentData
        );

        await expect(
            assessmentMock.updateAssessment(created.id, {
                title: "Changed Title",
                description: "Changed description.",
                passingPercentage: 101
            })
        ).rejects.toThrow();

        const details = await assessmentMock.getAssessment(
            created.id
        );

        expect(details.assessment).toEqual(created);
    });

    test("preserves existing questions when updating an assessment", async () => {
        const created = await assessmentMock.createAssessment(
            courseId,
            assessmentData
        );

        await assessmentMock.addQuestion(created.id, {
            questionText: "What is Java?",
            points: 10,
            displayOrder: 1
        });

        const before = await assessmentMock.getAssessment(
            created.id
        );

        await assessmentMock.updateAssessment(created.id, {
            ...assessmentData,
            title: "Updated Assessment"
        });

        const after = await assessmentMock.getAssessment(
            created.id
        );

        expect(before.questions).toHaveLength(1);
        expect(after.questions).toEqual(before.questions);
        expect(after.assessment.title).toBe("Updated Assessment");
    });

    test("returns a defensive copy after updating an assessment", async () => {
        const created = await assessmentMock.createAssessment(
            courseId,
            assessmentData
        );

        const updated = await assessmentMock.updateAssessment(
            created.id,
            {
                ...assessmentData,
                title: "Updated Assessment"
            }
        );

        updated.title = "Unauthorized Change";
        updated.status = "PUBLISHED";

        const details = await assessmentMock.getAssessment(
            created.id
        );

        expect(details.assessment.title).toBe("Updated Assessment");
        expect(details.assessment.status).toBe("DRAFT");
    });

    test("successfully deletes a draft assessment", async () => {
        const created = await assessmentMock.createAssessment(
            courseId,
            assessmentData
        );

        await expect(
            assessmentMock.deleteAssessment(created.id)
        ).resolves.toBeUndefined();
    });

    test("excludes deleted assessments from course assessment listings", async () => {
        const created = await assessmentMock.createAssessment(
            courseId,
            assessmentData
        );

        await assessmentMock.deleteAssessment(created.id);

        const assessments = await assessmentMock.getCourseAssessments(
            courseId
        );

        expect(assessments).toHaveLength(1);
        expect(assessments[0].id).toBe(1);

        expect(
            assessments.some(item => item.id === created.id)
        ).toBe(false);
    });

    test("rejects retrieval of a deleted assessment", async () => {
        const created = await assessmentMock.createAssessment(
            courseId,
            assessmentData
        );

        await assessmentMock.deleteAssessment(created.id);

        await expect(
            assessmentMock.getAssessment(created.id)
        ).rejects.toThrow("Assessment not found.");
    });

    test("rejects deletion of a nonexistent assessment", async () => {
        await expect(
            assessmentMock.deleteAssessment(999)
        ).rejects.toThrow("Assessment not found.");
    });

    test("rejects repeated deletion of the same assessment", async () => {
        const created = await assessmentMock.createAssessment(
            courseId,
            assessmentData
        );

        await assessmentMock.deleteAssessment(created.id);

        await expect(
            assessmentMock.deleteAssessment(created.id)
        ).rejects.toThrow("Assessment not found.");
    });

    test("rejects deletion of a published assessment", async () => {
        await expect(
            assessmentMock.deleteAssessment(1)
        ).rejects.toThrow(
            "Only draft assessments can be modified."
        );
    });

    test("rejects deletion of a closed assessment", async () => {
        await assessmentMock.closeAssessment(1);

        await expect(
            assessmentMock.deleteAssessment(1)
        ).rejects.toThrow(
            "Only draft assessments can be modified."
        );
    });

    test("rejects updates to a deleted assessment", async () => {
        const created = await assessmentMock.createAssessment(
            courseId,
            assessmentData
        );

        await assessmentMock.deleteAssessment(created.id);

        await expect(
            assessmentMock.updateAssessment(
                created.id,
                assessmentData
            )
        ).rejects.toThrow("Assessment not found.");
    });

    test.each([
        {
            user: {
                id: 1,
                roles: ["LEARNER"]
            }
        },
        {
            user: {
                id: 3,
                roles: ["ADMIN"]
            }
        },
        null
    ])("rejects unauthorized assessment deletion: %j", async (session) => {
        const created = await assessmentMock.createAssessment(
            courseId,
            assessmentData
        );

        loadSession.mockReturnValue(session);

        await expect(
            assessmentMock.deleteAssessment(created.id)
        ).rejects.toThrow("Trainer access required.");
    });

    test("allows assessment deletion by a user with the trainer role among multiple roles", async () => {
        const created = await assessmentMock.createAssessment(
            courseId,
            assessmentData
        );

        loadSession.mockReturnValue({
            user: {
                id: trainerId,
                roles: ["TRAINER", "LEARNER"]
            }
        });

        await expect(
            assessmentMock.deleteAssessment(created.id)
        ).resolves.toBeUndefined();
    });

    test("does not reuse the ID of a deleted assessment", async () => {
        const first = await assessmentMock.createAssessment(
            courseId,
            assessmentData
        );

        await assessmentMock.deleteAssessment(first.id);

        const second = await assessmentMock.createAssessment(
            courseId,
            assessmentData
        );

        expect(first.id).toBe(2);
        expect(second.id).toBe(3);
    });

    test("preserves unrelated assessments when deleting a draft", async () => {
        const first = await assessmentMock.createAssessment(
            courseId,
            assessmentData
        );

        const second = await assessmentMock.createAssessment(
            courseId,
            {
                ...assessmentData,
                title: "Second Assessment"
            }
        );

        await assessmentMock.deleteAssessment(first.id);

        const assessments = await assessmentMock.getCourseAssessments(
            courseId
        );

        expect(assessments).toHaveLength(2);

        expect(assessments).toEqual(
            expect.arrayContaining([
                expect.objectContaining({ id: 1 }),
                second
            ])
        );
    });

    test("preserves a published assessment after a rejected deletion", async () => {
        const before = await assessmentMock.getAssessment(1);

        await expect(
            assessmentMock.deleteAssessment(1)
        ).rejects.toThrow(
            "Only draft assessments can be modified."
        );

        const after = await assessmentMock.getAssessment(1);

        expect(after).toEqual(before);
    });

    test("preserves a draft assessment after an unauthorized deletion attempt", async () => {
        const created = await assessmentMock.createAssessment(
            courseId,
            assessmentData
        );

        const trainerSession = {
            user: {
                id: trainerId,
                roles: ["TRAINER"]
            }
        };

        loadSession.mockReturnValue({
            user: {
                id: 1,
                roles: ["LEARNER"]
            }
        });

        await expect(
            assessmentMock.deleteAssessment(created.id)
        ).rejects.toThrow("Trainer access required.");

        loadSession.mockReturnValue(trainerSession);

        const details = await assessmentMock.getAssessment(
            created.id
        );

        expect(details.assessment).toEqual(created);
    });

    test("returns a defensive copy when creating an assessment", async () => {
        const created = await assessmentMock.createAssessment(
            courseId,
            assessmentData
        );

        const assessmentId = created.id;

        created.title = "Unauthorized Change";
        created.status = "PUBLISHED";

        const details = await assessmentMock.getAssessment(
            assessmentId
        );

        expect(details.assessment.title).toBe(
            assessmentData.title
        );

        expect(details.assessment.status).toBe("DRAFT");
    });

    test("returns defensive copies in course assessment listings", async () => {
        const assessments =
            await assessmentMock.getCourseAssessments(courseId);

        assessments[0].title = "Unauthorized Change";
        assessments[0].status = "DRAFT";

        const details = await assessmentMock.getAssessment(1);

        expect(details.assessment.title).toBe(
            "Java Fundamentals Quiz"
        );

        expect(details.assessment.status).toBe("PUBLISHED");
    });

    test("returns a defensive copy of assessment details", async () => {
        const details = await assessmentMock.getAssessment(1);

        details.assessment.title = "Unauthorized Change";
        details.assessment.status = "DRAFT";

        const retrieved = await assessmentMock.getAssessment(1);

        expect(retrieved.assessment.title).toBe(
            "Java Fundamentals Quiz"
        );

        expect(retrieved.assessment.status).toBe("PUBLISHED");
    });

    test("returns defensive copies of nested question objects", async () => {
        const details = await assessmentMock.getAssessment(1);

        const originalText = details.questions[0].questionText;
        const originalPoints = details.questions[0].points;

        details.questions[0].questionText = "Changed Question";
        details.questions[0].points = 999;

        const retrieved = await assessmentMock.getAssessment(1);

        expect(retrieved.questions[0].questionText).toBe(
            originalText
        );

        expect(retrieved.questions[0].points).toBe(
            originalPoints
        );
    });

    test("returns defensive copies of nested answer options", async () => {
        const details = await assessmentMock.getAssessment(1);

        const option = details.questions[0].options[0];

        const originalText = option.optionText;
        const originalCorrect = option.correct;

        option.optionText = "Changed Option";
        option.correct = !originalCorrect;

        const retrieved = await assessmentMock.getAssessment(1);

        expect(
            retrieved.questions[0].options[0].optionText
        ).toBe(originalText);

        expect(
            retrieved.questions[0].options[0].correct
        ).toBe(originalCorrect);
    });

    test("protects stored question and option arrays", async () => {
        const details = await assessmentMock.getAssessment(1);

        details.questions[0].options.length = 0;
        details.questions.length = 0;

        const retrieved = await assessmentMock.getAssessment(1);

        expect(retrieved.questions).toHaveLength(5);

        expect(
            retrieved.questions[0].options
        ).toHaveLength(4);
    });

    test("does not mutate the original assessment creation request", async () => {
        const request = {
            ...assessmentData,
            title: "   Practice Assessment   "
        };

        const original = { ...request };

        await assessmentMock.createAssessment(
            courseId,
            request
        );

        expect(request).toEqual(original);
    });

    test("does not mutate the original assessment update request", async () => {
        const created = await assessmentMock.createAssessment(
            courseId,
            assessmentData
        );

        const request = {
            ...assessmentData,
            title: "   Updated Assessment   "
        };

        const original = { ...request };

        await assessmentMock.updateAssessment(
            created.id,
            request
        );

        expect(request).toEqual(original);
    });

    describe("question management", () => {
        const questionData = {
            questionText: "What is encapsulation?",
            points: 10,
            displayOrder: 1
        };

        async function createDraftAssessment() {
            return assessmentMock.createAssessment(
                courseId,
                assessmentData
            );
        }

        test("creates a question with the expected response structure", async () => {
            const assessment = await createDraftAssessment();

            const question = await assessmentMock.addQuestion(
                assessment.id,
                questionData
            );

            expect(question).toEqual({
                id: 6,
                assessmentId: assessment.id,
                questionText: questionData.questionText,
                points: 10,
                displayOrder: 1
            });
        });

        test("persists a newly created question in assessment details", async () => {
            const assessment = await createDraftAssessment();

            const question = await assessmentMock.addQuestion(
                assessment.id,
                questionData
            );

            const details = await assessmentMock.getAssessment(
                assessment.id
            );

            expect(details.questions).toHaveLength(1);

            expect(details.questions[0]).toMatchObject({
                id: question.id,
                questionText: questionData.questionText,
                points: 10,
                displayOrder: 1,
                options: []
            });
        });

        test("generates unique IDs for newly created questions", async () => {
            const assessment = await createDraftAssessment();

            const first = await assessmentMock.addQuestion(
                assessment.id,
                questionData
            );

            const second = await assessmentMock.addQuestion(
                assessment.id,
                {
                    ...questionData,
                    displayOrder: 2
                }
            );

            expect(first.id).toBe(6);
            expect(second.id).toBe(7);
        });

        test("isolates questions belonging to different assessments", async () => {
            const first = await createDraftAssessment();
            const second = await createDraftAssessment();

            await assessmentMock.addQuestion(
                first.id,
                questionData
            );

            const firstDetails = await assessmentMock.getAssessment(
                first.id
            );

            const secondDetails = await assessmentMock.getAssessment(
                second.id
            );

            expect(firstDetails.questions).toHaveLength(1);
            expect(secondDetails.questions).toEqual([]);
        });

        test("rejects question creation for a nonexistent assessment", async () => {
            await expect(
                assessmentMock.addQuestion(999, questionData)
            ).rejects.toThrow("Assessment not found.");
        });

        test("rejects question creation for a deleted assessment", async () => {
            const assessment = await createDraftAssessment();

            await assessmentMock.deleteAssessment(assessment.id);

            await expect(
                assessmentMock.addQuestion(
                    assessment.id,
                    questionData
                )
            ).rejects.toThrow("Assessment not found.");
        });

        test("rejects question creation for a published assessment", async () => {
            await expect(
                assessmentMock.addQuestion(1, questionData)
            ).rejects.toThrow(
                "Only draft assessments can be modified."
            );
        });

        test("rejects question creation for a closed assessment", async () => {
            await assessmentMock.closeAssessment(1);

            await expect(
                assessmentMock.addQuestion(1, questionData)
            ).rejects.toThrow(
                "Only draft assessments can be modified."
            );
        });

        test.each([
            { user: { id: 1, roles: ["LEARNER"] } },
            { user: { id: 3, roles: ["ADMIN"] } },
            null
        ])("rejects unauthorized question creation: %j", async (session) => {
            const assessment = await createDraftAssessment();

            loadSession.mockReturnValue(session);

            await expect(
                assessmentMock.addQuestion(
                    assessment.id,
                    questionData
                )
            ).rejects.toThrow("Trainer access required.");
        });

        test.each([
            "",
            "   ",
            null,
            undefined,
            123
        ])("rejects invalid question text: %s", async (invalidText) => {
            const assessment = await createDraftAssessment();

            await expect(
                assessmentMock.addQuestion(assessment.id, {
                    ...questionData,
                    questionText: invalidText
                })
            ).rejects.toThrow("Question text is required.");
        });

        test("trims leading and trailing whitespace from question text", async () => {
            const assessment = await createDraftAssessment();

            const question = await assessmentMock.addQuestion(
                assessment.id,
                {
                    ...questionData,
                    questionText: "   What is encapsulation?   "
                }
            );

            expect(question.questionText).toBe(
                "What is encapsulation?"
            );
        });

        test.each([
            null,
            undefined
        ])("rejects missing question points: %s", async (points) => {
            const assessment = await createDraftAssessment();

            await expect(
                assessmentMock.addQuestion(assessment.id, {
                    ...questionData,
                    points
                })
            ).rejects.toThrow("Question points are required.");
        });

        test.each([
            0,
            -1,
            1.5,
            NaN,
            Infinity,
            "10"
        ])("rejects invalid question points: %s", async (points) => {
            const assessment = await createDraftAssessment();

            await expect(
                assessmentMock.addQuestion(assessment.id, {
                    ...questionData,
                    points
                })
            ).rejects.toThrow(
                "Question points must be greater than zero."
            );
        });

        test.each([
            null,
            undefined
        ])("rejects missing display order: %s", async (displayOrder) => {
            const assessment = await createDraftAssessment();

            await expect(
                assessmentMock.addQuestion(assessment.id, {
                    ...questionData,
                    displayOrder
                })
            ).rejects.toThrow("Display order is required.");
        });

        test.each([
            0,
            -1,
            1.5,
            NaN,
            Infinity,
            "1"
        ])("rejects invalid display order: %s", async (displayOrder) => {
            const assessment = await createDraftAssessment();

            await expect(
                assessmentMock.addQuestion(assessment.id, {
                    ...questionData,
                    displayOrder
                })
            ).rejects.toThrow(
                "Display order must be greater than zero."
            );
        });

        test("does not persist a question when validation fails", async () => {
            const assessment = await createDraftAssessment();

            await expect(
                assessmentMock.addQuestion(assessment.id, {
                    ...questionData,
                    points: 0
                })
            ).rejects.toThrow();

            const details = await assessmentMock.getAssessment(
                assessment.id
            );

            expect(details.questions).toEqual([]);
        });

        test("does not consume a question ID when validation fails", async () => {
            const assessment = await createDraftAssessment();

            await expect(
                assessmentMock.addQuestion(assessment.id, {
                    ...questionData,
                    questionText: ""
                })
            ).rejects.toThrow();

            const question = await assessmentMock.addQuestion(
                assessment.id,
                questionData
            );

            expect(question.id).toBe(6);
        });

        test("returns a defensive question creation response", async () => {
            const assessment = await createDraftAssessment();

            const question = await assessmentMock.addQuestion(
                assessment.id,
                questionData
            );

            question.questionText = "Unauthorized Change";
            question.points = 999;

            const details = await assessmentMock.getAssessment(
                assessment.id
            );

            expect(details.questions[0].questionText).toBe(
                questionData.questionText
            );

            expect(details.questions[0].points).toBe(10);
        });

        test("retrieves standalone question responses for an assessment", async () => {
            const assessment = await createDraftAssessment();

            const created = await assessmentMock.addQuestion(
                assessment.id,
                questionData
            );

            const questions = await assessmentMock.getQuestions(
                assessment.id
            );

            expect(questions).toEqual([
                {
                    id: created.id,
                    assessmentId: assessment.id,
                    questionText: questionData.questionText,
                    points: 10,
                    displayOrder: 1
                }
            ]);
        });

        test("returns an empty question list for a new assessment", async () => {
            const assessment = await createDraftAssessment();

            await expect(
                assessmentMock.getQuestions(assessment.id)
            ).resolves.toEqual([]);
        });

        test("retrieves questions from a published assessment", async () => {
            const questions = await assessmentMock.getQuestions(1);

            expect(questions).toHaveLength(5);

            expect(questions[0]).toMatchObject({
                id: 1,
                assessmentId: 1,
                points: 10,
                displayOrder: 1
            });
        });

        test("retrieves questions from a closed assessment", async () => {
            await assessmentMock.closeAssessment(1);

            const questions = await assessmentMock.getQuestions(1);

            expect(questions).toHaveLength(5);
        });

        test("excludes questions belonging to other assessments", async () => {
            const first = await createDraftAssessment();
            const second = await createDraftAssessment();

            const firstQuestion = await assessmentMock.addQuestion(
                first.id,
                questionData
            );

            await assessmentMock.addQuestion(
                second.id,
                {
                    ...questionData,
                    questionText: "What is inheritance?"
                }
            );

            const questions = await assessmentMock.getQuestions(
                first.id
            );

            expect(questions).toEqual([firstQuestion]);
        });

        test("sorts questions by ascending display order", async () => {
            const assessment = await createDraftAssessment();

            for (const displayOrder of [3, 1, 2]) {
                await assessmentMock.addQuestion(
                    assessment.id,
                    {
                        ...questionData,
                        displayOrder
                    }
                );
            }

            const questions = await assessmentMock.getQuestions(
                assessment.id
            );

            expect(
                questions.map(question => question.displayOrder)
            ).toEqual([1, 2, 3]);
        });

        test("sorts questions with identical display orders by ID", async () => {
            const assessment = await createDraftAssessment();

            const first = await assessmentMock.addQuestion(
                assessment.id,
                questionData
            );

            const second = await assessmentMock.addQuestion(
                assessment.id,
                questionData
            );

            const questions = await assessmentMock.getQuestions(
                assessment.id
            );

            expect(
                questions.map(question => question.id)
            ).toEqual([first.id, second.id]);
        });

        test("rejects question retrieval for a nonexistent assessment", async () => {
            await expect(
                assessmentMock.getQuestions(999)
            ).rejects.toThrow("Assessment not found.");
        });

        test("rejects question retrieval for a deleted assessment", async () => {
            const assessment = await createDraftAssessment();

            await assessmentMock.addQuestion(
                assessment.id,
                questionData
            );

            await assessmentMock.deleteAssessment(
                assessment.id
            );

            await expect(
                assessmentMock.getQuestions(assessment.id)
            ).rejects.toThrow("Assessment not found.");
        });

        test.each([
            { user: { id: 1, roles: ["LEARNER"] } },
            { user: { id: 3, roles: ["ADMIN"] } },
            null
        ])("rejects unauthorized question retrieval: %j", async (session) => {
            loadSession.mockReturnValue(session);

            await expect(
                assessmentMock.getQuestions(1)
            ).rejects.toThrow("Trainer access required.");
        });

        test("allows question retrieval by a user with multiple roles including trainer", async () => {
            loadSession.mockReturnValue({
                user: {
                    id: trainerId,
                    roles: ["LEARNER", "TRAINER"]
                }
            });

            const questions = await assessmentMock.getQuestions(1);

            expect(questions).toHaveLength(5);
        });

        test("returns defensive copies of standalone question responses", async () => {
            const assessment = await createDraftAssessment();

            await assessmentMock.addQuestion(
                assessment.id,
                questionData
            );

            const questions = await assessmentMock.getQuestions(
                assessment.id
            );

            questions[0].questionText = "Unauthorized Change";
            questions[0].points = 999;
            questions[0].displayOrder = 99;

            const retrieved = await assessmentMock.getQuestions(
                assessment.id
            );

            expect(retrieved[0]).toMatchObject({
                questionText: questionData.questionText,
                points: 10,
                displayOrder: 1
            });
        });

        test("returns an independent question array", async () => {
            const questions = await assessmentMock.getQuestions(1);

            questions.length = 0;

            const retrieved = await assessmentMock.getQuestions(1);

            expect(retrieved).toHaveLength(5);
        });

        test("excludes answer options from standalone question responses", async () => {
            const questions = await assessmentMock.getQuestions(1);

            for (const question of questions) {
                expect(question).not.toHaveProperty("options");
                expect(question).not.toHaveProperty("correct");
            }
        });

        test("updates the editable fields of a draft question", async () => {
            const assessment = await createDraftAssessment();

            const created = await assessmentMock.addQuestion(
                assessment.id,
                questionData
            );

            const updatedData = {
                questionText: "What is inheritance?",
                points: 20,
                displayOrder: 2
            };

            const updated = await assessmentMock.updateQuestion(
                created.id,
                updatedData
            );

            expect(updated).toEqual({
                id: created.id,
                assessmentId: assessment.id,
                ...updatedData
            });

            const questions = await assessmentMock.getQuestions(
                assessment.id
            );

            expect(questions).toEqual([updated]);
        });

        test("preserves immutable question fields during an update", async () => {
            const assessment = await createDraftAssessment();

            const created = await assessmentMock.addQuestion(
                assessment.id,
                questionData
            );

            const updated = await assessmentMock.updateQuestion(
                created.id,
                {
                    ...questionData,
                    questionText: "Updated Question",
                    id: 999,
                    assessmentId: 999
                }
            );

            expect(updated.id).toBe(created.id);
            expect(updated.assessmentId).toBe(assessment.id);
            expect(updated.questionText).toBe("Updated Question");
        });

        test("preserves existing options and correct answers when updating a question", async () => {
            const assessment = await createDraftAssessment();

            const question = await assessmentMock.addQuestion(
                assessment.id,
                questionData
            );

            await assessmentMock.addOption(
                question.id,
                {
                    optionText: "Bundling data and behavior",
                    correct: true,
                    displayOrder: 1
                }
            );

            await assessmentMock.addOption(
                question.id,
                {
                    optionText: "Creating a loop",
                    correct: false,
                    displayOrder: 2
                }
            );

            const before = await assessmentMock.getAssessment(
                assessment.id
            );

            expect(before.questions[0].options).toHaveLength(2);

            await assessmentMock.updateQuestion(question.id, {
                ...questionData,
                points: 20,
                options: []
            });

            const after = await assessmentMock.getAssessment(
                assessment.id
            );

            expect(after.questions[0].options).toEqual(
                before.questions[0].options
            );

            expect(after.questions[0].points).toBe(20);

            expect(
                after.questions[0].options.filter(
                    option => option.correct
                )
            ).toHaveLength(1);
        });

        test("preserves unrelated questions when updating a question", async () => {
            const firstAssessment = await createDraftAssessment();
            const secondAssessment = await createDraftAssessment();

            const first = await assessmentMock.addQuestion(
                firstAssessment.id,
                questionData
            );

            const second = await assessmentMock.addQuestion(
                firstAssessment.id,
                {
                    ...questionData,
                    displayOrder: 2
                }
            );

            const third = await assessmentMock.addQuestion(
                secondAssessment.id,
                questionData
            );

            const updated = await assessmentMock.updateQuestion(
                first.id,
                {
                    ...questionData,
                    points: 50
                }
            );

            expect(
                await assessmentMock.getQuestions(firstAssessment.id)
            ).toEqual([updated, second]);

            expect(
                await assessmentMock.getQuestions(secondAssessment.id)
            ).toEqual([third]);
        });

        test("rejects updates to a nonexistent question", async () => {
            await expect(
                assessmentMock.updateQuestion(999, questionData)
            ).rejects.toThrow("Question not found.");
        });

        test("rejects updates to questions belonging to deleted assessments", async () => {
            const assessment = await createDraftAssessment();

            const question = await assessmentMock.addQuestion(
                assessment.id,
                questionData
            );

            await assessmentMock.deleteAssessment(assessment.id);

            await expect(
                assessmentMock.updateQuestion(
                    question.id,
                    questionData
                )
            ).rejects.toThrow("Assessment not found.");
        });

        test("rejects question updates for a published assessment", async () => {
            await expect(
                assessmentMock.updateQuestion(1, questionData)
            ).rejects.toThrow(
                "Only draft assessments can be modified."
            );
        });

        test("rejects question updates for a closed assessment", async () => {
            await assessmentMock.closeAssessment(1);

            await expect(
                assessmentMock.updateQuestion(1, questionData)
            ).rejects.toThrow(
                "Only draft assessments can be modified."
            );
        });

        test.each([
            { user: { id: 1, roles: ["LEARNER"] } },
            { user: { id: 3, roles: ["ADMIN"] } },
            null
        ])("rejects unauthorized question updates: %j", async (session) => {
            const assessment = await createDraftAssessment();

            const question = await assessmentMock.addQuestion(
                assessment.id,
                questionData
            );

            loadSession.mockReturnValue(session);

            await expect(
                assessmentMock.updateQuestion(
                    question.id,
                    questionData
                )
            ).rejects.toThrow("Trainer access required.");
        });

        test("allows question updates by a user with multiple roles including trainer", async () => {
            const assessment = await createDraftAssessment();

            const question = await assessmentMock.addQuestion(
                assessment.id,
                questionData
            );

            loadSession.mockReturnValue({
                user: {
                    id: trainerId,
                    roles: ["LEARNER", "TRAINER"]
                }
            });

            const updated = await assessmentMock.updateQuestion(
                question.id,
                {
                    ...questionData,
                    points: 25
                }
            );

            expect(updated.points).toBe(25);
        });

        test.each([
            [
                { questionText: "   " },
                "Question text is required."
            ],
            [
                { points: null },
                "Question points are required."
            ],
            [
                { points: 0 },
                "Question points must be greater than zero."
            ],
            [
                { displayOrder: null },
                "Display order is required."
            ],
            [
                { displayOrder: -1 },
                "Display order must be greater than zero."
            ]
        ])("rejects invalid question updates: %j", async (changes, message) => {
            const assessment = await createDraftAssessment();

            const question = await assessmentMock.addQuestion(
                assessment.id,
                questionData
            );

            await expect(
                assessmentMock.updateQuestion(question.id, {
                    ...questionData,
                    ...changes
                })
            ).rejects.toThrow(message);
        });

        test("trims whitespace from updated question text", async () => {
            const assessment = await createDraftAssessment();

            const question = await assessmentMock.addQuestion(
                assessment.id,
                questionData
            );

            const updated = await assessmentMock.updateQuestion(
                question.id,
                {
                    ...questionData,
                    questionText: "   Updated Question   "
                }
            );

            expect(updated.questionText).toBe("Updated Question");
        });

        test("preserves the original question when update validation fails", async () => {
            const assessment = await createDraftAssessment();

            const question = await assessmentMock.addQuestion(
                assessment.id,
                questionData
            );

            const original = { ...question };

            await expect(
                assessmentMock.updateQuestion(question.id, {
                    questionText: "Changed Question",
                    points: 50,
                    displayOrder: 0
                })
            ).rejects.toThrow(
                "Display order must be greater than zero."
            );

            const questions = await assessmentMock.getQuestions(
                assessment.id
            );

            expect(questions).toEqual([original]);
        });

        test("does not consume a new question ID during an update", async () => {
            const assessment = await createDraftAssessment();

            const first = await assessmentMock.addQuestion(
                assessment.id,
                questionData
            );

            await assessmentMock.updateQuestion(first.id, {
                ...questionData,
                points: 20
            });

            const second = await assessmentMock.addQuestion(
                assessment.id,
                {
                    ...questionData,
                    displayOrder: 2
                }
            );

            expect(second.id).toBe(first.id + 1);
        });

        test("returns a defensive copy after updating a question", async () => {
            const assessment = await createDraftAssessment();

            const question = await assessmentMock.addQuestion(
                assessment.id,
                questionData
            );

            const updated = await assessmentMock.updateQuestion(
                question.id,
                {
                    ...questionData,
                    points: 20
                }
            );

            updated.questionText = "Unauthorized Change";
            updated.points = 999;

            const questions = await assessmentMock.getQuestions(
                assessment.id
            );

            expect(questions[0].questionText).toBe(
                questionData.questionText
            );

            expect(questions[0].points).toBe(20);
        });

        test("does not mutate the original question update request", async () => {
            const assessment = await createDraftAssessment();

            const question = await assessmentMock.addQuestion(
                assessment.id,
                questionData
            );

            const request = {
                ...questionData,
                questionText: "   Updated Question   "
            };

            const original = { ...request };

            await assessmentMock.updateQuestion(
                question.id,
                request
            );

            expect(request).toEqual(original);
        });

        test("reflects updated display order in question retrieval", async () => {
            const assessment = await createDraftAssessment();

            const first = await assessmentMock.addQuestion(
                assessment.id,
                questionData
            );

            const second = await assessmentMock.addQuestion(
                assessment.id,
                {
                    ...questionData,
                    displayOrder: 2
                }
            );

            await assessmentMock.updateQuestion(first.id, {
                ...questionData,
                displayOrder: 3
            });

            const questions = await assessmentMock.getQuestions(
                assessment.id
            );

            expect(
                questions.map(question => question.id)
            ).toEqual([second.id, first.id]);
        });

        test("soft deletes a question belonging to a draft assessment", async () => {
            const assessment = await createDraftAssessment();

            const question = await assessmentMock.addQuestion(
                assessment.id,
                questionData
            );

            await expect(
                assessmentMock.deleteQuestion(question.id)
            ).resolves.toBeUndefined();
        });

        test("excludes deleted questions from standalone question retrieval", async () => {
            const assessment = await createDraftAssessment();

            const question = await assessmentMock.addQuestion(
                assessment.id,
                questionData
            );

            await assessmentMock.deleteQuestion(question.id);

            await expect(
                assessmentMock.getQuestions(assessment.id)
            ).resolves.toEqual([]);
        });

        test("excludes deleted questions from assessment details", async () => {
            const assessment = await createDraftAssessment();

            const question = await assessmentMock.addQuestion(
                assessment.id,
                questionData
            );

            await assessmentMock.deleteQuestion(question.id);

            const detail = await assessmentMock.getAssessment(
                assessment.id
            );

            expect(detail.questions).toEqual([]);
        });

        test("preserves other questions when deleting a question", async () => {
            const assessment = await createDraftAssessment();

            const first = await assessmentMock.addQuestion(
                assessment.id,
                questionData
            );

            const second = await assessmentMock.addQuestion(
                assessment.id,
                {
                    ...questionData,
                    displayOrder: 2
                }
            );

            await assessmentMock.deleteQuestion(first.id);

            await expect(
                assessmentMock.getQuestions(assessment.id)
            ).resolves.toEqual([second]);
        });

        test("rejects deletion of a nonexistent question", async () => {
            await expect(
                assessmentMock.deleteQuestion(999)
            ).rejects.toThrow("Question not found.");
        });

        test("rejects repeated deletion of a question", async () => {
            const assessment = await createDraftAssessment();

            const question = await assessmentMock.addQuestion(
                assessment.id,
                questionData
            );

            await assessmentMock.deleteQuestion(question.id);

            await expect(
                assessmentMock.deleteQuestion(question.id)
            ).rejects.toThrow("Question not found.");
        });

        test("rejects question deletion for a published assessment", async () => {
            await expect(
                assessmentMock.deleteQuestion(1)
            ).rejects.toThrow(
                "Only draft assessments can be modified."
            );
        });

        test("rejects question deletion for a closed assessment", async () => {
            await assessmentMock.closeAssessment(1);

            await expect(
                assessmentMock.deleteQuestion(1)
            ).rejects.toThrow(
                "Only draft assessments can be modified."
            );
        });

        test("rejects question deletion for a deleted assessment", async () => {
            const assessment = await createDraftAssessment();

            const question = await assessmentMock.addQuestion(
                assessment.id,
                questionData
            );

            await assessmentMock.deleteAssessment(assessment.id);

            await expect(
                assessmentMock.deleteQuestion(question.id)
            ).rejects.toThrow("Assessment not found.");
        });

        test.each([
            { user: { id: 1, roles: ["LEARNER"] } },
            { user: { id: 3, roles: ["ADMIN"] } },
            null
        ])("rejects unauthorized question deletion: %j", async (session) => {
            const assessment = await createDraftAssessment();

            const question = await assessmentMock.addQuestion(
                assessment.id,
                questionData
            );

            loadSession.mockReturnValue(session);

            await expect(
                assessmentMock.deleteQuestion(question.id)
            ).rejects.toThrow("Trainer access required.");
        });

        test("allows question deletion by a user with multiple roles including trainer", async () => {
            const assessment = await createDraftAssessment();

            const question = await assessmentMock.addQuestion(
                assessment.id,
                questionData
            );

            loadSession.mockReturnValue({
                user: {
                    id: trainerId,
                    roles: ["LEARNER", "TRAINER"]
                }
            });

            await expect(
                assessmentMock.deleteQuestion(question.id)
            ).resolves.toBeUndefined();
        });

        test("rejects updates to a deleted question", async () => {
            const assessment = await createDraftAssessment();

            const question = await assessmentMock.addQuestion(
                assessment.id,
                questionData
            );

            await assessmentMock.deleteQuestion(question.id);

            await expect(
                assessmentMock.updateQuestion(
                    question.id,
                    questionData
                )
            ).rejects.toThrow("Question not found.");
        });

        test("does not reuse deleted question IDs", async () => {
            const assessment = await createDraftAssessment();

            const first = await assessmentMock.addQuestion(
                assessment.id,
                questionData
            );

            await assessmentMock.deleteQuestion(first.id);

            const second = await assessmentMock.addQuestion(
                assessment.id,
                questionData
            );

            expect(second.id).toBe(first.id + 1);
        });

        test("preserves a question after an unauthorized deletion attempt", async () => {
            const assessment = await createDraftAssessment();

            const question = await assessmentMock.addQuestion(
                assessment.id,
                questionData
            );

            loadSession.mockReturnValue({
                user: {
                    id: 1,
                    roles: ["LEARNER"]
                }
            });

            await expect(
                assessmentMock.deleteQuestion(question.id)
            ).rejects.toThrow("Trainer access required.");

            loadSession.mockReturnValue({
                user: {
                    id: trainerId,
                    roles: ["TRAINER"]
                }
            });

            await expect(
                assessmentMock.getQuestions(assessment.id)
            ).resolves.toEqual([question]);
        });

        test("preserves published questions after a rejected deletion", async () => {
            const before = await assessmentMock.getQuestions(1);

            await expect(
                assessmentMock.deleteQuestion(1)
            ).rejects.toThrow(
                "Only draft assessments can be modified."
            );

            const after = await assessmentMock.getQuestions(1);

            expect(after).toEqual(before);
        });

        test("excludes a deleted question and its associated options from assessment details", async () => {
            const assessment = await createDraftAssessment();

            const question = await assessmentMock.addQuestion(
                assessment.id,
                questionData
            );

            await assessmentMock.addOption(
                question.id,
                {
                    optionText: "Bundling data and behavior",
                    correct: true,
                    displayOrder: 1
                }
            );

            const before = await assessmentMock.getAssessment(
                assessment.id
            );

            expect(before.questions[0].options).toHaveLength(1);

            await assessmentMock.deleteQuestion(question.id);

            const after = await assessmentMock.getAssessment(
                assessment.id
            );

            expect(after.questions).toEqual([]);
        });

        test("rejects adding an option to a deleted question", async () => {
            const assessment = await createDraftAssessment();

            const question = await assessmentMock.addQuestion(
                assessment.id,
                questionData
            );

            await assessmentMock.deleteQuestion(question.id);

            await expect(
                assessmentMock.addOption(
                    question.id,
                    {
                        optionText: "New Option",
                        correct: true,
                        displayOrder: 1
                    }
                )
            ).rejects.toThrow("Question not found.");
        });

        test("rejects publication when all questions have been deleted", async () => {
            const assessment = await createDraftAssessment();

            const question = await assessmentMock.addQuestion(
                assessment.id,
                questionData
            );

            await assessmentMock.deleteQuestion(question.id);

            await expect(
                assessmentMock.publishAssessment(assessment.id)
            ).rejects.toThrow(
                "Add at least one question before publishing."
            );
        });

        test("ignores deleted incomplete questions during publication validation", async () => {
            const assessment = await createDraftAssessment();

            const validQuestion = await assessmentMock.addQuestion(
                assessment.id,
                questionData
            );

            const incompleteQuestion = await assessmentMock.addQuestion(
                assessment.id,
                {
                    ...questionData,
                    displayOrder: 2
                }
            );

            await assessmentMock.addOption(
                validQuestion.id,
                {
                    optionText: "Correct Answer",
                    correct: true,
                    displayOrder: 1
                }
            );

            await assessmentMock.addOption(
                validQuestion.id,
                {
                    optionText: "Incorrect Answer",
                    correct: false,
                    displayOrder: 2
                }
            );

            await assessmentMock.deleteQuestion(
                incompleteQuestion.id
            );

            const published = await assessmentMock.publishAssessment(
                assessment.id
            );

            expect(published.status).toBe("PUBLISHED");
        });
    });

    describe("option management", () => {
        const optionData = {
            optionText: "Bundling data and behavior",
            correct: true,
            displayOrder: 1
        };

        async function createDraftQuestion() {
            const assessment =
                await assessmentMock.createAssessment(
                    courseId,
                    assessmentData
                );

            const question =
                await assessmentMock.addQuestion(
                    assessment.id,
                    {
                        questionText: "What is encapsulation?",
                        points: 10,
                        displayOrder: 1
                    }
                );

            return { assessment, question };
        }

        test("creates an option using the API-compatible signature", async () => {
            const { question } = await createDraftQuestion();

            const option = await assessmentMock.addOption(
                question.id,
                optionData
            );

            expect(option).toEqual({
                id: 21,
                questionId: question.id,
                ...optionData
            });
        });

        test("persists a created option in assessment details", async () => {
            const { assessment, question } =
                await createDraftQuestion();

            const created = await assessmentMock.addOption(
                question.id,
                optionData
            );

            const detail = await assessmentMock.getAssessment(
                assessment.id
            );

            expect(detail.questions[0].options).toHaveLength(1);

            expect(detail.questions[0].options[0]).toMatchObject({
                id: created.id,
                ...optionData
            });
        });

        test("generates unique sequential option IDs", async () => {
            const { question } = await createDraftQuestion();

            const first = await assessmentMock.addOption(
                question.id,
                optionData
            );

            const second = await assessmentMock.addOption(
                question.id,
                {
                    optionText: "Incorrect Answer",
                    correct: false,
                    displayOrder: 2
                }
            );

            expect(first.id).toBe(21);
            expect(second.id).toBe(22);
        });

        test("accepts false as a valid correct-answer flag", async () => {
            const { question } = await createDraftQuestion();

            const option = await assessmentMock.addOption(
                question.id,
                {
                    ...optionData,
                    correct: false
                }
            );

            expect(option.correct).toBe(false);
        });

        test("stores options under their respective questions", async () => {
            const { assessment, question } =
                await createDraftQuestion();

            const secondQuestion =
                await assessmentMock.addQuestion(
                    assessment.id,
                    {
                        questionText: "What is inheritance?",
                        points: 10,
                        displayOrder: 2
                    }
                );

            const firstOption = await assessmentMock.addOption(
                question.id,
                optionData
            );

            const secondOption = await assessmentMock.addOption(
                secondQuestion.id,
                {
                    ...optionData,
                    optionText: "Extending an existing class"
                }
            );

            const detail = await assessmentMock.getAssessment(
                assessment.id
            );

            expect(detail.questions[0].options).toHaveLength(1);
            expect(detail.questions[1].options).toHaveLength(1);

            expect(detail.questions[0].options[0].id)
                .toBe(firstOption.id);

            expect(detail.questions[1].options[0].id)
                .toBe(secondOption.id);
        });

        test("preserves independent correct-answer flags in draft questions", async () => {
            const { assessment, question } =
                await createDraftQuestion();

            await assessmentMock.addOption(
                question.id,
                optionData
            );

            await assessmentMock.addOption(
                question.id,
                {
                    ...optionData,
                    optionText: "Another Correct Answer",
                    displayOrder: 2
                }
            );

            const detail = await assessmentMock.getAssessment(
                assessment.id
            );

            expect(
                detail.questions[0].options.map(
                    option => option.correct
                )
            ).toEqual([true, true]);
        });

        test("rejects publication when a question has multiple correct options", async () => {
            const { assessment, question } =
                await createDraftQuestion();

            await assessmentMock.addOption(
                question.id,
                optionData
            );

            await assessmentMock.addOption(
                question.id,
                {
                    ...optionData,
                    optionText: "Another Correct Answer",
                    displayOrder: 2
                }
            );

            await expect(
                assessmentMock.publishAssessment(assessment.id)
            ).rejects.toThrow("exactly one correct answer");

            const detail = await assessmentMock.getAssessment(
                assessment.id
            );

            expect(detail.assessment.status).toBe("DRAFT");
        });

        test("rejects option creation for a nonexistent question", async () => {
            await expect(
                assessmentMock.addOption(999, optionData)
            ).rejects.toThrow("Question not found.");
        });

        test("rejects option creation for a deleted question", async () => {
            const { question } = await createDraftQuestion();

            await assessmentMock.deleteQuestion(question.id);

            await expect(
                assessmentMock.addOption(
                    question.id,
                    optionData
                )
            ).rejects.toThrow("Question not found.");
        });

        test("rejects option creation for a deleted assessment", async () => {
            const { assessment, question } =
                await createDraftQuestion();

            await assessmentMock.deleteAssessment(assessment.id);

            await expect(
                assessmentMock.addOption(
                    question.id,
                    optionData
                )
            ).rejects.toThrow("Assessment not found.");
        });

        test("rejects option creation for a published assessment", async () => {
            await expect(
                assessmentMock.addOption(1, optionData)
            ).rejects.toThrow(
                "Only draft assessments can be modified."
            );
        });

        test("rejects option creation for a closed assessment", async () => {
            await assessmentMock.closeAssessment(1);

            await expect(
                assessmentMock.addOption(1, optionData)
            ).rejects.toThrow(
                "Only draft assessments can be modified."
            );
        });

        test.each([
            { user: { id: 1, roles: ["LEARNER"] } },
            { user: { id: 3, roles: ["ADMIN"] } },
            null
        ])("rejects unauthorized option creation: %j", async (session) => {
            const { question } = await createDraftQuestion();

            loadSession.mockReturnValue(session);

            await expect(
                assessmentMock.addOption(
                    question.id,
                    optionData
                )
            ).rejects.toThrow("Trainer access required.");
        });

        test("allows option creation by a user with multiple roles including trainer", async () => {
            const { question } = await createDraftQuestion();

            loadSession.mockReturnValue({
                user: {
                    id: trainerId,
                    roles: ["LEARNER", "TRAINER"]
                }
            });

            const option = await assessmentMock.addOption(
                question.id,
                optionData
            );

            expect(option.correct).toBe(true);
        });

        test.each([
            "",
            "   ",
            null,
            undefined,
            123
        ])("rejects invalid option text: %j", async (optionText) => {
            const { question } = await createDraftQuestion();

            await expect(
                assessmentMock.addOption(question.id, {
                    ...optionData,
                    optionText
                })
            ).rejects.toThrow("Option text is required.");
        });

        test("trims whitespace from option text", async () => {
            const { question } = await createDraftQuestion();

            const option = await assessmentMock.addOption(
                question.id,
                {
                    ...optionData,
                    optionText: "   Correct Answer   "
                }
            );

            expect(option.optionText).toBe("Correct Answer");
        });

        test.each([
            null,
            undefined
        ])("rejects a missing correct-answer flag: %j", async (correct) => {
            const { question } = await createDraftQuestion();

            await expect(
                assessmentMock.addOption(question.id, {
                    ...optionData,
                    correct
                })
            ).rejects.toThrow(
                "Correct-answer flag is required."
            );
        });

        test.each([
            "true",
            "false",
            1,
            0
        ])("rejects a non-Boolean correct-answer flag: %j", async (correct) => {
            const { question } = await createDraftQuestion();

            await expect(
                assessmentMock.addOption(question.id, {
                    ...optionData,
                    correct
                })
            ).rejects.toThrow(
                "Correct-answer flag must be a boolean."
            );
        });

        test.each([
            null,
            undefined
        ])("rejects missing option display order: %j", async (displayOrder) => {
            const { question } = await createDraftQuestion();

            await expect(
                assessmentMock.addOption(question.id, {
                    ...optionData,
                    displayOrder
                })
            ).rejects.toThrow(
                "Display order is required."
            );
        });

        test.each([
            0,
            -1,
            1.5,
            NaN,
            Infinity,
            "1"
        ])("rejects invalid option display order: %j", async (displayOrder) => {
            const { question } = await createDraftQuestion();

            await expect(
                assessmentMock.addOption(question.id, {
                    ...optionData,
                    displayOrder
                })
            ).rejects.toThrow(
                "Display order must be greater than zero."
            );
        });

        test("does not persist an invalid option", async () => {
            const { assessment, question } =
                await createDraftQuestion();

            await expect(
                assessmentMock.addOption(question.id, {
                    ...optionData,
                    displayOrder: 0
                })
            ).rejects.toThrow(
                "Display order must be greater than zero."
            );

            const detail = await assessmentMock.getAssessment(
                assessment.id
            );

            expect(detail.questions[0].options).toEqual([]);
        });

        test("does not consume an option ID when validation fails", async () => {
            const { question } = await createDraftQuestion();

            await expect(
                assessmentMock.addOption(question.id, {
                    ...optionData,
                    optionText: ""
                })
            ).rejects.toThrow("Option text is required.");

            const option = await assessmentMock.addOption(
                question.id,
                optionData
            );

            expect(option.id).toBe(21);
        });

        test("returns a defensive copy of the created option", async () => {
            const { assessment, question } =
                await createDraftQuestion();

            const option = await assessmentMock.addOption(
                question.id,
                optionData
            );

            option.optionText = "Unauthorized Change";
            option.correct = false;
            option.displayOrder = 99;

            const detail = await assessmentMock.getAssessment(
                assessment.id
            );

            expect(detail.questions[0].options[0])
                .toMatchObject(optionData);
        });

        test("does not mutate the original option creation request", async () => {
            const { question } = await createDraftQuestion();

            const request = {
                ...optionData,
                optionText: "   Correct Answer   "
            };

            const original = { ...request };

            await assessmentMock.addOption(
                question.id,
                request
            );

            expect(request).toEqual(original);
        });

        test("retrieves options using the standalone option response structure", async () => {
            const { question } = await createDraftQuestion();

            const created = await assessmentMock.addOption(
                question.id,
                optionData
            );

            const options = await assessmentMock.getOptions(
                question.id
            );

            expect(options).toEqual([
                {
                    id: created.id,
                    questionId: question.id,
                    ...optionData
                }
            ]);
        });

        test("returns an empty array for a question without options", async () => {
            const { question } = await createDraftQuestion();

            await expect(
                assessmentMock.getOptions(question.id)
            ).resolves.toEqual([]);
        });

        test("retrieves options from a published assessment", async () => {
            const options = await assessmentMock.getOptions(1);

            expect(options).toHaveLength(4);

            expect(
                options.filter(option => option.correct)
            ).toHaveLength(1);

            expect(
                options.find(option => option.correct).optionText
            ).toBe("extends");
        });

        test("retrieves options from a closed assessment", async () => {
            await assessmentMock.closeAssessment(1);

            const options = await assessmentMock.getOptions(1);

            expect(options).toHaveLength(4);
        });

        test("retrieves only options belonging to the requested question", async () => {
            const { assessment, question } =
                await createDraftQuestion();

            const secondQuestion =
                await assessmentMock.addQuestion(
                    assessment.id,
                    {
                        questionText: "What is inheritance?",
                        points: 10,
                        displayOrder: 2
                    }
                );

            const firstOption = await assessmentMock.addOption(
                question.id,
                optionData
            );

            const secondOption = await assessmentMock.addOption(
                secondQuestion.id,
                {
                    ...optionData,
                    optionText: "Extending a class"
                }
            );

            await expect(
                assessmentMock.getOptions(question.id)
            ).resolves.toEqual([firstOption]);

            await expect(
                assessmentMock.getOptions(secondQuestion.id)
            ).resolves.toEqual([secondOption]);
        });

        test("sorts options by ascending display order", async () => {
            const { question } = await createDraftQuestion();

            for (const displayOrder of [3, 1, 2]) {
                await assessmentMock.addOption(
                    question.id,
                    {
                        ...optionData,
                        optionText: `Option ${displayOrder}`,
                        displayOrder
                    }
                );
            }

            const options = await assessmentMock.getOptions(
                question.id
            );

            expect(
                options.map(option => option.displayOrder)
            ).toEqual([1, 2, 3]);
        });

        test("sorts options with identical display orders by ascending ID", async () => {
            const { question } = await createDraftQuestion();

            const first = await assessmentMock.addOption(
                question.id,
                optionData
            );

            const second = await assessmentMock.addOption(
                question.id,
                {
                    ...optionData,
                    optionText: "Second Option"
                }
            );

            const options = await assessmentMock.getOptions(
                question.id
            );

            expect(
                options.map(option => option.id)
            ).toEqual([first.id, second.id]);
        });

        test("rejects option retrieval for a nonexistent question", async () => {
            await expect(
                assessmentMock.getOptions(999)
            ).rejects.toThrow("Question not found.");
        });

        test("rejects option retrieval for a deleted question", async () => {
            const { question } = await createDraftQuestion();

            await assessmentMock.addOption(
                question.id,
                optionData
            );

            await assessmentMock.deleteQuestion(question.id);

            await expect(
                assessmentMock.getOptions(question.id)
            ).rejects.toThrow("Question not found.");
        });

        test("rejects option retrieval for a deleted assessment", async () => {
            const { assessment, question } =
                await createDraftQuestion();

            await assessmentMock.addOption(
                question.id,
                optionData
            );

            await assessmentMock.deleteAssessment(assessment.id);

            await expect(
                assessmentMock.getOptions(question.id)
            ).rejects.toThrow("Assessment not found.");
        });

        test.each([
            { user: { id: 1, roles: ["LEARNER"] } },
            { user: { id: 3, roles: ["ADMIN"] } },
            null
        ])("rejects unauthorized option retrieval: %j", async (session) => {
            loadSession.mockReturnValue(session);

            await expect(
                assessmentMock.getOptions(1)
            ).rejects.toThrow("Trainer access required.");
        });

        test("allows option retrieval by a user with multiple roles including trainer", async () => {
            loadSession.mockReturnValue({
                user: {
                    id: trainerId,
                    roles: ["LEARNER", "TRAINER"]
                }
            });

            const options = await assessmentMock.getOptions(1);

            expect(options).toHaveLength(4);
        });

        test("returns defensive copies of retrieved options", async () => {
            const { question } = await createDraftQuestion();

            const created = await assessmentMock.addOption(
                question.id,
                optionData
            );

            const options = await assessmentMock.getOptions(
                question.id
            );

            options[0].optionText = "Unauthorized Change";
            options[0].correct = false;
            options[0].displayOrder = 99;

            await expect(
                assessmentMock.getOptions(question.id)
            ).resolves.toEqual([created]);
        });

        test("returns a defensive copy of the option array", async () => {
            const { question } = await createDraftQuestion();

            const created = await assessmentMock.addOption(
                question.id,
                optionData
            );

            const options = await assessmentMock.getOptions(
                question.id
            );

            options.pop();

            options.push({
                id: 999,
                questionId: question.id,
                optionText: "Injected Option",
                correct: false,
                displayOrder: 2
            });

            await expect(
                assessmentMock.getOptions(question.id)
            ).resolves.toEqual([created]);
        });

        test("updates the editable fields of a draft option", async () => {
            const { question } = await createDraftQuestion();

            const created = await assessmentMock.addOption(
                question.id,
                optionData
            );

            const updatedData = {
                optionText: "Updated Answer",
                correct: false,
                displayOrder: 3
            };

            const updated = await assessmentMock.updateOption(
                created.id,
                updatedData
            );

            expect(updated).toEqual({
                ...created,
                ...updatedData
            });

            await expect(
                assessmentMock.getOptions(question.id)
            ).resolves.toEqual([updated]);
        });

        test("preserves option identity and parent question during updates", async () => {
            const { question } = await createDraftQuestion();

            const created = await assessmentMock.addOption(
                question.id,
                optionData
            );

            const updated = await assessmentMock.updateOption(
                created.id,
                {
                    ...optionData,
                    id: 999,
                    questionId: 999
                }
            );

            expect(updated.id).toBe(created.id);
            expect(updated.questionId).toBe(question.id);
        });

        test("reflects option updates in nested assessment details", async () => {
            const { assessment, question } =
                await createDraftQuestion();

            const created = await assessmentMock.addOption(
                question.id,
                optionData
            );

            const updatedData = {
                optionText: "Updated Answer",
                correct: false,
                displayOrder: 2
            };

            await assessmentMock.updateOption(
                created.id,
                updatedData
            );

            const detail = await assessmentMock.getAssessment(
                assessment.id
            );

            expect(detail.questions[0].options[0])
                .toMatchObject({
                    id: created.id,
                    ...updatedData
                });
        });

        test("preserves other options when updating an option", async () => {
            const { question } = await createDraftQuestion();

            const first = await assessmentMock.addOption(
                question.id,
                optionData
            );

            const second = await assessmentMock.addOption(
                question.id,
                {
                    optionText: "Incorrect Answer",
                    correct: false,
                    displayOrder: 2
                }
            );

            await assessmentMock.updateOption(
                first.id,
                {
                    ...optionData,
                    optionText: "Updated Answer"
                }
            );

            const options = await assessmentMock.getOptions(
                question.id
            );

            expect(
                options.find(option => option.id === second.id)
            ).toEqual(second);
        });

        test("allows an incorrect option to become correct", async () => {
            const { question } = await createDraftQuestion();

            const created = await assessmentMock.addOption(
                question.id,
                {
                    ...optionData,
                    correct: false
                }
            );

            const updated = await assessmentMock.updateOption(
                created.id,
                optionData
            );

            expect(updated.correct).toBe(true);
        });

        test("does not clear another option's correct flag during updates", async () => {
            const { question } = await createDraftQuestion();

            await assessmentMock.addOption(
                question.id,
                optionData
            );

            const second = await assessmentMock.addOption(
                question.id,
                {
                    optionText: "Second Answer",
                    correct: false,
                    displayOrder: 2
                }
            );

            await assessmentMock.updateOption(
                second.id,
                {
                    optionText: "Second Answer",
                    correct: true,
                    displayOrder: 2
                }
            );

            const options = await assessmentMock.getOptions(
                question.id
            );

            expect(
                options.map(option => option.correct)
            ).toEqual([true, true]);
        });

        test("allows publication after correcting multiple correct options", async () => {
            const { assessment, question } =
                await createDraftQuestion();

            await assessmentMock.addOption(
                question.id,
                optionData
            );

            const second = await assessmentMock.addOption(
                question.id,
                {
                    optionText: "Second Answer",
                    correct: true,
                    displayOrder: 2
                }
            );

            await expect(
                assessmentMock.publishAssessment(assessment.id)
            ).rejects.toThrow("exactly one correct answer");

            await assessmentMock.updateOption(
                second.id,
                {
                    optionText: "Second Answer",
                    correct: false,
                    displayOrder: 2
                }
            );

            const published =
                await assessmentMock.publishAssessment(
                    assessment.id
                );

            expect(published.status).toBe("PUBLISHED");
        });

        test("rejects updates to a nonexistent option", async () => {
            await expect(
                assessmentMock.updateOption(999, optionData)
            ).rejects.toThrow("Option not found.");
        });

        test("rejects option updates when the parent question is deleted", async () => {
            const { question } = await createDraftQuestion();

            const option = await assessmentMock.addOption(
                question.id,
                optionData
            );

            await assessmentMock.deleteQuestion(question.id);

            await expect(
                assessmentMock.updateOption(
                    option.id,
                    optionData
                )
            ).rejects.toThrow("Question not found.");
        });

        test("rejects option updates when the parent assessment is deleted", async () => {
            const { assessment, question } =
                await createDraftQuestion();

            const option = await assessmentMock.addOption(
                question.id,
                optionData
            );

            await assessmentMock.deleteAssessment(assessment.id);

            await expect(
                assessmentMock.updateOption(
                    option.id,
                    optionData
                )
            ).rejects.toThrow("Assessment not found.");
        });

        test("rejects option updates for published assessments", async () => {
            await expect(
                assessmentMock.updateOption(1, optionData)
            ).rejects.toThrow(
                "Only draft assessments can be modified."
            );
        });

        test("rejects option updates for closed assessments", async () => {
            await assessmentMock.closeAssessment(1);

            await expect(
                assessmentMock.updateOption(1, optionData)
            ).rejects.toThrow(
                "Only draft assessments can be modified."
            );
        });

        test.each([
            { user: { id: 1, roles: ["LEARNER"] } },
            { user: { id: 3, roles: ["ADMIN"] } },
            null
        ])("rejects unauthorized option updates: %j", async (session) => {
            const { question } = await createDraftQuestion();

            const option = await assessmentMock.addOption(
                question.id,
                optionData
            );

            loadSession.mockReturnValue(session);

            await expect(
                assessmentMock.updateOption(
                    option.id,
                    optionData
                )
            ).rejects.toThrow("Trainer access required.");
        });

        test("allows option updates by a user with multiple roles including trainer", async () => {
            const { question } = await createDraftQuestion();

            const option = await assessmentMock.addOption(
                question.id,
                optionData
            );

            loadSession.mockReturnValue({
                user: {
                    id: trainerId,
                    roles: ["LEARNER", "TRAINER"]
                }
            });

            const updated = await assessmentMock.updateOption(
                option.id,
                {
                    ...optionData,
                    optionText: "Updated Answer"
                }
            );

            expect(updated.optionText).toBe("Updated Answer");
        });

        test.each([
            [
                { optionText: "" },
                "Option text is required."
            ],
            [
                { optionText: "   " },
                "Option text is required."
            ],
            [
                { correct: null },
                "Correct-answer flag is required."
            ],
            [
                { correct: "true" },
                "Correct-answer flag must be a boolean."
            ],
            [
                { displayOrder: null },
                "Display order is required."
            ],
            [
                { displayOrder: 0 },
                "Display order must be greater than zero."
            ]
        ])("rejects invalid option update %j", async (changes, message) => {
            const { question } = await createDraftQuestion();

            const option = await assessmentMock.addOption(
                question.id,
                optionData
            );

            await expect(
                assessmentMock.updateOption(
                    option.id,
                    {
                        ...optionData,
                        ...changes
                    }
                )
            ).rejects.toThrow(message);
        });

        test("trims whitespace from updated option text", async () => {
            const { question } = await createDraftQuestion();

            const option = await assessmentMock.addOption(
                question.id,
                optionData
            );

            const updated = await assessmentMock.updateOption(
                option.id,
                {
                    ...optionData,
                    optionText: "   Updated Answer   "
                }
            );

            expect(updated.optionText).toBe("Updated Answer");
        });

        test("preserves original option data after an invalid update", async () => {
            const { question } = await createDraftQuestion();

            const created = await assessmentMock.addOption(
                question.id,
                optionData
            );

            await expect(
                assessmentMock.updateOption(
                    created.id,
                    {
                        optionText: "Changed Answer",
                        correct: false,
                        displayOrder: 0
                    }
                )
            ).rejects.toThrow(
                "Display order must be greater than zero."
            );

            await expect(
                assessmentMock.getOptions(question.id)
            ).resolves.toEqual([created]);
        });

        test("does not consume a new option ID during an update", async () => {
            const { question } = await createDraftQuestion();

            const first = await assessmentMock.addOption(
                question.id,
                optionData
            );

            await assessmentMock.updateOption(
                first.id,
                {
                    ...optionData,
                    optionText: "Updated Answer"
                }
            );

            const second = await assessmentMock.addOption(
                question.id,
                {
                    ...optionData,
                    displayOrder: 2
                }
            );

            expect(second.id).toBe(first.id + 1);
        });

        test("returns a defensive copy of an updated option", async () => {
            const { question } = await createDraftQuestion();

            const created = await assessmentMock.addOption(
                question.id,
                optionData
            );

            const updatedData = {
                optionText: "Updated Answer",
                correct: false,
                displayOrder: 2
            };

            const updated = await assessmentMock.updateOption(
                created.id,
                updatedData
            );

            updated.optionText = "Unauthorized Change";
            updated.correct = true;
            updated.displayOrder = 99;

            await expect(
                assessmentMock.getOptions(question.id)
            ).resolves.toEqual([
                {
                    ...created,
                    ...updatedData
                }
            ]);
        });

        test("does not mutate the option update request", async () => {
            const { question } = await createDraftQuestion();

            const created = await assessmentMock.addOption(
                question.id,
                optionData
            );

            const request = {
                ...optionData,
                optionText: "   Updated Answer   "
            };

            const original = { ...request };

            await assessmentMock.updateOption(
                created.id,
                request
            );

            expect(request).toEqual(original);
        });

        test("sorts options according to their updated display order", async () => {
            const { question } = await createDraftQuestion();

            const first = await assessmentMock.addOption(
                question.id,
                optionData
            );

            const second = await assessmentMock.addOption(
                question.id,
                {
                    optionText: "Second Answer",
                    correct: false,
                    displayOrder: 2
                }
            );

            await assessmentMock.updateOption(
                first.id,
                {
                    ...optionData,
                    displayOrder: 3
                }
            );

            const options = await assessmentMock.getOptions(
                question.id
            );

            expect(
                options.map(option => option.id)
            ).toEqual([second.id, first.id]);
        });

        test("soft deletes an option belonging to a draft assessment", async () => {
            const { question } = await createDraftQuestion();

            const option = await assessmentMock.addOption(
                question.id,
                optionData
            );

            await expect(
                assessmentMock.deleteOption(option.id)
            ).resolves.toBeUndefined();
        });

        test("excludes deleted options from standalone option retrieval", async () => {
            const { question } = await createDraftQuestion();

            const option = await assessmentMock.addOption(
                question.id,
                optionData
            );

            await assessmentMock.deleteOption(option.id);

            await expect(
                assessmentMock.getOptions(question.id)
            ).resolves.toEqual([]);
        });

        test("excludes deleted options from nested assessment details", async () => {
            const { assessment, question } =
                await createDraftQuestion();

            const option = await assessmentMock.addOption(
                question.id,
                optionData
            );

            await assessmentMock.deleteOption(option.id);

            const detail = await assessmentMock.getAssessment(
                assessment.id
            );

            expect(detail.questions).toHaveLength(1);
            expect(detail.questions[0].options).toEqual([]);
        });

        test("preserves other options when deleting an option", async () => {
            const { question } = await createDraftQuestion();

            const first = await assessmentMock.addOption(
                question.id,
                optionData
            );

            const second = await assessmentMock.addOption(
                question.id,
                {
                    optionText: "Second Answer",
                    correct: false,
                    displayOrder: 2
                }
            );

            await assessmentMock.deleteOption(first.id);

            await expect(
                assessmentMock.getOptions(question.id)
            ).resolves.toEqual([second]);
        });

        test("rejects deletion of a nonexistent option", async () => {
            await expect(
                assessmentMock.deleteOption(999)
            ).rejects.toThrow("Option not found.");
        });

        test("rejects repeated deletion of an option", async () => {
            const { question } = await createDraftQuestion();

            const option = await assessmentMock.addOption(
                question.id,
                optionData
            );

            await assessmentMock.deleteOption(option.id);

            await expect(
                assessmentMock.deleteOption(option.id)
            ).rejects.toThrow("Option not found.");
        });

        test("rejects option deletion for published assessments", async () => {
            await expect(
                assessmentMock.deleteOption(1)
            ).rejects.toThrow(
                "Only draft assessments can be modified."
            );
        });

        test("rejects option deletion for closed assessments", async () => {
            await assessmentMock.closeAssessment(1);

            await expect(
                assessmentMock.deleteOption(1)
            ).rejects.toThrow(
                "Only draft assessments can be modified."
            );
        });

        test("rejects option deletion when the parent question is deleted", async () => {
            const { question } = await createDraftQuestion();

            const option = await assessmentMock.addOption(
                question.id,
                optionData
            );

            await assessmentMock.deleteQuestion(question.id);

            await expect(
                assessmentMock.deleteOption(option.id)
            ).rejects.toThrow("Question not found.");
        });

        test("rejects option deletion when the parent assessment is deleted", async () => {
            const { assessment, question } =
                await createDraftQuestion();

            const option = await assessmentMock.addOption(
                question.id,
                optionData
            );

            await assessmentMock.deleteAssessment(assessment.id);

            await expect(
                assessmentMock.deleteOption(option.id)
            ).rejects.toThrow("Assessment not found.");
        });

        test.each([
            { user: { id: 1, roles: ["LEARNER"] } },
            { user: { id: 3, roles: ["ADMIN"] } },
            null
        ])("rejects unauthorized option deletion: %j", async (session) => {
            const { question } = await createDraftQuestion();

            const option = await assessmentMock.addOption(
                question.id,
                optionData
            );

            loadSession.mockReturnValue(session);

            await expect(
                assessmentMock.deleteOption(option.id)
            ).rejects.toThrow("Trainer access required.");
        });

        test("allows option deletion by a user with multiple roles including trainer", async () => {
            const { question } = await createDraftQuestion();

            const option = await assessmentMock.addOption(
                question.id,
                optionData
            );

            loadSession.mockReturnValue({
                user: {
                    id: trainerId,
                    roles: ["LEARNER", "TRAINER"]
                }
            });

            await expect(
                assessmentMock.deleteOption(option.id)
            ).resolves.toBeUndefined();
        });

        test("rejects updates to a deleted option", async () => {
            const { question } = await createDraftQuestion();

            const option = await assessmentMock.addOption(
                question.id,
                optionData
            );

            await assessmentMock.deleteOption(option.id);

            await expect(
                assessmentMock.updateOption(
                    option.id,
                    optionData
                )
            ).rejects.toThrow("Option not found.");
        });

        test("does not reuse deleted option IDs", async () => {
            const { question } = await createDraftQuestion();

            const first = await assessmentMock.addOption(
                question.id,
                optionData
            );

            await assessmentMock.deleteOption(first.id);

            const second = await assessmentMock.addOption(
                question.id,
                optionData
            );

            expect(second.id).toBe(first.id + 1);
        });

        test("preserves an option after an unauthorized deletion attempt", async () => {
            const { question } = await createDraftQuestion();

            const option = await assessmentMock.addOption(
                question.id,
                optionData
            );

            loadSession.mockReturnValue({
                user: {
                    id: 1,
                    roles: ["LEARNER"]
                }
            });

            await expect(
                assessmentMock.deleteOption(option.id)
            ).rejects.toThrow("Trainer access required.");

            loadSession.mockReturnValue({
                user: {
                    id: trainerId,
                    roles: ["TRAINER"]
                }
            });

            await expect(
                assessmentMock.getOptions(question.id)
            ).resolves.toEqual([option]);
        });

        test("preserves published options after a rejected deletion", async () => {
            const before = await assessmentMock.getOptions(1);

            await expect(
                assessmentMock.deleteOption(1)
            ).rejects.toThrow(
                "Only draft assessments can be modified."
            );

            const after = await assessmentMock.getOptions(1);

            expect(after).toEqual(before);
        });

        test("rejects publication when deletion leaves fewer than two active options", async () => {
            const { assessment, question } =
                await createDraftQuestion();

            await assessmentMock.addOption(
                question.id,
                optionData
            );

            const incorrect = await assessmentMock.addOption(
                question.id,
                {
                    optionText: "Incorrect Answer",
                    correct: false,
                    displayOrder: 2
                }
            );

            await assessmentMock.deleteOption(incorrect.id);

            await expect(
                assessmentMock.publishAssessment(assessment.id)
            ).rejects.toThrow(
                "Every question needs at least two options and a correct answer."
            );
        });

        test("rejects publication when the only correct option is deleted", async () => {
            const { assessment, question } =
                await createDraftQuestion();

            const correct = await assessmentMock.addOption(
                question.id,
                optionData
            );

            for (const displayOrder of [2, 3]) {
                await assessmentMock.addOption(
                    question.id,
                    {
                        optionText: `Incorrect Answer ${displayOrder}`,
                        correct: false,
                        displayOrder
                    }
                );
            }

            await assessmentMock.deleteOption(correct.id);

            await expect(
                assessmentMock.publishAssessment(assessment.id)
            ).rejects.toThrow(
                "Every question needs at least two options and a correct answer."
            );
        });

        test("allows publication after deleting an extra correct option", async () => {
            const { assessment, question } =
                await createDraftQuestion();

            await assessmentMock.addOption(
                question.id,
                optionData
            );

            const extraCorrect = await assessmentMock.addOption(
                question.id,
                {
                    optionText: "Another Correct Answer",
                    correct: true,
                    displayOrder: 2
                }
            );

            await assessmentMock.addOption(
                question.id,
                {
                    optionText: "Incorrect Answer",
                    correct: false,
                    displayOrder: 3
                }
            );

            await expect(
                assessmentMock.publishAssessment(assessment.id)
            ).rejects.toThrow("exactly one correct answer");

            await assessmentMock.deleteOption(extraCorrect.id);

            const published =
                await assessmentMock.publishAssessment(
                    assessment.id
                );

            expect(published.status).toBe("PUBLISHED");
        });

        test("preserves draft status when deleted options invalidate publication", async () => {
            const { assessment, question } =
                await createDraftQuestion();

            const option = await assessmentMock.addOption(
                question.id,
                optionData
            );

            await assessmentMock.deleteOption(option.id);

            await expect(
                assessmentMock.publishAssessment(assessment.id)
            ).rejects.toThrow(
                "Every question needs at least two options and a correct answer."
            );

            const detail = await assessmentMock.getAssessment(
                assessment.id
            );

            expect(detail.assessment.status).toBe("DRAFT");
        });
    });

    describe("assessment lifecycle", () => {
        async function createValidDraft(points = 10) {
            const assessment =
                await assessmentMock.createAssessment(
                    courseId,
                    assessmentData
                );

            const question =
                await assessmentMock.addQuestion(
                    assessment.id,
                    {
                        questionText: "What is encapsulation?",
                        points,
                        displayOrder: 1
                    }
                );

            await assessmentMock.addOption(question.id, {
                optionText: "Bundling data and behavior",
                correct: true,
                displayOrder: 1
            });

            await assessmentMock.addOption(question.id, {
                optionText: "Compiling source code",
                correct: false,
                displayOrder: 2
            });

            return assessment;
        }

        test("publishes a valid draft assessment", async () => {
            const draft = await createValidDraft();

            const published =
                await assessmentMock.publishAssessment(draft.id);

            expect(published).toEqual({
                ...draft,
                status: "PUBLISHED"
            });

            const detail =
                await assessmentMock.getAssessment(draft.id);

            expect(detail.assessment.status).toBe("PUBLISHED");
        });

        test("closes a published assessment", async () => {
            const draft = await createValidDraft();

            const published =
                await assessmentMock.publishAssessment(draft.id);

            const closed =
                await assessmentMock.closeAssessment(draft.id);

            expect(closed).toEqual({
                ...published,
                status: "CLOSED"
            });

            const detail =
                await assessmentMock.getAssessment(draft.id);

            expect(detail.assessment.status).toBe("CLOSED");
        });

        test.each([
            "publishAssessment",
            "closeAssessment"
        ])("rejects %s for a nonexistent assessment", async method => {
            await expect(
                assessmentMock[method](999)
            ).rejects.toThrow("Assessment not found.");
        });

        test.each([
            "publishAssessment",
            "closeAssessment"
        ])("rejects %s for a deleted assessment", async method => {
            const draft = await createValidDraft();

            await assessmentMock.deleteAssessment(draft.id);

            await expect(
                assessmentMock[method](draft.id)
            ).rejects.toThrow("Assessment not found.");
        });

        test.each(["PUBLISHED", "CLOSED"])(
            "rejects publication of a %s assessment",
            async status => {
                if (status === "CLOSED") {
                    await assessmentMock.closeAssessment(1);
                }

                await expect(
                    assessmentMock.publishAssessment(1)
                ).rejects.toThrow(
                    "Only draft assessments can be published."
                );

                const detail =
                    await assessmentMock.getAssessment(1);

                expect(detail.assessment.status).toBe(status);
            }
        );

        test.each(["DRAFT", "CLOSED"])(
            "rejects closure of a %s assessment",
            async status => {
                let assessmentId;

                if (status === "DRAFT") {
                    const draft = await createValidDraft();
                    assessmentId = draft.id;
                } else {
                    await assessmentMock.closeAssessment(1);
                    assessmentId = 1;
                }

                await expect(
                    assessmentMock.closeAssessment(assessmentId)
                ).rejects.toThrow(
                    "Only published assessments can be closed."
                );

                const detail =
                    await assessmentMock.getAssessment(assessmentId);

                expect(detail.assessment.status).toBe(status);
            }
        );

        test.each([
            ["publishAssessment", ["LEARNER"]],
            ["publishAssessment", ["ADMIN"]],
            ["publishAssessment", null],
            ["closeAssessment", ["LEARNER"]],
            ["closeAssessment", ["ADMIN"]],
            ["closeAssessment", null]
        ])("rejects unauthorized %s with roles %j", async (
            method,
            roles
        ) => {
            const draft = await createValidDraft();

            const assessmentId =
                method === "publishAssessment" ? draft.id : 1;

            loadSession.mockReturnValue(
                roles === null
                    ? null
                    : { user: { id: 3, roles } }
            );

            await expect(
                assessmentMock[method](assessmentId)
            ).rejects.toThrow("Trainer access required.");
        });

        test("allows lifecycle transitions for a multi-role trainer", async () => {
            const draft = await createValidDraft();

            loadSession.mockReturnValue({
                user: {
                    id: trainerId,
                    roles: ["LEARNER", "TRAINER"]
                }
            });

            const published =
                await assessmentMock.publishAssessment(draft.id);

            expect(published.status).toBe("PUBLISHED");

            const closed =
                await assessmentMock.closeAssessment(draft.id);

            expect(closed.status).toBe("CLOSED");
        });

        test("rejects publication of an empty assessment", async () => {
            const draft =
                await assessmentMock.createAssessment(
                    courseId,
                    assessmentData
                );

            await expect(
                assessmentMock.publishAssessment(draft.id)
            ).rejects.toThrow(
                "Add at least one question before publishing."
            );
        });

        test("rejects publication when a question has no correct option", async () => {
            const draft = await createValidDraft();

            const [question] =
                await assessmentMock.getQuestions(draft.id);

            const options =
                await assessmentMock.getOptions(question.id);

            const correct = options.find(option => option.correct);

            await assessmentMock.updateOption(correct.id, {
                ...correct,
                correct: false
            });

            await expect(
                assessmentMock.publishAssessment(draft.id)
            ).rejects.toThrow(
                "Every question needs at least two options and a correct answer."
            );
        });

        test("returns a defensive copy after publication", async () => {
            const draft = await createValidDraft();

            const published =
                await assessmentMock.publishAssessment(draft.id);

            published.status = "DRAFT";
            published.title = "Modified externally";

            const detail =
                await assessmentMock.getAssessment(draft.id);

            expect(detail.assessment.status).toBe("PUBLISHED");
            expect(detail.assessment.title).toBe(draft.title);
        });

        test("returns a defensive copy after closure", async () => {
            const closed =
                await assessmentMock.closeAssessment(1);

            closed.status = "PUBLISHED";

            const detail =
                await assessmentMock.getAssessment(1);

            expect(detail.assessment.status).toBe("CLOSED");
        });

        test("allows publication at the maximum supported total points", async () => {
            const draft = await createValidDraft(2147483647);

            const published =
                await assessmentMock.publishAssessment(draft.id);

            expect(published.status).toBe("PUBLISHED");
        });

        test("rejects publication when total points exceed the supported maximum", async () => {
            const draft = await createValidDraft(2147483647);

            const question =
                await assessmentMock.addQuestion(draft.id, {
                    questionText: "Additional question",
                    points: 1,
                    displayOrder: 2
                });

            await assessmentMock.addOption(question.id, {
                optionText: "Correct answer",
                correct: true,
                displayOrder: 1
            });

            await assessmentMock.addOption(question.id, {
                optionText: "Incorrect answer",
                correct: false,
                displayOrder: 2
            });

            await expect(
                assessmentMock.publishAssessment(draft.id)
            ).rejects.toThrow(
                "Assessment total points exceed the supported maximum."
            );

            const detail =
                await assessmentMock.getAssessment(draft.id);

            expect(detail.assessment.status).toBe("DRAFT");
        });

        test("excludes deleted questions from the total points limit", async () => {
            const draft = await createValidDraft(2147483647);

            const deletedQuestion =
                await assessmentMock.addQuestion(draft.id, {
                    questionText: "Deleted question",
                    points: 10,
                    displayOrder: 2
                });

            await assessmentMock.deleteQuestion(
                deletedQuestion.id
            );

            const published =
                await assessmentMock.publishAssessment(draft.id);

            expect(published.status).toBe("PUBLISHED");
        });
    });

    describe("learner access and eligibility", () => {
        const learnerId = 10;

        function signInAsLearner(id = learnerId) {
            loadSession.mockReturnValue({
                user: {
                    id,
                    roles: ["LEARNER"]
                }
            });
        }

        async function enrollLearner() {
            signInAsLearner();

            return enrollmentMock.enroll(courseId);
        }

        test.each([
            ["getPublishedAssessments", courseId],
            ["getLearnerAssessment", 1]
        ])("rejects unauthenticated access to %s", async (
            method,
            id
        ) => {
            loadSession.mockReturnValue(null);

            await expect(
                assessmentMock[method](id)
            ).rejects.toThrow("Authentication required.");
        });

        test.each([
            ["getPublishedAssessments", courseId, ["TRAINER"]],
            ["getPublishedAssessments", courseId, ["ADMIN"]],
            ["getPublishedAssessments", courseId, []],
            ["getLearnerAssessment", 1, ["TRAINER"]],
            ["getLearnerAssessment", 1, ["ADMIN"]],
            ["getLearnerAssessment", 1, []]
        ])("rejects %s without learner role: %j %j", async (
            method,
            id,
            roles
        ) => {
            await enrollLearner();

            loadSession.mockReturnValue({
                user: {
                    id: learnerId,
                    roles
                }
            });

            await expect(
                assessmentMock[method](id)
            ).rejects.toThrow(
                "An active learner account is required."
            );
        });

        test.each([
            ["getPublishedAssessments", courseId],
            ["getLearnerAssessment", 1]
        ])("rejects %s without enrollment", async (
            method,
            id
        ) => {
            signInAsLearner();

            await expect(
                assessmentMock[method](id)
            ).rejects.toThrow(
                "You must enroll in this course first."
            );
        });

        test.each([
            ["getPublishedAssessments", courseId],
            ["getLearnerAssessment", 1]
        ])("rejects %s after enrollment cancellation", async (
            method,
            id
        ) => {
            const enrollment = await enrollLearner();

            await enrollmentMock.cancelEnrollment(enrollment.id);

            await expect(
                assessmentMock[method](id)
            ).rejects.toThrow(
                "You must enroll in this course first."
            );
        });

        test("restores assessment access after re-enrollment", async () => {
            const enrollment = await enrollLearner();

            await enrollmentMock.cancelEnrollment(enrollment.id);

            await enrollmentMock.enroll(courseId);

            const detail =
                await assessmentMock.getLearnerAssessment(1);

            expect(detail.assessment.id).toBe(1);
        });

        test("does not use another learner's enrollment", async () => {
            await enrollLearner();

            signInAsLearner(learnerId + 1);

            await expect(
                assessmentMock.getLearnerAssessment(1)
            ).rejects.toThrow(
                "You must enroll in this course first."
            );
        });

        test("does not use enrollment in an unrelated course", async () => {
            signInAsLearner();

            await enrollmentMock.enroll(102);

            await expect(
                assessmentMock.getLearnerAssessment(1)
            ).rejects.toThrow(
                "You must enroll in this course first."
            );
        });

        test("allows a multi-role learner", async () => {
            await enrollLearner();

            loadSession.mockReturnValue({
                user: {
                    id: learnerId,
                    roles: ["TRAINER", "LEARNER"]
                }
            });

            const detail =
                await assessmentMock.getLearnerAssessment(1);

            expect(detail.assessment.id).toBe(1);
        });

        test("returns published assessments for an enrolled course", async () => {
            await enrollLearner();

            const published =
                await assessmentMock.getPublishedAssessments(courseId);

            expect(published).toHaveLength(1);

            expect(published[0]).toMatchObject({
                id: 1,
                courseId,
                status: "PUBLISHED"
            });
        });

        test("returns an empty list when the enrolled course has no assessments", async () => {
            signInAsLearner();

            await enrollmentMock.enroll(103);

            const published =
                await assessmentMock.getPublishedAssessments(103);

            expect(published).toEqual([]);
        });

        test("excludes draft and deleted assessments from learner discovery", async () => {
            await assessmentMock.createAssessment(
                courseId,
                assessmentData
            );

            const deleted =
                await assessmentMock.createAssessment(
                    courseId,
                    assessmentData
                );

            await assessmentMock.deleteAssessment(deleted.id);

            await enrollLearner();

            const published =
                await assessmentMock.getPublishedAssessments(courseId);

            expect(published.map(item => item.id)).toEqual([1]);
        });

        test("excludes closed assessments from learner discovery", async () => {
            await assessmentMock.closeAssessment(1);

            await enrollLearner();

            const published =
                await assessmentMock.getPublishedAssessments(courseId);

            expect(published).toEqual([]);
        });

        test("rejects direct access to a draft assessment", async () => {
            const draft =
                await assessmentMock.createAssessment(
                    courseId,
                    assessmentData
                );

            await enrollLearner();

            await expect(
                assessmentMock.getLearnerAssessment(draft.id)
            ).rejects.toThrow("Assessment not found.");
        });

        test("rejects direct access to a closed assessment", async () => {
            await assessmentMock.closeAssessment(1);

            await enrollLearner();

            await expect(
                assessmentMock.getLearnerAssessment(1)
            ).rejects.toThrow("Assessment not found.");
        });

        test("rejects direct access to a deleted assessment", async () => {
            const draft =
                await assessmentMock.createAssessment(
                    courseId,
                    assessmentData
                );

            await assessmentMock.deleteAssessment(draft.id);

            await enrollLearner();

            await expect(
                assessmentMock.getLearnerAssessment(draft.id)
            ).rejects.toThrow("Assessment not found.");
        });

        test("rejects direct access to a nonexistent assessment", async () => {
            await enrollLearner();

            await expect(
                assessmentMock.getLearnerAssessment(999)
            ).rejects.toThrow("Assessment not found.");
        });

        test("returns the learner assessment and its questions", async () => {
            await enrollLearner();

            const detail =
                await assessmentMock.getLearnerAssessment(1);

            expect(detail.assessment).toMatchObject({
                id: 1,
                courseId,
                status: "PUBLISHED",
                passingPercentage: 70
            });

            expect(detail.questions).toHaveLength(5);

            expect(detail.questions[0].options).toHaveLength(4);
        });

        test("never exposes correct-answer flags to learners", async () => {
            await enrollLearner();

            const detail =
                await assessmentMock.getLearnerAssessment(1);

            for (const question of detail.questions) {
                for (const option of question.options) {
                    expect(option).not.toHaveProperty("correct");

                    expect(Object.keys(option).sort()).toEqual([
                        "displayOrder",
                        "id",
                        "optionText"
                    ]);
                }
            }
        });

        test("returns defensive copies of published assessments", async () => {
            await enrollLearner();

            const published =
                await assessmentMock.getPublishedAssessments(courseId);

            published[0].title = "Modified externally";
            published[0].status = "CLOSED";
            published.length = 0;

            const fresh =
                await assessmentMock.getPublishedAssessments(courseId);

            expect(fresh).toHaveLength(1);

            expect(fresh[0]).toMatchObject({
                title: "Java Fundamentals Quiz",
                status: "PUBLISHED"
            });
        });

        test("returns defensive copies of learner assessment details", async () => {
            await enrollLearner();

            const original =
                await assessmentMock.getLearnerAssessment(1);

            const expected =
                await assessmentMock.getLearnerAssessment(1);

            original.assessment.title = "Modified externally";

            original.questions[0].questionText = "Modified question";

            original.questions[0].options[0].optionText =
                "Modified option";

            original.questions[0].options.length = 0;
            original.questions.length = 0;

            const fresh =
                await assessmentMock.getLearnerAssessment(1);

            expect(fresh).toEqual(expected);
        });
    });

    describe("assessment submission and scoring", () => {
        const learnerId = 10;

        function signInAsLearner(id = learnerId) {
            loadSession.mockReturnValue({
                user: {
                    id,
                    roles: ["LEARNER"]
                }
            });
        }

        async function enrollLearner() {
            signInAsLearner();

            return enrollmentMock.enroll(courseId);
        }

        function correctAnswers() {
            return [
                { questionId: 1, selectedOptionId: 2 },
                { questionId: 2, selectedOptionId: 7 },
                { questionId: 3, selectedOptionId: 11 },
                { questionId: 4, selectedOptionId: 13 },
                { questionId: 5, selectedOptionId: 20 }
            ];
        }

        function incorrectAnswers() {
            return [
                { questionId: 1, selectedOptionId: 1 },
                { questionId: 2, selectedOptionId: 5 },
                { questionId: 3, selectedOptionId: 9 },
                { questionId: 4, selectedOptionId: 14 },
                { questionId: 5, selectedOptionId: 19 }
            ];
        }

        async function createWeightedAssessment(
            passingPercentage = 70
        ) {
            const assessment =
                await assessmentMock.createAssessment(
                    courseId,
                    {
                        ...assessmentData,
                        passingPercentage
                    }
                );

            const answers = [];

            for (const [index, points] of [7, 3].entries()) {
                const question =
                    await assessmentMock.addQuestion(
                        assessment.id,
                        {
                            questionText: `Question ${index + 1}`,
                            points,
                            displayOrder: index + 1
                        }
                    );

                const correct =
                    await assessmentMock.addOption(
                        question.id,
                        {
                            optionText: "Correct answer",
                            correct: true,
                            displayOrder: 1
                        }
                    );

                const incorrect =
                    await assessmentMock.addOption(
                        question.id,
                        {
                            optionText: "Incorrect answer",
                            correct: false,
                            displayOrder: 2
                        }
                    );

                answers.push({
                    questionId: question.id,
                    selectedOptionId:
                        index === 0 ? correct.id : incorrect.id
                });
            }

            await assessmentMock.publishAssessment(
                assessment.id
            );

            return { assessment, answers };
        }

        // Authentication and eligibility

        test("rejects unauthenticated submissions", async () => {
            loadSession.mockReturnValue(null);

            await expect(
                assessmentMock.submitAssessment(
                    1,
                    correctAnswers()
                )
            ).rejects.toThrow("Authentication required.");
        });

        test.each([
            ["TRAINER"],
            ["ADMIN"]
        ])("rejects submission without learner role: %s", async role => {
            await enrollLearner();

            loadSession.mockReturnValue({
                user: {
                    id: learnerId,
                    roles: [role]
                }
            });

            await expect(
                assessmentMock.submitAssessment(
                    1,
                    correctAnswers()
                )
            ).rejects.toThrow(
                "An active learner account is required."
            );
        });

        test("rejects submission without enrollment", async () => {
            signInAsLearner();

            await expect(
                assessmentMock.submitAssessment(
                    1,
                    correctAnswers()
                )
            ).rejects.toThrow(
                "You must enroll in this course first."
            );
        });

        test("rejects submission after enrollment cancellation", async () => {
            const enrollment = await enrollLearner();

            await enrollmentMock.cancelEnrollment(
                enrollment.id
            );

            await expect(
                assessmentMock.submitAssessment(
                    1,
                    correctAnswers()
                )
            ).rejects.toThrow(
                "You must enroll in this course first."
            );
        });

        test("rejects submission to a nonexistent assessment", async () => {
            await enrollLearner();

            await expect(
                assessmentMock.submitAssessment(
                    999,
                    correctAnswers()
                )
            ).rejects.toThrow("Assessment not found.");
        });

        test("rejects submission to a draft assessment", async () => {
            const draft =
                await assessmentMock.createAssessment(
                    courseId,
                    assessmentData
                );

            await enrollLearner();

            await expect(
                assessmentMock.submitAssessment(
                    draft.id,
                    correctAnswers()
                )
            ).rejects.toThrow("Assessment not found.");
        });

        test("rejects submission to a closed assessment", async () => {
            await assessmentMock.closeAssessment(1);

            await enrollLearner();

            await expect(
                assessmentMock.submitAssessment(
                    1,
                    correctAnswers()
                )
            ).rejects.toThrow("Assessment not found.");
        });

        // Request validation

        test.each([
            null,
            undefined,
            {},
            "invalid",
            []
        ])("rejects an invalid answer collection: %j", async answers => {
            await enrollLearner();

            await expect(
                assessmentMock.submitAssessment(1, answers)
            ).rejects.toThrow(
                "At least one answer is required."
            );
        });

        test.each([
            null,
            undefined
        ])("rejects a missing answer entry: %j", async entry => {
            await enrollLearner();

            const answers = correctAnswers();
            answers[4] = entry;

            await expect(
                assessmentMock.submitAssessment(1, answers)
            ).rejects.toThrow("Answer cannot be null.");
        });

        test.each([
            null,
            undefined,
            0,
            -1,
            1.5,
            "1",
            NaN,
            Infinity
        ])("rejects invalid question ID: %j", async questionId => {
            await enrollLearner();

            const answers = correctAnswers();
            answers[0].questionId = questionId;

            await expect(
                assessmentMock.submitAssessment(1, answers)
            ).rejects.toThrow(
                "A valid question ID is required."
            );
        });

        test.each([
            null,
            undefined,
            0,
            -1,
            1.5,
            "2",
            NaN,
            Infinity
        ])("rejects invalid selected option ID: %j", async selectedOptionId => {
            await enrollLearner();

            const answers = correctAnswers();
            answers[0].selectedOptionId = selectedOptionId;

            await expect(
                assessmentMock.submitAssessment(1, answers)
            ).rejects.toThrow(
                "A valid selected option ID is required."
            );
        });

        test("rejects incomplete submissions", async () => {
            await enrollLearner();

            const answers = correctAnswers().slice(0, 4);

            await expect(
                assessmentMock.submitAssessment(1, answers)
            ).rejects.toThrow(
                "Answer every question before submitting."
            );
        });

        test("rejects duplicate question answers", async () => {
            await enrollLearner();

            const answers = correctAnswers();
            answers[4] = { ...answers[0] };

            await expect(
                assessmentMock.submitAssessment(1, answers)
            ).rejects.toThrow(
                "Answer every question before submitting."
            );
        });

        test("rejects questions outside the assessment", async () => {
            await enrollLearner();

            const answers = correctAnswers();
            answers[4].questionId = 999;

            await expect(
                assessmentMock.submitAssessment(1, answers)
            ).rejects.toThrow("Invalid answer selection.");
        });

        test("rejects nonexistent options", async () => {
            await enrollLearner();

            const answers = correctAnswers();
            answers[4].selectedOptionId = 999;

            await expect(
                assessmentMock.submitAssessment(1, answers)
            ).rejects.toThrow("Invalid answer selection.");
        });

        test("rejects an option belonging to another question", async () => {
            await enrollLearner();

            const answers = correctAnswers();
            answers[0].selectedOptionId = 7;

            await expect(
                assessmentMock.submitAssessment(1, answers)
            ).rejects.toThrow("Invalid answer selection.");
        });

        // Scoring and result structure

        test("awards full points for every correct answer", async () => {
            const enrollment = await enrollLearner();

            const result =
                await assessmentMock.submitAssessment(
                    1,
                    correctAnswers()
                );

            expect(result.attempt).toEqual({
                id: 1,
                assessmentId: 1,
                enrollmentId: enrollment.id,
                learnerId,
                score: 50,
                maxScore: 50,
                percentage: 100,
                passed: true,
                submittedAt: expect.any(String)
            });

            expect(
                Number.isNaN(
                    Date.parse(result.attempt.submittedAt)
                )
            ).toBe(false);

            expect(result.answers).toHaveLength(5);

            expect(result.answers[0]).toEqual({
                id: 1,
                questionId: 1,
                selectedOptionId: 2,
                awardedPoints: 10
            });

            expect(
                result.answers.every(
                    answer => answer.awardedPoints === 10
                )
            ).toBe(true);
        });

        test("awards zero points for incorrect answers", async () => {
            await enrollLearner();

            const result =
                await assessmentMock.submitAssessment(
                    1,
                    incorrectAnswers()
                );

            expect(result.attempt).toMatchObject({
                score: 0,
                maxScore: 50,
                percentage: 0,
                passed: false
            });

            expect(
                result.answers.every(
                    answer => answer.awardedPoints === 0
                )
            ).toBe(true);
        });

        test.each([
            [3, 30, 60, false],
            [4, 40, 80, true]
        ])("scores %i correct answers accurately", async (
            correctCount,
            score,
            percentage,
            passed
        ) => {
            await enrollLearner();

            const correct = correctAnswers();
            const incorrect = incorrectAnswers();

            const answers = correct.map(
                (answer, index) =>
                    index < correctCount
                        ? answer
                        : incorrect[index]
            );

            const result =
                await assessmentMock.submitAssessment(
                    1,
                    answers
                );

            expect(result.attempt).toMatchObject({
                score,
                maxScore: 50,
                percentage,
                passed
            });
        });

        test.each([
            [69, true],
            [70, true],
            [71, false]
        ])("applies weighted scoring with a %i%% passing threshold", async (
            passingPercentage,
            passed
        ) => {
            const { assessment, answers } =
                await createWeightedAssessment(
                    passingPercentage
                );

            await enrollLearner();

            const result =
                await assessmentMock.submitAssessment(
                    assessment.id,
                    answers
                );

            expect(result.attempt).toMatchObject({
                score: 7,
                maxScore: 10,
                percentage: 70,
                passed
            });

            expect(
                result.answers.map(
                    answer => answer.awardedPoints
                )
            ).toEqual([7, 0]);
        });

        test("allows repeated attempts with independent scores and IDs", async () => {
            await enrollLearner();

            const first =
                await assessmentMock.submitAssessment(
                    1,
                    incorrectAnswers()
                );

            const second =
                await assessmentMock.submitAssessment(
                    1,
                    correctAnswers()
                );

            expect(first.attempt).toMatchObject({
                id: 1,
                score: 0,
                passed: false
            });

            expect(second.attempt).toMatchObject({
                id: 2,
                score: 50,
                passed: true
            });

            expect(
                second.answers.map(answer => answer.id)
            ).toEqual([6, 7, 8, 9, 10]);
        });

        test("processes answers in question display order", async () => {
            await enrollLearner();

            const result =
                await assessmentMock.submitAssessment(
                    1,
                    correctAnswers().reverse()
                );

            expect(
                result.answers.map(answer => answer.questionId)
            ).toEqual([1, 2, 3, 4, 5]);
        });

        // Atomicity and defensive copies

        test("does not persist an invalid submission", async () => {
            await enrollLearner();

            const answers = correctAnswers();
            answers[4].selectedOptionId = 999;

            await expect(
                assessmentMock.submitAssessment(1, answers)
            ).rejects.toThrow("Invalid answer selection.");

            expect(
                await assessmentMock.getMyAttempts()
            ).toEqual([]);
        });

        test("does not consume attempt or answer IDs after failed validation", async () => {
            await enrollLearner();

            const invalid = correctAnswers();
            invalid[4].selectedOptionId = 999;

            await expect(
                assessmentMock.submitAssessment(1, invalid)
            ).rejects.toThrow("Invalid answer selection.");

            const result =
                await assessmentMock.submitAssessment(
                    1,
                    correctAnswers()
                );

            expect(result.attempt.id).toBe(1);

            expect(
                result.answers.map(answer => answer.id)
            ).toEqual([1, 2, 3, 4, 5]);
        });

        test("returns a defensive copy of the submitted result", async () => {
            await enrollLearner();

            const result =
                await assessmentMock.submitAssessment(
                    1,
                    correctAnswers()
                );

            result.attempt.score = 0;
            result.attempt.passed = false;
            result.answers[0].awardedPoints = 0;
            result.answers.length = 0;

            const stored =
                await assessmentMock.getAttemptDetails(1);

            expect(stored.attempt.score).toBe(50);
            expect(stored.attempt.passed).toBe(true);
            expect(stored.answers).toHaveLength(5);
            expect(stored.answers[0].awardedPoints).toBe(10);
        });

        test("does not retain references to submitted answer objects", async () => {
            await enrollLearner();

            const answers = correctAnswers();

            await assessmentMock.submitAssessment(1, answers);

            answers[0].selectedOptionId = 999;
            answers.length = 0;

            const stored =
                await assessmentMock.getAttemptDetails(1);

            expect(stored.answers).toHaveLength(5);
            expect(stored.answers[0].selectedOptionId).toBe(2);
        });
    });

    describe("learner attempt history", () => {
        const learnerId = 10;

        function signInAsLearner(id = learnerId) {
            loadSession.mockReturnValue({
                user: {
                    id,
                    roles: ["LEARNER"]
                }
            });
        }

        function correctAnswers() {
            return [
                { questionId: 1, selectedOptionId: 2 },
                { questionId: 2, selectedOptionId: 7 },
                { questionId: 3, selectedOptionId: 11 },
                { questionId: 4, selectedOptionId: 13 },
                { questionId: 5, selectedOptionId: 20 }
            ];
        }

        async function createAttempt(id = learnerId) {
            signInAsLearner(id);

            await enrollmentMock.enroll(courseId);

            return assessmentMock.submitAssessment(
                1,
                correctAnswers()
            );
        }

        const historyMethods = [
            ["getAssessmentAttempts", [1]],
            ["getMyAttempts", []],
            ["getAttemptDetails", [1]]
        ];

        // Authentication and authorization

        test.each(historyMethods)(
            "rejects unauthenticated access to %s",
            async (method, args) => {
                loadSession.mockReturnValue(null);

                await expect(
                    assessmentMock[method](...args)
                ).rejects.toThrow("Authentication required.");
            }
        );

        test.each(
            historyMethods.flatMap(([method, args]) =>
                ["TRAINER", "ADMIN"].map(role => [
                    method,
                    args,
                    role
                ])
            )
        )(
            "rejects unauthorized %s with arguments %j and role %s",
            async (method, args, role) => {
                await createAttempt();

                loadSession.mockReturnValue({
                    user: {
                        id: learnerId,
                        roles: [role]
                    }
                });

                await expect(
                    assessmentMock[method](...args)
                ).rejects.toThrow(
                    "An active learner account is required."
                );
            }
        );

        test("allows history access for a multi-role learner", async () => {
            await createAttempt();

            loadSession.mockReturnValue({
                user: {
                    id: learnerId,
                    roles: ["TRAINER", "LEARNER"]
                }
            });

            expect(
                await assessmentMock.getMyAttempts()
            ).toHaveLength(1);

            expect(
                await assessmentMock.getAssessmentAttempts(1)
            ).toHaveLength(1);

            expect(
                await assessmentMock.getAttemptDetails(1)
            ).toMatchObject({
                attempt: { id: 1, learnerId }
            });
        });

        // Empty history and retrieval

        test("returns empty history for a learner without attempts", async () => {
            signInAsLearner();

            expect(
                await assessmentMock.getMyAttempts()
            ).toEqual([]);

            expect(
                await assessmentMock.getAssessmentAttempts(1)
            ).toEqual([]);
        });

        test("returns the submitted attempt summary", async () => {
            const result = await createAttempt();

            expect(
                await assessmentMock.getMyAttempts()
            ).toEqual([result.attempt]);

            expect(
                await assessmentMock.getAssessmentAttempts(1)
            ).toEqual([result.attempt]);
        });

        test("returns complete attempt details", async () => {
            const result = await createAttempt();

            expect(
                await assessmentMock.getAttemptDetails(
                    result.attempt.id
                )
            ).toEqual(result);
        });

        test("rejects nonexistent attempt details", async () => {
            signInAsLearner();

            await expect(
                assessmentMock.getAttemptDetails(999)
            ).rejects.toThrow("Attempt not found.");
        });

        test("filters attempts by assessment ID", async () => {
            await createAttempt();

            expect(
                await assessmentMock.getAssessmentAttempts(999)
            ).toEqual([]);

            expect(
                await assessmentMock.getAssessmentAttempts(1)
            ).toHaveLength(1);
        });

        // Ownership and isolation

        test("isolates attempt history between learners", async () => {
            const first = await createAttempt(learnerId);

            const second = await createAttempt(learnerId + 1);

            expect(
                await assessmentMock.getMyAttempts()
            ).toEqual([second.attempt]);

            expect(
                await assessmentMock.getAssessmentAttempts(1)
            ).toEqual([second.attempt]);

            signInAsLearner(learnerId);

            expect(
                await assessmentMock.getMyAttempts()
            ).toEqual([first.attempt]);

            expect(
                await assessmentMock.getAssessmentAttempts(1)
            ).toEqual([first.attempt]);
        });

        test("rejects access to another learner's attempt details", async () => {
            const result = await createAttempt();

            signInAsLearner(learnerId + 1);

            await expect(
                assessmentMock.getAttemptDetails(
                    result.attempt.id
                )
            ).rejects.toThrow("Attempt not found.");
        });

        // Ordering and historical preservation

        test("returns attempts newest first", async () => {
            const first = await createAttempt();

            const second =
                await assessmentMock.submitAssessment(
                    1,
                    correctAnswers()
                );

            const third =
                await assessmentMock.submitAssessment(
                    1,
                    correctAnswers()
                );

            const expected = [
                third.attempt,
                second.attempt,
                first.attempt
            ];

            expect(
                await assessmentMock.getMyAttempts()
            ).toEqual(expected);

            expect(
                await assessmentMock.getAssessmentAttempts(1)
            ).toEqual(expected);
        });

        test("preserves attempt history after enrollment cancellation", async () => {
            const result = await createAttempt();

            await enrollmentMock.cancelEnrollment(
                result.attempt.enrollmentId
            );

            expect(
                await assessmentMock.getMyAttempts()
            ).toEqual([result.attempt]);

            expect(
                await assessmentMock.getAssessmentAttempts(1)
            ).toEqual([result.attempt]);

            expect(
                await assessmentMock.getAttemptDetails(
                    result.attempt.id
                )
            ).toEqual(result);
        });

        test("preserves attempt history after assessment closure", async () => {
            const result = await createAttempt();

            loadSession.mockReturnValue({
                user: {
                    id: trainerId,
                    roles: ["TRAINER"]
                }
            });

            await assessmentMock.closeAssessment(1);

            signInAsLearner();

            expect(
                await assessmentMock.getMyAttempts()
            ).toEqual([result.attempt]);

            expect(
                await assessmentMock.getAssessmentAttempts(1)
            ).toEqual([result.attempt]);

            expect(
                await assessmentMock.getAttemptDetails(
                    result.attempt.id
                )
            ).toEqual(result);
        });

        // Defensive copies

        test.each([
            ["getMyAttempts", []],
            ["getAssessmentAttempts", [1]]
        ])(
            "returns defensive copies from %s",
            async (method, args) => {
                const result = await createAttempt();

                const history =
                    await assessmentMock[method](...args);

                history[0].score = 0;
                history[0].passed = false;
                history[0].learnerId = 999;
                history.length = 0;

                expect(
                    await assessmentMock[method](...args)
                ).toEqual([result.attempt]);
            }
        );

        test("returns defensive copies of attempt details and answers", async () => {
            const result = await createAttempt();

            const details =
                await assessmentMock.getAttemptDetails(
                    result.attempt.id
                );

            details.attempt.score = 0;
            details.attempt.passed = false;
            details.answers[0].awardedPoints = 0;
            details.answers[0].selectedOptionId = 999;
            details.answers.length = 0;

            expect(
                await assessmentMock.getAttemptDetails(
                    result.attempt.id
                )
            ).toEqual(result);
        });
    });

    describe("assessment results management", () => {
        const learnerId = 10;
        const secondLearnerId = 11;
        const adminId = 3;

        function signIn(id, roles) {
            loadSession.mockReturnValue({
                user: { id, roles }
            });
        }

        function signInAsTrainer() {
            signIn(trainerId, ["TRAINER"]);
        }

        function signInAsAdmin() {
            signIn(adminId, ["ADMIN"]);
        }

        function correctAnswers() {
            return [
                { questionId: 1, selectedOptionId: 2 },
                { questionId: 2, selectedOptionId: 7 },
                { questionId: 3, selectedOptionId: 11 },
                { questionId: 4, selectedOptionId: 13 },
                { questionId: 5, selectedOptionId: 20 }
            ];
        }

        async function createAttempt(id = learnerId) {
            signIn(id, ["LEARNER"]);

            await enrollmentMock.enroll(courseId);

            return assessmentMock.submitAssessment(
                1,
                correctAnswers()
            );
        }

        async function createSecondAssessment() {
            signInAsTrainer();

            const assessment =
                await assessmentMock.createAssessment(
                    courseId,
                    assessmentData
                );

            const question =
                await assessmentMock.addQuestion(
                    assessment.id,
                    {
                        questionText: "Practice question",
                        points: 10,
                        displayOrder: 1
                    }
                );

            const correct =
                await assessmentMock.addOption(
                    question.id,
                    {
                        optionText: "Correct answer",
                        correct: true,
                        displayOrder: 1
                    }
                );

            await assessmentMock.addOption(
                question.id,
                {
                    optionText: "Incorrect answer",
                    correct: false,
                    displayOrder: 2
                }
            );

            await assessmentMock.publishAssessment(
                assessment.id
            );

            return {
                assessment,
                answers: [
                    {
                        questionId: question.id,
                        selectedOptionId: correct.id
                    }
                ]
            };
        }

        const resultMethods = [
            ["getAssessmentResults", [1]],
            ["getLearnerAssessmentResults", [1, learnerId]],
            ["getResultDetails", [1]]
        ];

        // Authorization

        test.each(resultMethods)(
            "rejects unauthenticated access to %s",
            async (method, args) => {
                loadSession.mockReturnValue(null);

                await expect(
                    assessmentMock[method](...args)
                ).rejects.toThrow("Authentication required.");
            }
        );

        test.each(resultMethods)(
            "rejects learner access to %s",
            async (method, args) => {
                await createAttempt();

                await expect(
                    assessmentMock[method](...args)
                ).rejects.toThrow(
                    "Trainer or administrator access required."
                );
            }
        );

        test.each([
            ["TRAINER"],
            ["ADMIN"],
            ["TRAINER", "ADMIN"],
            ["LEARNER", "TRAINER"],
            ["LEARNER", "ADMIN"]
        ].map(roles => [roles]))(
            "allows result access with roles %j",
            async roles => {
                const result = await createAttempt();

                signIn(trainerId, roles);

                expect(
                    await assessmentMock.getAssessmentResults(1)
                ).toEqual([result.attempt]);

                expect(
                    await assessmentMock.getLearnerAssessmentResults(
                        1,
                        learnerId
                    )
                ).toEqual([result.attempt]);

                expect(
                    await assessmentMock.getResultDetails(
                        result.attempt.id
                    )
                ).toEqual(result);
            }
        );

        // Assessment results

        test("returns empty results for an assessment without attempts", async () => {
            expect(
                await assessmentMock.getAssessmentResults(1)
            ).toEqual([]);
        });

        test("returns results for all learners in newest-first order", async () => {
            const first = await createAttempt();

            const second =
                await createAttempt(secondLearnerId);

            signInAsTrainer();

            expect(
                await assessmentMock.getAssessmentResults(1)
            ).toEqual([
                second.attempt,
                first.attempt
            ]);
        });

        test("returns all retakes for the same learner", async () => {
            const first = await createAttempt();

            const second =
                await assessmentMock.submitAssessment(
                    1,
                    correctAnswers()
                );

            signInAsTrainer();

            expect(
                await assessmentMock.getAssessmentResults(1)
            ).toEqual([
                second.attempt,
                first.attempt
            ]);
        });

        test("isolates results between assessments", async () => {
            const { assessment, answers } =
                await createSecondAssessment();

            const first = await createAttempt();

            const second =
                await assessmentMock.submitAssessment(
                    assessment.id,
                    answers
                );

            signInAsTrainer();

            expect(
                await assessmentMock.getAssessmentResults(1)
            ).toEqual([first.attempt]);

            expect(
                await assessmentMock.getAssessmentResults(
                    assessment.id
                )
            ).toEqual([second.attempt]);
        });

        test("allows result lookup for a draft assessment", async () => {
            const draft =
                await assessmentMock.createAssessment(
                    courseId,
                    assessmentData
                );

            expect(
                await assessmentMock.getAssessmentResults(
                    draft.id
                )
            ).toEqual([]);
        });

        test("preserves results after assessment closure", async () => {
            const result = await createAttempt();

            signInAsTrainer();

            await assessmentMock.closeAssessment(1);

            expect(
                await assessmentMock.getAssessmentResults(1)
            ).toEqual([result.attempt]);

            expect(
                await assessmentMock.getResultDetails(
                    result.attempt.id
                )
            ).toEqual(result);
        });

        test("preserves results after enrollment cancellation", async () => {
            const result = await createAttempt();

            await enrollmentMock.cancelEnrollment(
                result.attempt.enrollmentId
            );

            signInAsAdmin();

            expect(
                await assessmentMock.getAssessmentResults(1)
            ).toEqual([result.attempt]);

            expect(
                await assessmentMock.getLearnerAssessmentResults(
                    1,
                    learnerId
                )
            ).toEqual([result.attempt]);

            expect(
                await assessmentMock.getResultDetails(
                    result.attempt.id
                )
            ).toEqual(result);
        });

        // Assessment existence validation

        test.each([
            ["getAssessmentResults", []],
            ["getLearnerAssessmentResults", [learnerId]]
        ])(
            "rejects nonexistent assessments through %s",
            async (method, args) => {
                await expect(
                    assessmentMock[method](999, ...args)
                ).rejects.toThrow("Assessment not found.");
            }
        );

        test.each([
            ["getAssessmentResults", []],
            ["getLearnerAssessmentResults", [learnerId]]
        ])(
            "rejects deleted assessments through %s",
            async (method, args) => {
                const draft =
                    await assessmentMock.createAssessment(
                        courseId,
                        assessmentData
                    );

                await assessmentMock.deleteAssessment(draft.id);

                await expect(
                    assessmentMock[method](draft.id, ...args)
                ).rejects.toThrow("Assessment not found.");
            }
        );

        // Learner-specific results

        test("filters results by learner ID", async () => {
            const first = await createAttempt();

            const second =
                await createAttempt(secondLearnerId);

            signInAsTrainer();

            expect(
                await assessmentMock.getLearnerAssessmentResults(
                    1,
                    learnerId
                )
            ).toEqual([first.attempt]);

            expect(
                await assessmentMock.getLearnerAssessmentResults(
                    1,
                    secondLearnerId
                )
            ).toEqual([second.attempt]);
        });

        test("returns empty results for a learner without attempts", async () => {
            await createAttempt();

            signInAsTrainer();

            expect(
                await assessmentMock.getLearnerAssessmentResults(
                    1,
                    999
                )
            ).toEqual([]);
        });

        test("filters learner results by assessment ID", async () => {
            const { assessment, answers } =
                await createSecondAssessment();

            const first = await createAttempt();

            const second =
                await assessmentMock.submitAssessment(
                    assessment.id,
                    answers
                );

            signInAsTrainer();

            expect(
                await assessmentMock.getLearnerAssessmentResults(
                    1,
                    learnerId
                )
            ).toEqual([first.attempt]);

            expect(
                await assessmentMock.getLearnerAssessmentResults(
                    assessment.id,
                    learnerId
                )
            ).toEqual([second.attempt]);
        });

        test("returns learner retakes in newest-first order", async () => {
            const first = await createAttempt();

            const second =
                await assessmentMock.submitAssessment(
                    1,
                    correctAnswers()
                );

            signInAsTrainer();

            expect(
                await assessmentMock.getLearnerAssessmentResults(
                    1,
                    learnerId
                )
            ).toEqual([
                second.attempt,
                first.attempt
            ]);
        });

        // Detailed results

        test("returns complete graded attempt details", async () => {
            const result = await createAttempt();

            signInAsTrainer();

            const details =
                await assessmentMock.getResultDetails(
                    result.attempt.id
                );

            expect(details).toEqual(result);
            expect(details.answers).toHaveLength(5);

            expect(details.answers[0]).toMatchObject({
                questionId: 1,
                selectedOptionId: 2,
                awardedPoints: 10
            });
        });

        test("rejects nonexistent attempt details", async () => {
            await expect(
                assessmentMock.getResultDetails(999)
            ).rejects.toThrow("Attempt not found.");
        });

        // Defensive copies

        test.each([
            ["getAssessmentResults", [1]],
            ["getLearnerAssessmentResults", [1, learnerId]]
        ])(
            "returns defensive copies from %s",
            async (method, args) => {
                const result = await createAttempt();

                signInAsTrainer();

                const results =
                    await assessmentMock[method](...args);

                results[0].score = 0;
                results[0].passed = false;
                results[0].learnerId = 999;
                results.length = 0;

                expect(
                    await assessmentMock[method](...args)
                ).toEqual([result.attempt]);
            }
        );

        test("returns defensive copies of detailed results", async () => {
            const result = await createAttempt();

            signInAsAdmin();

            const details =
                await assessmentMock.getResultDetails(
                    result.attempt.id
                );

            details.attempt.score = 0;
            details.attempt.passed = false;
            details.answers[0].awardedPoints = 0;
            details.answers.length = 0;

            expect(
                await assessmentMock.getResultDetails(
                    result.attempt.id
                )
            ).toEqual(result);
        });
    });
});