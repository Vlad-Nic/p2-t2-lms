import { useEffect, useState } from "react";
import Button from "../../../../components/atoms/Button.jsx";
import { searchCoursesPage } from "../../../courses/services/courseApi.js";
import EnrollmentCard from "./EnrollmentCard.jsx";
import FeedbackMessage from "../molecules/FeedbackMessage.jsx";
import LoadingState from "../molecules/LoadingState.jsx";
import EmptyState from "../molecules/EmptyState.jsx";
import { mapCourseMetadata } from "../../services/enrollmentCourseService.js";

const PAGE_SIZE = 20;

export default function LiveCourseExplorer({ enrollments, busyCourseIds, onEnroll }) {
    const [page, setPage] = useState(0);
    const [retry, setRetry] = useState(0);
    const [state, setState] = useState({ loading: true });

    useEffect(() => {
        let current = true;
        setState({ loading: true });
        async function load() {
            try {
                const result = await searchCoursesPage({ page, size: PAGE_SIZE });
                if (current) {
                    if (page > 0 && page >= result.totalPages) {
                        setPage(Math.max(0, result.totalPages - 1));
                        return;
                    }
                    setState({ result });
                }
            } catch {
                if (current) setState({ error: true });
            }
        }
        load();
        return () => { current = false; };
    }, [page, retry]);

    const enrolledIds = new Set(enrollments.map(item => String(item.courseId)));
    const available = (state.result?.items ?? [])
        .filter(course => course.status === "PUBLISHED" && course.isActive === true && !enrolledIds.has(String(course.id)))
        .map(course => mapCourseMetadata(course, Number(course.id)));
    const totalPages = state.result?.totalPages ?? 0;

    return (
        <section className="m4-learning-section" aria-label="Published course explorer">
            <h2>Explore courses</h2>
            {state.loading ? <LoadingState message="Loading published courses..." /> : state.error ? (
                <>
                    <FeedbackMessage type="error" message="Unable to load the course catalogue. Please try again." />
                    <Button onClick={() => setRetry(value => value + 1)}>Retry catalogue</Button>
                </>
            ) : (
                <>
                    {available.length ? (
                        <div className="m4-course-grid">
                            {available.map(course => (
                                <EnrollmentCard key={course.id} course={course}
                                    busy={busyCourseIds.has(course.id)}
                                    onEnroll={() => onEnroll(course)} />
                            ))}
                        </div>
                    ) : <EmptyState title="No available courses on this page." description="Browse another page if available." />}
                    {totalPages > 1 && (
                        <div className="m4-card-actions">
                            <Button disabled={page === 0} onClick={() => setPage(value => value - 1)}>Previous courses</Button>
                            <span>Page {page + 1} of {totalPages}</span>
                            <Button disabled={page + 1 >= totalPages} onClick={() => setPage(value => value + 1)}>Next courses</Button>
                        </div>
                    )}
                </>
            )}
        </section>
    );
}
