import {
    render,
    screen,
    fireEvent,
    within,
    waitFor,
    act,
} from "@testing-library/react";

import TrainerAssessmentsPage from
    "../pages/TrainerAssessmentsPage.jsx";

import { assessmentService } from
    "../services/assessmentService.js";

jest.mock("../services/assessmentService.js", () => ({
    assessmentService: {
        getCourseAssessments: jest.fn(),
        getAssessment: jest.fn(),
        createAssessment: jest.fn(),
        addQuestion: jest.fn(),
        addOption: jest.fn(),
        publishAssessment: jest.fn(),
        closeAssessment: jest.fn(),
    },
}));

jest.mock("../../../config/apiConfig.js", () => ({
    USE_MOCK_API: true,
}));

describe("TrainerAssessmentsPage", () => {
    const publishedAssessment = {
        id: 1,
        courseId: 101,
        title: "Java Fundamentals Quiz",
        description: "Test your Java knowledge.",
        passingPercentage: 70,
        status: "PUBLISHED",
    };

    const draftAssessment = {
        id: 2,
        courseId: 101,
        title: "Java Practice Assessment",
        description: "Practice Java concepts.",
        passingPercentage: 75,
        status: "DRAFT",
    };

    const sqlAssessment = {
        id: 3,
        courseId: 102,
        title: "SQL Fundamentals Quiz",
        description: "Test your SQL knowledge.",
        passingPercentage: 80,
        status: "CLOSED",
    };

    const javaAssessments = [
        publishedAssessment,
        draftAssessment,
    ];

    function deferredPromise() {
        let resolve;
        let reject;

        const promise = new Promise((res, rej) => {
            resolve = res;
            reject = rej;
        });

        return { promise, resolve, reject };
    }

    function getCourseSelector() {
        return screen.getByRole("combobox", {
            name: "Course",
        });
    }

    function getAssessmentCard(title) {
        return screen.getByRole("heading", {
            name: title,
            level: 3,
        }).closest("article");
    }

    async function renderLoadedPage() {
        const result = render(
            <TrainerAssessmentsPage />
        );

        await screen.findByRole("heading", {
            name: publishedAssessment.title,
            level: 3,
        });

        return result;
    }

    beforeEach(() => {
        jest.resetAllMocks();

        require("../../../config/apiConfig.js")
            .USE_MOCK_API = true;

        assessmentService.getCourseAssessments
            .mockResolvedValue(javaAssessments);

        assessmentService.getAssessment
            .mockResolvedValue({
                assessment: publishedAssessment,
                questions: [],
            });
    });

    describe("initial rendering and loading", () => {
        test("renders the trainer assessment page heading", async () => {
            render(<TrainerAssessmentsPage />);

            expect(
                screen.getByRole("heading", {
                    name: "Manage assessments.",
                    level: 1,
                })
            ).toBeInTheDocument();

            await waitFor(() => {
                expect(
                    assessmentService.getCourseAssessments
                ).toHaveBeenCalledWith(101);
            });

            await screen.findByRole("heading", {
                name: publishedAssessment.title,
            });
        });

        test("loads the default Java course", async () => {
            await renderLoadedPage();

            expect(
                assessmentService.getCourseAssessments
            ).toHaveBeenCalledTimes(1);

            expect(
                assessmentService.getCourseAssessments
            ).toHaveBeenCalledWith(101);
        });

        test("uses the reusable CourseSelector", async () => {
            await renderLoadedPage();

            expect(
                getCourseSelector()
                    .closest(".m4-course-selector")
            ).toBeInTheDocument();
        });

        test("displays the default selected course", async () => {
            await renderLoadedPage();

            expect(
                getCourseSelector()
            ).toHaveValue("101");
        });

        test("renders all three demo courses", async () => {
            await renderLoadedPage();

            const selector = getCourseSelector();

            expect(
                within(selector).getByRole("option", {
                    name: "Java Fundamentals",
                })
            ).toBeInTheDocument();

            expect(
                within(selector).getByRole("option", {
                    name: "Foundations of SQL",
                })
            ).toBeInTheDocument();

            expect(
                within(selector).getByRole("option", {
                    name: "Build with JavaScript",
                })
            ).toBeInTheDocument();
        });

        test("uses the reusable LoadingState while loading", async () => {
            const pending = deferredPromise();

            assessmentService.getCourseAssessments
                .mockReturnValueOnce(pending.promise);

            render(<TrainerAssessmentsPage />);

            expect(
                screen.getByRole("status", {
                    busy: true,
                })
            ).toBeInTheDocument();

            expect(
                screen.queryByRole("article")
            ).not.toBeInTheDocument();

            await act(async () => {
                pending.resolve(javaAssessments);
            });

            expect(
                screen.queryByRole("status", {
                    busy: true,
                })
            ).not.toBeInTheDocument();
        });

        test("disables course selection during loading", async () => {
            const pending = deferredPromise();

            assessmentService.getCourseAssessments
                .mockReturnValueOnce(pending.promise);

            render(<TrainerAssessmentsPage />);

            expect(
                getCourseSelector()
            ).toBeDisabled();

            await act(async () => {
                pending.resolve(javaAssessments);
            });

            expect(
                getCourseSelector()
            ).toBeEnabled();
        });

        test("displays the mock mode notice", async () => {
            await renderLoadedPage();

            expect(
                screen.getByText(
                    "Preview mode — simulated assessment service"
                )
            ).toBeInTheDocument();
        });
    });

    describe("assessment listing", () => {
        test("renders an AssessmentCard for each assessment", async () => {
            await renderLoadedPage();

            const cards = screen.getAllByRole("article");

            expect(cards).toHaveLength(2);

            for (const card of cards) {
                expect(card).toHaveClass(
                    "m4-assessment-card"
                );
            }
        });

        test("displays published assessment metadata", async () => {
            await renderLoadedPage();

            const card = getAssessmentCard(
                publishedAssessment.title
            );

            expect(
                within(card).getByText("Published")
            ).toBeInTheDocument();

            expect(
                within(card).getByText("70%")
            ).toBeInTheDocument();

            expect(
                within(card).getByText(
                    publishedAssessment.description
                )
            ).toBeInTheDocument();
        });

        test("displays draft assessment metadata", async () => {
            await renderLoadedPage();

            const card = getAssessmentCard(
                draftAssessment.title
            );

            expect(
                within(card).getByText("Draft")
            ).toBeInTheDocument();

            expect(
                within(card).getByText("75%")
            ).toBeInTheDocument();
        });

        test("preserves assessment order", async () => {
            await renderLoadedPage();

            const cards = screen.getAllByRole("article");

            expect(
                within(cards[0]).getByRole("heading")
            ).toHaveTextContent(
                publishedAssessment.title
            );

            expect(
                within(cards[1]).getByRole("heading")
            ).toHaveTextContent(
                draftAssessment.title
            );
        });

        test("does not retrieve details automatically", async () => {
            await renderLoadedPage();

            expect(
                assessmentService.getAssessment
            ).not.toHaveBeenCalled();
        });

        test("renders an empty state when no assessments exist", async () => {
            assessmentService.getCourseAssessments
                .mockResolvedValueOnce([]);

            render(<TrainerAssessmentsPage />);

            expect(
                await screen.findByRole("heading", {
                    name: "No assessments yet.",
                })
            ).toBeInTheDocument();

            expect(
                screen.queryByRole("article")
            ).not.toBeInTheDocument();

            expect(
                screen.queryByRole("alert")
            ).not.toBeInTheDocument();
        });
    });

    describe("course selection", () => {
        test("loads assessments for a newly selected course", async () => {
            await renderLoadedPage();

            assessmentService.getCourseAssessments
                .mockResolvedValueOnce([sqlAssessment]);

            fireEvent.change(getCourseSelector(), {
                target: { value: "102" },
            });

            expect(
                await screen.findByRole("heading", {
                    name: sqlAssessment.title,
                    level: 3,
                })
            ).toBeInTheDocument();

            expect(
                assessmentService.getCourseAssessments
            ).toHaveBeenLastCalledWith(102);
        });

        test("removes assessments belonging to the previous course", async () => {
            await renderLoadedPage();

            assessmentService.getCourseAssessments
                .mockResolvedValueOnce([sqlAssessment]);

            fireEvent.change(getCourseSelector(), {
                target: { value: "102" },
            });

            await screen.findByRole("heading", {
                name: sqlAssessment.title,
            });

            expect(
                screen.queryByRole("heading", {
                    name: publishedAssessment.title,
                })
            ).not.toBeInTheDocument();

            expect(
                screen.queryByRole("heading", {
                    name: draftAssessment.title,
                })
            ).not.toBeInTheDocument();
        });

        test("does not display old assessments while loading a new course", async () => {
            await renderLoadedPage();

            const pending = deferredPromise();

            assessmentService.getCourseAssessments
                .mockReturnValueOnce(pending.promise);

            fireEvent.change(getCourseSelector(), {
                target: { value: "102" },
            });

            expect(
                screen.queryByRole("article")
            ).not.toBeInTheDocument();

            expect(
                screen.getByRole("status", {
                    busy: true,
                })
            ).toBeInTheDocument();

            await act(async () => {
                pending.resolve([sqlAssessment]);
            });
        });

        test("does not request assessments when course selection is cleared", async () => {
            await renderLoadedPage();

            fireEvent.change(getCourseSelector(), {
                target: { value: "" },
            });

            expect(
                await screen.findByRole("heading", {
                    name: "Select a course.",
                })
            ).toBeInTheDocument();

            expect(
                assessmentService.getCourseAssessments
            ).toHaveBeenCalledTimes(1);

            expect(
                screen.queryByRole("article")
            ).not.toBeInTheDocument();
        });

        test("can select another course after clearing the selection", async () => {
            await renderLoadedPage();

            fireEvent.change(getCourseSelector(), {
                target: { value: "" },
            });

            await screen.findByRole("heading", {
                name: "Select a course.",
            });

            assessmentService.getCourseAssessments
                .mockResolvedValueOnce([sqlAssessment]);

            fireEvent.change(getCourseSelector(), {
                target: { value: "102" },
            });

            expect(
                await screen.findByRole("heading", {
                    name: sqlAssessment.title,
                })
            ).toBeInTheDocument();
        });

        test("does not display an empty state while retrieving assessments", async () => {
            const pending = deferredPromise();

            assessmentService.getCourseAssessments
                .mockReturnValueOnce(pending.promise);

            render(<TrainerAssessmentsPage />);

            expect(
                screen.queryByRole("heading", {
                    name: "No assessments yet.",
                })
            ).not.toBeInTheDocument();

            await act(async () => {
                pending.resolve([]);
            });

            expect(
                screen.getByRole("heading", {
                    name: "No assessments yet.",
                })
            ).toBeInTheDocument();
        });
    });

    describe("listing errors and retry", () => {
        test("displays the service error when assessment retrieval fails", async () => {
            assessmentService.getCourseAssessments
                .mockRejectedValueOnce(
                    new Error("Assessment service unavailable.")
                );

            render(<TrainerAssessmentsPage />);

            expect(
                await screen.findByRole("alert")
            ).toHaveTextContent(
                "Assessment service unavailable."
            );
        });

        test.each([
            null,
            undefined,
            {},
            { message: "" },
            { message: "   " },
        ])(
            "displays a fallback for unexpected rejection %p",
            async rejection => {
                assessmentService.getCourseAssessments
                    .mockRejectedValueOnce(rejection);

                render(<TrainerAssessmentsPage />);

                expect(
                    await screen.findByRole("alert")
                ).toHaveTextContent(
                    "Unable to load assessments. Please try again."
                );
            }
        );

        test("does not display an empty state after a retrieval failure", async () => {
            assessmentService.getCourseAssessments
                .mockRejectedValueOnce(
                    new Error("Unable to connect.")
                );

            render(<TrainerAssessmentsPage />);

            await screen.findByRole("alert");

            expect(
                screen.queryByRole("heading", {
                    name: "No assessments yet.",
                })
            ).not.toBeInTheDocument();

            expect(
                screen.getByRole("button", {
                    name: "Try again",
                })
            ).toBeEnabled();
        });

        test("retries assessment retrieval for the selected course", async () => {
            assessmentService.getCourseAssessments
                .mockRejectedValueOnce(
                    new Error("Temporary failure.")
                );

            render(<TrainerAssessmentsPage />);

            await screen.findByRole("alert");

            fireEvent.click(
                screen.getByRole("button", {
                    name: "Try again",
                })
            );

            expect(
                await screen.findByRole("heading", {
                    name: publishedAssessment.title,
                })
            ).toBeInTheDocument();

            expect(
                assessmentService.getCourseAssessments
            ).toHaveBeenCalledTimes(2);

            expect(
                assessmentService.getCourseAssessments
            ).toHaveBeenLastCalledWith(101);

            expect(
                screen.queryByRole("alert")
            ).not.toBeInTheDocument();
        });

        test("displays the latest error when retry fails", async () => {
            assessmentService.getCourseAssessments
                .mockRejectedValueOnce(
                    new Error("First failure.")
                )
                .mockRejectedValueOnce(
                    new Error("Second failure.")
                );

            render(<TrainerAssessmentsPage />);

            await screen.findByRole("alert");

            fireEvent.click(
                screen.getByRole("button", {
                    name: "Try again",
                })
            );

            await waitFor(() => {
                expect(
                    screen.getByRole("alert")
                ).toHaveTextContent("Second failure.");
            });

            expect(
                screen.queryByText("First failure.")
            ).not.toBeInTheDocument();
        });

        test("does not retain previous course assessments after a failed course change", async () => {
            await renderLoadedPage();

            assessmentService.getCourseAssessments
                .mockRejectedValueOnce(
                    new Error("SQL assessments unavailable.")
                );

            fireEvent.change(getCourseSelector(), {
                target: { value: "102" },
            });

            expect(
                await screen.findByRole("alert")
            ).toHaveTextContent(
                "SQL assessments unavailable."
            );

            expect(
                screen.queryByRole("article")
            ).not.toBeInTheDocument();
        });

        test("allows changing courses after a listing failure", async () => {
            assessmentService.getCourseAssessments
                .mockRejectedValueOnce(
                    new Error("Java assessments unavailable.")
                );

            render(<TrainerAssessmentsPage />);

            await screen.findByRole("alert");

            assessmentService.getCourseAssessments
                .mockResolvedValueOnce([sqlAssessment]);

            fireEvent.change(getCourseSelector(), {
                target: { value: "102" },
            });

            expect(
                await screen.findByRole("heading", {
                    name: sqlAssessment.title,
                })
            ).toBeInTheDocument();

            expect(
                screen.queryByRole("alert")
            ).not.toBeInTheDocument();
        });
    });

    describe("assessment detail retrieval", () => {
        test("retrieves the selected assessment by ID", async () => {
            await renderLoadedPage();

            const card = getAssessmentCard(
                publishedAssessment.title
            );

            fireEvent.click(
                within(card).getByRole("button", {
                    name: "View details",
                })
            );

            expect(
                await screen.findByRole("button", {
                    name: "Back to assessments",
                })
            ).toBeInTheDocument();

            expect(
                assessmentService.getAssessment
            ).toHaveBeenCalledWith(1);
        });

        test("retrieves the correct assessment when another card is selected", async () => {
            await renderLoadedPage();

            assessmentService.getAssessment
                .mockResolvedValueOnce({
                    assessment: draftAssessment,
                    questions: [],
                });

            fireEvent.click(
                within(
                    getAssessmentCard(draftAssessment.title)
                ).getByRole("button", {
                    name: "View details",
                })
            );

            await screen.findByRole("button", {
                name: "Back to assessments",
            });

            expect(
                assessmentService.getAssessment
            ).toHaveBeenCalledWith(2);
        });

        test("disables details buttons during detail retrieval", async () => {
            await renderLoadedPage();

            const pending = deferredPromise();

            assessmentService.getAssessment
                .mockReturnValueOnce(pending.promise);

            fireEvent.click(
                within(
                    getAssessmentCard(publishedAssessment.title)
                ).getByRole("button", {
                    name: "View details",
                })
            );

            for (const button of screen.getAllByRole(
                "button",
                { name: "View details" }
            )) {
                expect(button).toBeDisabled();
            }

            expect(getCourseSelector()).toBeDisabled();

            await act(async () => {
                pending.resolve({
                    assessment: publishedAssessment,
                    questions: [],
                });
            });
        });

        test("preserves the assessment list when detail retrieval fails", async () => {
            await renderLoadedPage();

            assessmentService.getAssessment
                .mockRejectedValueOnce(
                    new Error("Assessment details unavailable.")
                );

            fireEvent.click(
                within(
                    getAssessmentCard(publishedAssessment.title)
                ).getByRole("button", {
                    name: "View details",
                })
            );

            expect(
                await screen.findByRole("alert")
            ).toHaveTextContent(
                "Assessment details unavailable."
            );

            expect(
                screen.getAllByRole("article")
            ).toHaveLength(2);
        });

        test("displays a fallback for unexpected detail retrieval errors", async () => {
            await renderLoadedPage();

            assessmentService.getAssessment
                .mockRejectedValueOnce(null);

            fireEvent.click(
                within(
                    getAssessmentCard(publishedAssessment.title)
                ).getByRole("button", {
                    name: "View details",
                })
            );

            expect(
                await screen.findByRole("alert")
            ).toHaveTextContent(
                "Unable to load assessment details. Please try again."
            );
        });

        test("allows retrying detail retrieval after a failure", async () => {
            await renderLoadedPage();

            assessmentService.getAssessment
                .mockRejectedValueOnce(
                    new Error("Temporary failure.")
                );

            const card = getAssessmentCard(
                publishedAssessment.title
            );

            fireEvent.click(
                within(card).getByRole("button", {
                    name: "View details",
                })
            );

            await screen.findByRole("alert");

            const retryButton = within(
                getAssessmentCard(publishedAssessment.title)
            ).getByRole("button", {
                name: "View details",
            });

            expect(retryButton).toBeEnabled();

            fireEvent.click(retryButton);

            expect(
                await screen.findByRole("button", {
                    name: "Back to assessments",
                })
            ).toBeInTheDocument();

            expect(
                screen.queryByRole("alert")
            ).not.toBeInTheDocument();
        });

        test("returns to the assessment list without another retrieval", async () => {
            await renderLoadedPage();

            fireEvent.click(
                within(
                    getAssessmentCard(publishedAssessment.title)
                ).getByRole("button", {
                    name: "View details",
                })
            );

            fireEvent.click(
                await screen.findByRole("button", {
                    name: "Back to assessments",
                })
            );

            expect(
                await screen.findByRole("heading", {
                    name: publishedAssessment.title,
                    level: 3,
                })
            ).toBeInTheDocument();

            expect(
                assessmentService.getCourseAssessments
            ).toHaveBeenCalledTimes(1);
        });
    });

    describe("real API mode", () => {
        test("preserves the live integration notice", () => {
            require("../../../config/apiConfig.js")
                .USE_MOCK_API = false;

            render(<TrainerAssessmentsPage />);

            expect(
                screen.getByText(
                    /Live course integration is pending/
                )
            ).toBeInTheDocument();
        });

        test("does not request mock courses in real API mode", () => {
            require("../../../config/apiConfig.js")
                .USE_MOCK_API = false;

            render(<TrainerAssessmentsPage />);

            expect(
                assessmentService.getCourseAssessments
            ).not.toHaveBeenCalled();

            expect(
                screen.queryByRole("combobox", {
                    name: "Course",
                })
            ).not.toBeInTheDocument();
        });
    });
});