# Module 5: Reviews & Learner Feedback frontend

Course reviews page, review form, course rating and admin moderation. Backend API and rules: `backend/docs/m5-reviews.md`.

## Routes

| Route | Who | Page |
| --- | --- | --- |
| `/courses/:courseId/reviews` | Any signed-in user | Rating summary, published reviews and, for learners, the review panel |
| `/admin/reviews` | `ADMIN` | Moderation queue. Linked in the nav as **Review moderation** |

Learners also reach reviews from:

| Page | Entry point |
| --- | --- |
| Course details (`/courses/:courseId`, M2) | Rating and a **See all reviews** link, shown only after the course loads |
| My learning (`/my-learning`, M4) | **Leave a review** button on completed courses |

## Learner review panel

| Learner's situation | Shown |
| --- | --- |
| Completed enrollment, no review yet | The review form |
| Completed enrollment, already reviewed | "Your review" with the stars, text, date and status (waiting, published or hidden) |
| Active enrollment | "Finish this course to leave a review." |
| No enrollment, or cancelled | "Enroll in this course to leave a review." |
| Enrollments or own review cannot be loaded (anything other than a `404` for the review) | An error message, never the form |

After a successful submit the form shows "Thanks! Your review will appear once an admin approves it." and the rating and list refresh. Form errors map the backend codes to plain messages (`400`, `403 REVIEW_NOT_ALLOWED`, `404`, `409` duplicate).

## Moderation page

Each waiting review shows its stars, text, course title (linked to the course reviews), learner name and date, with **Publish** and **Hide**. While a request is running every button is disabled and a ref lock blocks a second request. A successful action removes the review and shows a confirmation; a failure keeps it and shows an error. When the backend sends no title or name, the page falls back to "Course {id}" and "Learner {id}".

## Structure

| Layer | Files |
| --- | --- |
| Atoms | `RatingStars` |
| Molecules | `RatingInput`, `ModerationQueueItem` |
| Organisms | `CourseRatingSummary`, `ReviewList`, `ReviewForm`, `LearnerReviewPanel`, `CourseReviewsTeaser` |
| Pages | `CourseReviewsPage`, `CourseReviewsRoute`, `ReviewModerationPage` |
| Service | `services/reviewApi.js` |
| Styles | `reviews.css` imports M4's `m4-base.css` so the pages match the Fieldwork theme. M5-only rules use the `m5-` prefix |

Pages own data loading and pass data down. Loaders are injected as props with the real API as the default, so tests pass fakes.

## API calls

All calls go through the shared `apiClient` (JWT header, JSON, `ApiError` on failure).

| Function | Request |
| --- | --- |
| `getCourseReviews(courseId)` | `GET /courses/{courseId}/reviews` |
| `getCourseRating(courseId)` | `GET /courses/{courseId}/rating` |
| `createReview(enrollmentId, { rating, content })` | `POST /enrollments/{enrollmentId}/reviews` |
| `getMyReview(enrollmentId)` | `GET /enrollments/{enrollmentId}/review` |
| `getMyEnrollments()` | `GET /enrollments` (M4) |
| `getModerationQueue()` | `GET /reviews/moderation-queue` |
| `moderateReview(reviewId, status)` | `PATCH /reviews/{reviewId}/moderation` |

## Shared files touched

| File | Change |
| --- | --- |
| `src/routes/AppRoutes.jsx` | The two routes above |
| `src/config/navigation.js` | **Review moderation** for admins |
| `features/courses/pages/CourseDetailsRoute.jsx`, `CourseDetailsPage.jsx` | Reviews summary passed as `children`, rendered only on a successful load |
| `features/enrollments/components/organisms/EnrollmentCard.jsx`, `pages/MyLearningPage.jsx` | Optional `onLeaveReview` and the **Leave a review** button |

## Tests

Tests live in `tests/` and use Jest and React Testing Library. They cover each component's loading, empty and error states, form validation and error mapping, every learner panel state, publish and hide with the busy lock, role guards on both routes, and a page-level path from My learning to the review form.

Run from `frontend` (on Windows PowerShell use `npm.cmd`):

    npm test -- src/features/reviews

With coverage for this feature only:

    npm test -- --coverage src/features/reviews --collectCoverageFrom="src/features/reviews/**/*.{js,jsx}"

The HTML report is written to `coverage/lcov-report/index.html`.

## Try it

1. Start the backend with the `dev` profile so `data-dev.sql` seeds the demo users and M2's courses. Course 1, Java Fundamentals, must exist and be `PUBLISHED`.
2. Give a learner a completed enrollment in course 1 (learner2 is user id 8):

        INSERT INTO enrollment (learner_id, course_id, status) VALUES (8, 1, 'COMPLETED');

3. Log in as `learner2@lms.dev` / `Password123!`, open **My learning** and click **Leave a review**, then submit.
4. Refresh: the panel now shows "Your review" with status waiting.
5. Log in as `admin1@lms.dev`, open **Review moderation** and publish it.
6. Back on `/courses/1/reviews` the review is listed and the rating updates.

## Troubleshooting

| Symptom | Cause and fix |
| --- | --- |
| "Unable to load the course rating" and "Unable to load reviews", but "Your review" still shows | Course 1 is missing from `courses` or is not published, so M2 returns `404`. Check `SELECT id, status FROM courses WHERE id = 1;` and rerun the M2 course inserts from `data-dev.sql` if the table is empty |
| The panel says "Finish this course to leave a review." | The enrollment is not `COMPLETED`. Update its status |
| "Your review" shows instead of the form | That learner already reviewed the course. Use another learner with a completed enrollment |
| Vite logs `ECONNREFUSED` | The backend is not running on port 8080 |
