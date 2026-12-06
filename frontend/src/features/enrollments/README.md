# Enrolment & Assessment — Module 4 Frontend

## Overview

Module 4 of the Enterprise Learning Management System (LMS) provides learner enrolment, assessment-taking, attempts and results, and trainer assessment and question management. All M4 frontend files live in `src/features/enrollments/`; the former `features/assessments/` folder has been consolidated here.

**Status:** Trainer and learner preview workflows have passed local automated tests, build and browser checks through Batch 2. Live integration and final regression remain pending. The pre-integration changes require local verification.

## Responsibilities

- Let an authenticated learner request enrolment in a published course, display enrolment status, and provide a path to course content subject to M3 access rules.
- Prevent confusing repeated requests; backend eligibility, duplicate-enrolment, resource ownership and authorization checks remain authoritative.
- Present assessment questions, collect answers, submit attempts, and display backend-provided scores/results.
- Support trainer draft creation, editing, deletion, question and option management, publication and closure.
- Handle loading, empty, validation, authorization, pending, success and error states.
- Never expose answer keys to learners or treat frontend scoring as authoritative; backend owns evaluation and attempt persistence.

## Folder structure

```text
enrollments/
├── components/
│   ├── atoms/       # Reusable UI primitives
│   ├── molecules/   # Selectors, cards, feedback and page headers
│   └── organisms/   # Enrolment, assessment forms, questions, attempts and results
├── mocks/           # Preview data and simulated services
├── pages/           # My Learning, learner and trainer assessment screens
├── services/        # Shared API client adapters and mock/real selectors
├── styles/          # M4 theme and feature styles
├── tests/           # Unit and UI integration tests
└── README.md
```

Follow the team's Atomic Design conventions; reuse shared components instead of duplicating them. Optional hooks can be introduced when justified.

## Learner flows

1. Authenticate through M1, browse a published course through M2 (pending catalogue integration), select Enrol and confirm before submitting the request.
2. UI shows a pending state; backend checks eligibility, course publication and duplicate enrolments before persisting a successful enrolment.
3. UI displays confirmation or an actionable error; enrolled learners may access M3 content subject to access rules.
4. Eligible learner opens a course assessment, loads questions, selects answers and submits an attempt.
5. Backend checks eligibility, records and evaluates the attempt, and returns the result. UI displays the score or actionable error.

The backend coordinates M6 enrolment success notifications after transaction commit; failed enrolments must not produce success notifications. Exact grading rules, retry limits, and question formats are governed by the agreed implementation/contracts rather than inferred from the HLD/LLD alone.

## Trainer flow

Select a course, view assessments, create or edit a draft, manage questions and answer options, then publish when configuration is valid. Published assessments can be closed; closed assessments are read-only. Deletion requires confirmation. The backend enforces lifecycle and ownership rules. When a question is created but some options fail to save, repair it using the option controls rather than recreating the question.

## API contracts

The HLD/LLD baseline identifies `createAssessment`, `submitAttempt`, `evaluate`, and `getProgress`, including the enrolment and assessment attempt POST endpoints. The implemented adapters in `services/enrollmentApi.js` and `services/assessmentApi.js` define the current frontend request paths, using the shared API client and `VITE_API_BASE_URL`. Verify DTO shapes, authorization and errors with the integration lead against the live backend.

| Method | Path (relative to `/api/v1`) | Access / purpose |
| --- | --- | --- |
| POST | `/courses/{id}/enrollments` | Learner enrolment (current adapter spelling; HLD/LLD uses `enrolments`) |
| GET | `/enrollments` | Current learner enrolments |
| DELETE | `/enrollments/{id}` | Cancel enrolment |
| GET, POST | `/courses/{id}/assessments` | Trainer list/create |
| GET, PUT, DELETE | `/assessments/{id}` | Trainer details/update/delete |
| POST | `/assessments/{id}/publish`, `/assessments/{id}/close` | Trainer lifecycle |
| GET, POST | `/assessments/{id}/questions` | Trainer question list/create |
| PUT, DELETE | `/questions/{id}` | Trainer question edit/delete |
| GET, POST | `/questions/{id}/options` | Trainer option list/create |
| PUT, DELETE | `/options/{id}` | Trainer option edit/delete |
| GET | `/courses/{id}/learner-assessments`, `/learner-assessments/{id}` | Eligible learner assessment access |
| POST | `/assessments/{id}/attempts` | Eligible learner submission |
| GET | `/assessments/{id}/attempts`, `/attempts`, `/attempts/{id}` | Learner attempt history/detail |
| GET | `/assessments/{id}/results`, `/assessments/{id}/results/learners/{learnerId}`, `/results/{attemptId}` | Authorized trainer/admin results |

## UI and validation notes

- Provide accessible labels, question navigation and answer selection, pending feedback, and validation.
- Handle relevant 400, 401, 403, 404, 409 and 500 errors using the shared error handling.
- Route guards and disabled controls are not substitutes for backend JWT, role, eligibility or ownership checks.
- Do not store credentials or JWT signing secrets in frontend source. Scope enrolment display to the current learner; backend enforces ownership and the team's agreed isolation policy.
- Assessment creation and editing require whole-number passing percentages from 0 to 100, matching the Java request DTO. The mock applies the same validation; fractional inputs are rejected rather than rounded.

## Testing

Use the existing test suites for enrolment, service contracts, mock behavior, form validation, trainer CRUD, pending/error states and assessment flows. Verify answer state, submission payloads, backend-returned scoring, unauthorized/ineligible access and recovery from failures. Add integrated learner and trainer end-to-end checks against the live backend. Do not treat JavaScript coverage as visual regression evidence.

## Dependencies and coordination

- **M1:** authentication, JWT, learner/trainer/admin roles and shared error handling.
- **M2:** course identity, published status, trainer ownership and catalogue navigation.
- **M3:** enrolled course access and learner content/progress, without duplicating lesson-progress ownership.
- **M5:** completed enrolment eligibility and the agreed review entry point; review UI and persistence remain M5 responsibilities.
- **M6:** enrolment/assessment notifications and reporting after successful backend operations.

Avoid direct cross-module data ownership assumptions. Confirm shared types and API contracts with the team.

## Development

Run the existing React application from `frontend/` using its root `package.json` scripts: `npm ci`, `npm run dev`, `npm run test:run`, `npm run test:coverage`, and `npm run build`. Do not initialize a separate React project or dependency tree inside this feature folder.


## Learner attempts and results (Batch 2)

- Learner assessment listing distinguishes retrieval failures from empty lists and supports retry.
- Attempt navigation uses the reusable ProgressBar and preserves answers after failed submissions.
- Course history uses `getMyAttempts()` and enrollment IDs from `getEnrollments()` to include closed assessments. Historical details use `getAttemptDetails()`. The current DTO does not contain historical question text or pass marks, so unavailable metadata is shown explicitly rather than invented. Cancelled enrollments excluded by the enrollment API cannot be mapped to a course by this screen.
- Trainers can open learner results for published or closed assessments with `getAssessmentResults()` and `getResultDetails()`. Learners are identified by ID until user metadata integration is available.
- Run `npm run test:run -- LearnerWorkflow.test.jsx TrainerResults.test.jsx` for the new tests. Live authorization and backend integration remain to be verified.


## Live integration (M4-only checkpoint)

- Trainer discovery uses the existing `GET /trainer/assessment-courses` endpoint. No M2 service or backend changes are required for this checkpoint.
- Learner assessment history uses backend `courseId` when present and enrollment IDs otherwise. Result views prefer backend-provided metadata with legacy fallbacks. Course titles reuse the existing enrollment metadata service; unavailable metadata falls back to the course ID.
- My Learning exposes independent attempt history in live mode inside the existing protected page, including attempts after cancellation. No shared route or navigation changes are required.
- Live My Learning lists existing enrollments only. Its empty state links to the M2 catalogue at `/courses`. The M2 course details route passes learner identity to the reusable M4 `CourseEnrollmentAction`, which checks existing enrollments and uses the authenticated POST `/courses/{courseId}/enrollments` endpoint after confirmation. Only active, published courses viewed by a learner show the action; the backend remains authoritative. After enrollment, learners can open My Learning. Cancelled enrollments can be reactivated from course details. Course metadata supports nested `category.name` and legacy `categoryName`. Mock-only sample enrolment controls remain available for standalone preview because M2 catalogue loading is HTTP-only. No shared route changes are required.
- Administrator result APIs already exist, but administrator results navigation is deferred until the shared routing owner approves it. No unprotected substitute route is introduced.
- M3 completion, M5 review eligibility/entry points, and M6 live notification and reporting UI remain dependent on their owners. Mock-mode compatibility is preserved; live API behavior requires local verification.
