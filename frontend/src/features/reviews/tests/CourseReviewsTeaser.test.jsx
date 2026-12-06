import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import CourseReviewsTeaser from "../components/organisms/CourseReviewsTeaser.jsx";
import CourseDetailsRoute from "../../courses/pages/CourseDetailsRoute.jsx";

const course = { id: 4, title: "React Basics", description: "Components and hooks.", objectives: [], prerequisites: [] };

test("shows the course rating and links to the full reviews page", async () => {
    const loadRating = jest.fn().mockResolvedValue({ courseId: 4, averageRating: 4.5, reviewCount: 2 });
    render(
        <MemoryRouter>
            <CourseReviewsTeaser courseId={4} loadRating={loadRating} />
        </MemoryRouter>,
    );

    expect(screen.getByRole("heading", { level: 2, name: "Reviews" })).toBeInTheDocument();
    expect(await screen.findByText(/4\.5/)).toBeInTheDocument();
    expect(loadRating).toHaveBeenCalledWith(4);
    expect(screen.getByRole("link", { name: "See all reviews" })).toHaveAttribute("href", "/courses/4/reviews");
});

test("the course details route shows the reviews summary under the course", async () => {
    const loadCourse = jest.fn().mockResolvedValue(course);
    const loadRating = jest.fn().mockResolvedValue({ courseId: 4, averageRating: 0, reviewCount: 0 });
    render(
        <MemoryRouter initialEntries={["/courses/4"]}>
            <Routes>
                <Route path="/courses/:courseId" element={<CourseDetailsRoute loadCourse={loadCourse} loadRating={loadRating} />} />
            </Routes>
        </MemoryRouter>,
    );

    expect(await screen.findByRole("heading", { level: 1, name: "React Basics" })).toBeInTheDocument();
    expect(await screen.findByText("No reviews yet")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "See all reviews" })).toHaveAttribute("href", "/courses/4/reviews");
});
