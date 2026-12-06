import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import LearnerAttemptHistoryPage from "../pages/LearnerAttemptHistoryPage.jsx";
import { assessmentService } from "../services/assessmentService.js";
jest.mock("../services/assessmentService.js", () => ({ assessmentService: { getMyAttempts: jest.fn(), getAttemptDetails: jest.fn() } }));
const attempt = { id: 5, assessmentId: 2, assessmentTitle: "Past quiz", courseId: 77, score: 9, maxScore: 10, percentage: 90, passed: true, passingPercentage: 70, submittedAt: "2026-12-01T12:00:00" };
beforeEach(() => {
    jest.resetAllMocks();
    assessmentService.getMyAttempts.mockResolvedValue([attempt]);
    assessmentService.getAttemptDetails.mockResolvedValue({ attempt, answers: [] });
});
function open(onBackToLearning = jest.fn()) { render(<MemoryRouter><LearnerAttemptHistoryPage onBackToLearning={onBackToLearning} /></MemoryRouter>); }
test("history does not depend on active enrollments or published assessments", async () => {
    open();
    expect(await screen.findByText("Past quiz")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "View attempt #5" }));
    expect(await screen.findByText("Assessment passed")).toBeInTheDocument();
    expect(assessmentService.getAttemptDetails).toHaveBeenCalledWith(5);
    expect(screen.queryByRole("button", { name: "Retake assessment" })).not.toBeInTheDocument();
});
test("history list failure can be retried", async () => {
    assessmentService.getMyAttempts.mockRejectedValueOnce(new Error("Unavailable"));
    open(); expect(await screen.findByRole("alert")).toHaveTextContent("Unavailable");
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(await screen.findByText("Past quiz")).toBeInTheDocument();
});
test("history detail failure preserves the list", async () => {
    assessmentService.getAttemptDetails.mockRejectedValueOnce(new Error("Unavailable"));
    open(); fireEvent.click(await screen.findByRole("button", { name: "View attempt #5" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Unavailable");
    expect(screen.getByText("Past quiz")).toBeInTheDocument();
});
test("history has an empty state", async () => {
    assessmentService.getMyAttempts.mockResolvedValue([]);
    open(); expect(await screen.findByText("No assessments attempted yet.")).toBeInTheDocument();
});

test("returns to the existing My Learning view without navigating to a new route", async () => {
    const back = jest.fn();
    open(back);
    await screen.findByText("Past quiz");
    fireEvent.click(screen.getByRole("button", { name: "Back to My Learning" }));
    expect(back).toHaveBeenCalledTimes(1);
});
