# Assessments — Module 4 Frontend

## Overview

This feature is part of **Module 4: Enrolment & Assessment** in the Enterprise Learning Management System (LMS). It supports assessment-taking and results for eligible learners, and assessment creation workflows for authorized trainers where included in the agreed MVP.

**Status:** Planned / frontend setup. The functionality below describes intended behavior, not completed implementation.

## Responsibilities

- Present assessment questions and collect learner answers.
- Allow an eligible learner to submit an assessment attempt.
- Display submission feedback and scoring/results returned by the backend.
- Support trainer assessment creation UI, subject to agreed API contracts and sprint scope.
- Handle loading, empty, validation, authorization, and error states.

Module 4's overall scope includes a question bank, assessments, attempts, scoring, and results. The backend owns scoring and attempt persistence; the frontend should not be treated as the authoritative scoring system.

## Folder Structure

```text
assessments/
├── components/   # Question, answer, submission, and result UI
├── pages/        # Assessment-taking and result screens
├── services/     # Calls to assessment endpoints
├── hooks/        # Optional hooks for assessment state
├── tests/        # Feature/component tests
└── README.md
```

Create implementation files as needed. Follow the team's shared component/Atomic Design conventions instead of duplicating common UI elements.

## Planned Learner Flow

1. Eligible learner opens an assessment associated with a course.
2. UI loads the assessment information/questions through an agreed API.
3. Learner selects or enters answers.
4. UI validates required input and submits the attempt.
5. Backend checks eligibility, records the attempt, evaluates it, and retains the result.
6. UI displays the returned score/result or an actionable error message.

The exact question formats, grading rules, retry limits, and passing thresholds are **not fixed by the HLD/LLD excerpt** and should be agreed with the team before implementation.

## API Contract (HLD/LLD Baseline)

| Method | Endpoint | Purpose | Access |
| --- | --- | --- | --- |
| `POST` | `/api/v1/assessments/{id}/attempts` | Submit an assessment attempt | Eligible `LEARNER` |

The HLD/LLD identifies `createAssessment`, `submitAttempt`, `evaluate`, and `getProgress` as Module 4 service operations, but does not specify every corresponding REST endpoint or DTO. Confirm assessment-fetching, creation, and results contracts with the backend owner/integration lead. Use the shared API client and `VITE_API_BASE_URL`.

## UI and Validation Notes

- Show question navigation and answer selection in an accessible way.
- Display a clear submission/pending state to reduce accidental repeat submissions.
- Do not expose answer keys or rely on client-side scoring as the source of truth.
- Handle relevant `400`, `401`, `403`, `404`, `409`, and `500` responses using the team's standard error handling.
- UI route guards do not replace backend JWT, role, eligibility, or ownership checks.

## Testing Plan

- Assessment questions and answer inputs render correctly.
- Answer state updates and required-field feedback works.
- Submit action sends the expected payload once.
- Successful result displays the backend-provided score/result.
- Unauthorized, ineligible, invalid, and failed submissions show useful feedback.
- Integration/E2E coverage is added when APIs are available.

## Dependencies and Coordination

- **M1:** JWT authentication and `LEARNER`/`TRAINER` role checks.
- **M2:** course and trainer ownership context.
- **M3:** learner content/progress integration, without duplicating Module 3 lesson-progress ownership.
- **M6:** assessment-related alerts and reporting integration.

## Development

Run the existing React app from `frontend/` using scripts in the root frontend `package.json`. Do **not** initialize a new React project or install a separate dependency tree inside this feature folder.
