// Route wrapper for /courses/:courseId (Step 18): reads the id from the URL
// and hands it to CourseDetailsPage, which loads and shows the course.
import { Link, useParams } from "react-router-dom";
import CourseDetailsPage from "./CourseDetailsPage.jsx";
import CourseReviewsTeaser from "../../reviews/components/organisms/CourseReviewsTeaser.jsx";

export default function CourseDetailsRoute({ loadCourse, loadRating }) {
    const { courseId } = useParams();
    const loaderProps = loadCourse ? { loadCourse } : {};
    const ratingProps = loadRating ? { loadRating } : {};
    return (
        <>
            <p>
                <Link to="/courses">Back to the catalogue</Link>
            </p>
            {/* key resets the page state when moving from one course to another */}
            <CourseDetailsPage key={courseId} courseId={courseId} {...loaderProps} />
            {/* M5: rating summary and link to the course reviews page */}
            <CourseReviewsTeaser key={`reviews-${courseId}`} courseId={courseId} {...ratingProps} />
        </>
    );
}
