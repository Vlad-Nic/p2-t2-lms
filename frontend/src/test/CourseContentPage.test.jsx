import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import CourseContentPage from "../pages/CourseContentPage";
import * as contentService from "../services/contentService";

jest.mock("../services/contentService");

describe("CourseContentPage", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("shows loading state initially", () => {
    contentService.getCourseContent.mockReturnValue(new Promise(() => {}));
    contentService.getCourseProgress.mockReturnValue(new Promise(() => {}));

    render(<CourseContentPage />);

    expect(screen.getByText(/loading course content/i)).toBeInTheDocument();
  });

  test("renders modules and lessons after successful fetch", async () => {
    contentService.getCourseContent.mockResolvedValue([
      {
        id: 1,
        courseId: 1,
        title: "Module 1",
        description: "Intro module",
        position: 1,
        lessons: [
          {
            id: 10,
            moduleId: 1,
            title: "Lesson 1",
            description: "Intro lesson",
            position: 1,
            required: true,
            resources: [],
          },
        ],
      },
    ]);

    contentService.getCourseProgress.mockResolvedValue({
      learnerId: 100,
      courseId: 1,
      completionPercent: 0,
      completed: false,
      lessonProgress: [],
    });

    render(<CourseContentPage />);

	expect(await screen.findByText(/module 1/i)).toBeInTheDocument();
	expect(screen.getByText(/lesson 1/i)).toBeInTheDocument();
	expect(screen.getByText(/completion:/i)).toBeInTheDocument();
  });

  test("shows error message when fetch fails", async () => {
    contentService.getCourseContent.mockRejectedValue(
      new Error("Failed to fetch course content.")
    );
    contentService.getCourseProgress.mockResolvedValue({
      learnerId: 100,
      courseId: 1,
      completionPercent: 0,
      completed: false,
      lessonProgress: [],
    });

    render(<CourseContentPage />);

    await waitFor(() => {
      expect(
        screen.getByText(/failed to fetch course content/i)
      ).toBeInTheDocument();
    });
  });
});