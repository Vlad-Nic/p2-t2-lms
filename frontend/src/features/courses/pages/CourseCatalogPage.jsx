import { useEffect, useState } from "react";
import CourseFilters from "../components/molecules/CourseFilters.jsx";
import CourseSearchBar from "../components/molecules/CourseSearchBar.jsx";
import CourseList from "../components/organisms/CourseList.jsx";
import { searchCourses } from "../services/courseApi.js";

// The loader must resolve to an array. Adapt the shared API's agreed response
// at its boundary; never replace failed requests with demo courses.
export default function CourseCatalogPage({
                                              loadCourses = searchCourses,
                                              categories = [],
                                          }) {
    const [query, setQuery] = useState("");
    const [categoryId, setCategoryId] = useState("");
    const [result, setResult] = useState({ status: "loading", courses: [] });
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        let active = true;
        setResult({ status: "loading", courses: [] });

        async function load() {
            try {
                const courses = await loadCourses({ query, categoryId });
                if (!Array.isArray(courses)) {
                    throw new Error("The course loader must return an array.");
                }
                if (active) {
                    setResult({ status: "success", courses });
                }
            } catch {
                if (active) {
                    setResult({ status: "error", courses: [] });
                }
            }
        }

        load();
        return () => {
            active = false;
        };
    }, [loadCourses, attempt, query, categoryId]);

    return (
        <section aria-labelledby="course-catalogue-heading">
            <h1 id="course-catalogue-heading">Course catalogue</h1>

            <CourseSearchBar value={query} onChange={setQuery} />
            <CourseFilters
                categories={categories}
                value={categoryId}
                onChange={setCategoryId}
            />

            {result.status === "loading" && (
                <p role="status">Loading courses...</p>
            )}

            {result.status === "error" && (
                <div>
                    <p role="alert">Unable to load courses. Please try again.</p>
                    <button type="button" onClick={() => setAttempt((value) => value + 1)}>
                        Retry
                    </button>
                </div>
            )}

            {result.status === "success" && (
                <CourseList courses={result.courses} />
            )}
        </section>
    );
}
