import { act, fireEvent, render, screen } from "@testing-library/react";
import CourseCatalogPage from "../pages/CourseCatalogPage.jsx";

// Starting acceptance cases, not passing tests. Implement with the shared Jest setup.
// TODO cases record remaining behavior; they execute no assertions or security checks.
test.todo("shows published active courses and hides drafts and other-team records");
test.todo("searches, filters and paginates with loading, empty and error states");

// Test data is injected explicitly; the default API must never fall back to it.
const course = { id: 101, title: "Java Basics", description: "Learn Java." };

test("shows loading without displaying an empty-result message", () => {
    render(<CourseCatalogPage loadCourses={() => new Promise(() => {})} />);
    expect(screen.getByRole("status")).toHaveTextContent("Loading courses...");
    expect(screen.queryByText("No courses available.")).not.toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
});

test("reports the unfinished default API instead of displaying invented courses", async () => {
    render(<CourseCatalogPage />);
    expect(await screen.findByRole("alert")).toHaveTextContent(
        "Unable to load courses. Please try again.",
    );
    expect(screen.queryAllByRole("article")).toHaveLength(0);
    expect(screen.queryByText("No courses available.")).not.toBeInTheDocument();
});

test.each([null, {}, [null], [{ id: 101, title: "Invalid", description: {} }]])(
    "reports invalid catalogue data instead of rendering it: %p",
    async (result) => {
        render(<CourseCatalogPage loadCourses={jest.fn().mockResolvedValue(result)} />);
        expect(await screen.findByRole("alert")).toBeInTheDocument();
        expect(screen.queryAllByRole("article")).toHaveLength(0);
    },
);

test("rejects duplicate course IDs instead of rendering ambiguous list keys", async () => {
    render(
        <CourseCatalogPage
            loadCourses={jest.fn().mockResolvedValue([course, { ...course }])}
        />,
    );
    expect(await screen.findByRole("alert")).toBeInTheDocument();
    expect(screen.queryAllByRole("article")).toHaveLength(0);
});

test("handles a loader that throws before returning a promise", async () => {
    render(
        <CourseCatalogPage
            loadCourses={() => { throw new Error("Loader failed"); }}
        />,
    );
    expect(await screen.findByRole("alert")).toBeInTheDocument();
});

test("ignores an older request failure after a newer search succeeds", async () => {
    // A late failure must not erase results from the currently selected query.
    let rejectOldRequest;
    const oldRequest = new Promise((resolve, reject) => { rejectOldRequest = reject; });
    const loadCourses = jest.fn()
        .mockReturnValueOnce(oldRequest)
        .mockResolvedValueOnce([course]);
    render(<CourseCatalogPage loadCourses={loadCourses} />);
    fireEvent.change(screen.getByRole("searchbox", { name: "Search courses" }), {
        target: { value: "Java" },
    });
    expect(
        await screen.findByRole("heading", { name: "Java Basics" }),
    ).toBeInTheDocument();
    await act(async () => { rejectOldRequest(new Error("Obsolete failure")); });
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Java Basics" })).toBeInTheDocument();
});
