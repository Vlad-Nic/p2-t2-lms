import { Link, useParams } from "react-router-dom";
import { useAuth } from "../../identity/auth/AuthContext.jsx";
import { hasAnyRole, ROLES } from "../../identity/auth/roles.js";
import CourseReviewsPage from "./CourseReviewsPage.jsx";

export default function CourseReviewsRoute() {
    const { courseId } = useParams();
    const { user } = useAuth();

    return (
        <>
            <p>
                <Link to={`/courses/${courseId}`}>Back to course</Link>
            </p>
            <CourseReviewsPage courseId={courseId} isLearner={hasAnyRole(user, [ROLES.LEARNER])} />
        </>
    );
}
