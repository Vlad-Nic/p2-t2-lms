import { Link } from "react-router-dom";

// One catalogue card. href is optional: when the page gives one, the title
// becomes a link to the course details. (Link needs a router, so cards
// rendered without href still work on their own, for example in tests.)
// Category and trainer come from the API and may be empty for some courses.
export default function CourseCard({ course, href }) {
    const headingId = `course-title-${course.id}`;
    const details = [course.category?.name, course.trainer?.displayName].filter(Boolean);

    return (
        <article aria-labelledby={headingId}>
            <h2 id={headingId}>{href ? <Link to={href}>{course.title}</Link> : course.title}</h2>
            <p>{course.description}</p>
            {details.length > 0 && <p>{details.join(" · ")}</p>}
        </article>
    );
}
