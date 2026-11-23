export default function CourseCard({ course }) {
    const headingId = `course-title-${course.id}`;

    return (
        <article aria-labelledby={headingId}>
            <h2 id={headingId}>{course.title}</h2>
            <p>{course.description}</p>
        </article>
    );
}
