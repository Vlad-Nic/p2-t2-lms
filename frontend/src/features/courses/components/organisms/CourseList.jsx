import CourseCard from "./CourseCard.jsx";

// courseHref (optional) builds each card's details link, for example
// (course) => `/courses/${course.id}`. Without it, cards have no link.
export default function CourseList({ courses, courseHref }) {
    if (courses.length === 0) {
        return <p>No courses available.</p>;
    }

    return (
        <ul aria-label="Courses">
            {courses.map((course) => (
                <li key={course.id}>
                    <CourseCard course={course} href={courseHref?.(course)} />
                </li>
            ))}
        </ul>
    );
}
