import CourseCard from "./CourseCard.jsx";

export default function CourseList({ courses }) {
    if (courses.length === 0) {
        return <p>No courses available.</p>;
    }

    return (
        <ul aria-label="Courses">
            {courses.map((course) => (
                <li key={course.id}>
                    <CourseCard course={course} />
                </li>
            ))}
        </ul>
    );
}
