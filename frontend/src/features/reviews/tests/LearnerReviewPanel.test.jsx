import { fireEvent, render, screen } from "@testing-library/react";
import LearnerReviewPanel from "../components/organisms/LearnerReviewPanel.jsx";

function load(enrollments) {
    return jest.fn().mockResolvedValue(enrollments);
}

test("shows the review form for a completed enrollment in this course", async () => {
    const submitReview = jest.fn().mockResolvedValue({ id: 1 });
    const onSubmitted = jest.fn();
    render(
        <LearnerReviewPanel
            courseId="5"
            loadEnrollments={load([{ id: 40, courseId: 5, status: "COMPLETED" }])}
            submitReview={submitReview}
            onSubmitted={onSubmitted}
        />,
    );

    expect(await screen.findByRole("form", { name: "Leave a review" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("radio", { name: "5 stars" }));
    fireEvent.click(screen.getByRole("button", { name: "Submit review" }));

    await screen.findByText(/once an admin approves it/);
    expect(submitReview).toHaveBeenCalledWith(40, { rating: 5, content: null });
    expect(onSubmitted).toHaveBeenCalled();
});

test("asks the learner to finish an active enrollment first", async () => {
    render(<LearnerReviewPanel courseId={5} loadEnrollments={load([{ id: 40, courseId: 5, status: "ACTIVE" }])} />);

    expect(await screen.findByText("Finish this course to leave a review.")).toBeInTheDocument();
    expect(screen.queryByRole("form")).not.toBeInTheDocument();
});

test("asks the learner to enroll when there is no enrollment for this course", async () => {
    render(<LearnerReviewPanel courseId={5} loadEnrollments={load([{ id: 41, courseId: 9, status: "COMPLETED" }])} />);

    expect(await screen.findByText("Enroll in this course to leave a review.")).toBeInTheDocument();
});

test("ignores cancelled enrollments", async () => {
    render(<LearnerReviewPanel courseId={5} loadEnrollments={load([{ id: 40, courseId: 5, status: "CANCELLED" }])} />);

    expect(await screen.findByText("Enroll in this course to leave a review.")).toBeInTheDocument();
});

test("shows loading, then an error when enrollments cannot be loaded", async () => {
    render(<LearnerReviewPanel courseId={5} loadEnrollments={jest.fn().mockRejectedValue(new Error("down"))} />);

    expect(screen.getByRole("status")).toHaveTextContent("Checking your enrollment...");
    expect(await screen.findByRole("alert")).toHaveTextContent("Unable to check your enrollment");
});
