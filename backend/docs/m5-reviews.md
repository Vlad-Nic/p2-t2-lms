# M5 reviews and learner feedback

Learners rate a course they completed from 1 to 5 stars and can add a written review. New reviews wait for an admin to publish or hide them. Only published reviews appear on the course page and count toward the course rating.

## API

All paths start with `/api/v1`. Unauthenticated requests receive `401`. The endpoints appear in the shared SpringDoc OpenAPI definition under the **Reviews** tag.

| Endpoint | Access | Behaviour |
| --- | --- | --- |
| `POST /enrollments/{enrollmentId}/reviews` | Learner who owns the enrollment | Body `{ "rating": 1-5, "content": "optional, max 2000 chars" }`. Returns `201` with the new review in `WAITING` status. |
| `GET /enrollments/{enrollmentId}/review` | Learner who owns the enrollment | Returns the learner's own review in any status. `404` when the learner has not reviewed yet. |
| `GET /courses/{courseId}/reviews` | Signed-in user who can see the course | Published, active reviews, newest first. |
| `GET /courses/{courseId}/rating` | Signed-in user who can see the course | `courseId`, `averageRating` (`0.0` when there are no reviews) and `reviewCount`, counting published reviews only. |
| `GET /reviews/moderation-queue` | `ADMIN` | Reviews in `WAITING` status, oldest first, with `courseTitle` and `learnerName`. Both are an empty string when the course or user cannot be found. |
| `PATCH /reviews/{reviewId}/moderation` | `ADMIN` | Body `{ "status": "PUBLISHED" }` or `{ "status": "HIDDEN" }`. Records the admin as the moderator. |

## Rules

| Rule | Result when broken |
| --- | --- |
| The enrollment must exist | `404` |
| Only the learner who owns the enrollment can review it or read its review | `403 REVIEW_NOT_ALLOWED` |
| The enrollment must be `COMPLETED` | `403 REVIEW_NOT_ALLOWED` |
| One review per enrollment | `409 REVIEW_DUPLICATE` |
| Rating between 1 and 5, content at most 2000 characters | `400` with `fieldErrors` |
| Only an admin can see the queue or moderate | `403` (`@PreAuthorize`, then `ADMIN_ONLY` in the service) |
| Moderation status must be `PUBLISHED` or `HIDDEN`, never back to `WAITING` | `400 INVALID_MODERATION_STATUS` |
| Course reviews and rating follow M2 course visibility: published courses for everyone, draft and archived courses only for an admin or the course's trainer | `404` |

Errors use the shared `ApiError` body (`timestamp`, `status`, `code`, `message`, `path`, `fieldErrors`, `traceId`).

## Data

`V6__review_tables.sql` creates `reviews`:

| Column | Notes |
| --- | --- |
| `enrollment_id` | Unique (`uk_reviews_enrollment`), foreign key to `enrollment` added in `V9__reviews_enrollment_fk.sql` |
| `course_id`, `learner_id` | Copied from the enrollment when the review is created. `learner_id` references `users` |
| `rating` | `ck_reviews_rating`: 1 to 5 |
| `content` | Optional, up to 2000 characters |
| `moderation_status` | `WAITING`, `PUBLISHED` or `HIDDEN` (`ck_reviews_moderation_status`), default `WAITING` |
| `moderated_by` | Id of the admin who last moderated the review |
| `is_active` | Soft delete flag. Inactive reviews never appear in lists or counts |
| Audit columns | `created_at`, `created_by`, `modified_at`, `modified_by` |

`idx_reviews_course_status` supports the course page and rating queries.

## Module boundaries

M5 does not read other modules' tables. It goes through their services behind small interfaces in `review/integration`, so the service can be unit tested with mocks.

| Interface | Implementation | Uses |
| --- | --- | --- |
| `EnrollmentLookup` | `EnrollmentServiceLookup` | M4 `EnrollmentService.getEnrollment` for ownership and completion |
| `CourseVisibility` | `CourseQueryVisibility` | M2 `CourseQueryService.getCourseDetails` for visibility and course titles |
| (direct) | `IdentityService` | M1 `findUserById` for learner names in the moderation queue |

The current user comes from M1's `CurrentUser`. Course titles and learner names are looked up once per unique id per queue request.

## Code layout

`backend/src/main/java/com/revature/p2/team/lms/review/`

| Package | Contents |
| --- | --- |
| `controller` | `ReviewController` |
| `service` | `ReviewService`: eligibility, moderation, course reviews, rating, queue |
| `repository` | `ReviewRepository`: derived queries plus the average rating JPQL query |
| `model` | `Review` entity. The constructor rejects ratings outside 1 to 5 |
| `enums` | `ReviewModerationStatus` |
| `dto` | `CreateReviewRequest`, `ModerateReviewRequest`, `ReviewResponse`, `RatingSummaryResponse`, `ModerationQueueItemResponse` |
| `integration` | The interfaces and implementations above |

## Verification

Run the backend suite with coverage from `backend`.

    .\mvnw.cmd clean verify

| Test | Covers |
| --- | --- |
| `ReviewControllerTest` | Full stack with JWT: create (`201`, `400`, `401`, `403`, `404`, `409`), own review, moderation queue with names, publish and hide, published review appearing on the course page and in the rating, hidden course returning `404` |
| `ReviewServiceTest` | Every rule above with mocked dependencies, including name lookups happening once per id |
| `ReviewRepositoryTest` | Queries, ordering, counts and the database constraints against H2 |
| `EnrollmentServiceLookupTest`, `CourseQueryVisibilityTest` | The M4 and M2 adapters |

## Running it locally

Set the environment variables in the same PowerShell terminal, then start the backend from `backend` with the dev profile:

    $env:DB_URL="jdbc:mysql://localhost:3306/lms"
    $env:DB_USERNAME="root"
    $env:DB_PASSWORD="<your MySQL password>"
    $env:JWT_SECRET="<any string of 32+ characters>"
    $env:SERVER_SERVLET_SESSION_PERSISTENT="false"
    .\mvnw.cmd spring-boot:run "-Dspring-boot.run.profiles=dev"

`SERVER_SERVLET_SESSION_PERSISTENT=false` avoids the DevTools "temp directory not owned by" startup error. The dev profile loads `data-dev.sql`: demo users (`learner1@lms.dev` to `learner8@lms.dev`, `admin1@lms.dev`, `trainer1@lms.dev`, all `Password123!`) and M2's demo courses.

To try the flow, give a learner a completed enrollment in a published course, then follow the steps in `frontend/src/features/reviews/README.md`:

    INSERT INTO enrollment (learner_id, course_id, status) VALUES (8, 1, 'COMPLETED');

If `/courses/1/reviews` and `/courses/1/rating` return `404` while `/enrollments/{id}/review` works, course 1 is missing from `courses` or is not `PUBLISHED`. That is the M2 visibility rule doing its job; seed the course rather than changing M5.
