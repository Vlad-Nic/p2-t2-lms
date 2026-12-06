// Course catalogue: connect search, category filtering, requests and course cards.
import { useEffect, useState } from "react";
import CourseSearchBar from "../components/molecules/CourseSearchBar.jsx";
import CourseFilters from "../components/molecules/CourseFilters.jsx";
import CourseList from "../components/organisms/CourseList.jsx";
import { searchCourses } from "../services/courseApi.js";

// Validate the minimal list-item shape used in this frontend lesson.
// Backend permissions and the final pagination contract are separate work.
function isCourseSummary(course) {
    return (
        course !== null &&
        typeof course === "object" &&
        !Array.isArray(course) &&
        ((typeof course.id === "string" && course.id.trim().length > 0) ||
            (typeof course.id === "number" && Number.isFinite(course.id))) &&
        typeof course.title === "string" &&
        typeof course.description === "string"
    );
}

// Tests supply a loader explicitly; the default loader calls GET /api/v1/courses.
// courseHref (optional) turns each card title into a link to its details page.
export default function CourseCatalogPage({
                                              loadCourses = searchCourses,
                                              categories = [],
                                              courseHref,
                                          }) {
    // The page controls both inputs; the reusable children report changes through props.
    const [query, setQuery] = useState("");
    const [categoryId, setCategoryId] = useState("");
    const [retryCount, setRetryCount] = useState(0);

    // Keep request status and results together, clearing old results on each new request.
    const [request, setRequest] = useState({
        status: "loading",
        courses: [],
    });

    useEffect(() => {
        let isCurrentRequest = true;
        setRequest({ status: "loading", courses: [] });

        async function loadCatalogue() {
            try {
                const courses = await loadCourses({ query, categoryId });

                // Invalid data or duplicate IDs must produce an error, not broken course cards.
                if (
                    !Array.isArray(courses) ||
                    !courses.every(isCourseSummary) ||
                    new Set(courses.map((course) => String(course.id))).size !== courses.length
                ) {
                    throw new Error("Invalid catalogue response.");
                }

                if (isCurrentRequest) {
                    setRequest({ status: "success", courses });
                }
            } catch {
                // Never disguise a failed request by displaying fixture data.
                if (isCurrentRequest) {
                    setRequest({ status: "error", courses: [] });
                }
            }
        }

        loadCatalogue();

        // A late result or failure cannot replace results from a newer search.
        return () => {
            isCurrentRequest = false;
        };
    }, [query, categoryId, retryCount, loadCourses]);

    // Keep the controls visible while loading and after errors.
    return (
        <section aria-label="Course catalogue">
            <h1>Course catalogue</h1>

            <CourseSearchBar value={query} onChange={setQuery} />
            <CourseFilters
                categories={categories}
                value={categoryId}
                onChange={setCategoryId}
            />

            {request.status === "loading" && (
                <p role="status">Loading courses...</p>
            )}

            {request.status === "error" && (
                <div>
                    <p role="alert">Unable to load courses. Please try again.</p>
                    <button
                        type="button"
                        onClick={() => setRetryCount((count) => count + 1)}
                    >
                        Retry
                    </button>
                </div>
            )}

            {request.status === "success" && (
                <CourseList courses={request.courses} courseHref={courseHref} />
            )}
        </section>
    );
}
