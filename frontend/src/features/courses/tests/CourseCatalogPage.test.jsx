import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import CourseCatalogPage from "../pages/CourseCatalogPage.jsx";

// Starting acceptance cases, not passing tests. Implement with the shared Jest setup.
test.todo("shows published active courses and hides drafts and other-team records");
test.todo("searches, filters and paginates with loading, empty and error states");

test("shows courses returned by the supplied loader", async () => {
    // Explicit isolated-test data, not a live response or an approved API DTO.
    const loadCourses = jest.fn().mockResolvedValue([
        {
            id: 101,
            title: "Java Basics",
            description: "Learn Java fundamentals.",
        },
    ]);

    render(<CourseCatalogPage loadCourses={loadCourses} />);

    expect(
        await screen.findByRole("heading", {
            level: 2,
            name: "Java Basics",
        }),
    ).toBeInTheDocument();
    expect(screen.getByText("Learn Java fundamentals.")).toBeInTheDocument();
    expect(screen.getAllByRole("article")).toHaveLength(1);
    expect(loadCourses).toHaveBeenCalledTimes(1);
});

test("shows loading without claiming the results are empty", () => {
    const loadCourses = jest.fn(() => new Promise(() => {}));

    render(<CourseCatalogPage loadCourses={loadCourses} />);

    expect(screen.getByRole("status")).toHaveTextContent("Loading courses...");
    expect(screen.queryByText("No courses available.")).not.toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
});

test("shows the list's empty state after a successful empty response", async () => {
    render(<CourseCatalogPage loadCourses={jest.fn().mockResolvedValue([])} />);

    expect(await screen.findByText("No courses available.")).toBeInTheDocument();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
});

test("shows a failure and retries without using fallback courses", async () => {
    let resolveRetry;
    const retryResult = new Promise((resolve) => {
        resolveRetry = resolve;
    });
    const loadCourses = jest.fn()
        .mockRejectedValueOnce(new Error("Network unavailable"))
        .mockReturnValueOnce(retryResult);

    render(<CourseCatalogPage loadCourses={loadCourses} />);

    expect(await screen.findByRole("alert")).toHaveTextContent(
        "Unable to load courses. Please try again.",
    );
    expect(screen.queryAllByRole("article")).toHaveLength(0);
    expect(screen.queryByText("No courses available.")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Retry" }));

    expect(screen.getByRole("status")).toHaveTextContent("Loading courses...");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();

    await act(async () => {
        resolveRetry([
            { id: 102, title: "React Basics", description: "Learn React components." },
        ]);
    });

    expect(
        await screen.findByRole("heading", { level: 2, name: "React Basics" }),
    ).toBeInTheDocument();
    expect(loadCourses).toHaveBeenCalledTimes(2);
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Retry" })).not.toBeInTheDocument();
});

test("treats an unexpected response shape as a failure rather than empty results", async () => {
    const loadCourses = jest.fn().mockResolvedValue({ unexpected: [] });

    render(<CourseCatalogPage loadCourses={loadCourses} />);

    expect(await screen.findByRole("alert")).toBeInTheDocument();
    expect(screen.queryByText("No courses available.")).not.toBeInTheDocument();
});

test("ignores an older response after the supplied loader changes", async () => {
    let resolveOldRequest;
    const oldLoader = jest.fn(() => new Promise((resolve) => {
        resolveOldRequest = resolve;
    }));
    const newLoader = jest.fn().mockResolvedValue([
        { id: 102, title: "React Basics", description: "Current results." },
    ]);
    const { rerender } = render(<CourseCatalogPage loadCourses={oldLoader} />);
    await waitFor(() => expect(oldLoader).toHaveBeenCalledTimes(1));

    rerender(<CourseCatalogPage loadCourses={newLoader} />);
    expect(await screen.findByText("Current results.")).toBeInTheDocument();

    await act(async () => {
        resolveOldRequest([
            { id: 101, title: "Java Basics", description: "Old results." },
        ]);
    });

    expect(screen.getByText("Current results.")).toBeInTheDocument();
    expect(screen.queryByText("Old results.")).not.toBeInTheDocument();
});

test("reports the unfinished API boundary instead of inventing courses", async () => {
    render(<CourseCatalogPage />);

    expect(await screen.findByRole("alert")).toHaveTextContent(
        "Unable to load courses. Please try again.",
    );
    expect(screen.queryAllByRole("article")).toHaveLength(0);
});
