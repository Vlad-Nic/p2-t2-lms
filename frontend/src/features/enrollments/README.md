# Enrolments — Module 4 Frontend

## Overview

This feature is part of **Module 4: Enrolment & Assessment** in the Enterprise Learning Management System (LMS). It provides the learner-facing interface for enrolling in courses and viewing enrolment information.

**Status:** Planned / frontend setup. The functionality below describes the intended MVP, not completed implementation.

## Responsibilities

- Let an authenticated learner request enrolment in a published course.
- Display enrolment status and useful feedback after a request.
- Prevent confusing repeat submissions in the UI; the backend remains responsible for enforcing the no-duplicate-enrolment rule.
- Handle loading, success, validation, authorization, and error states.
- Provide a path from successful enrolment to course content, subject to Module 3 access rules.

## Folder Structure

```text
enrolments/
├── components/   # Enrolment-specific reusable UI
├── pages/        # Enrolment screens/views
├── services/     # Calls to enrolment endpoints
├── hooks/        # Optional React hooks for enrolment state
├── tests/        # Feature/component tests
└── README.md
```

Create files as needed; the folder names alone do not imply implementation is complete. Shared UI components should follow the team's agreed component/Atomic Design conventions.

## Planned Learner Flow

1. Learner signs in through Module 1.
2. Learner browses a published course through Module 2.
3. Learner selects **Enrol**.
4. UI sends the enrolment request and shows a pending state.
5. Backend checks eligibility, publication status, and duplicate enrolments, then persists a successful enrolment.
6. UI displays success or an appropriate error and can direct the learner to Module 3 course content.

The backend coordinates a success notification with Module 6 **after the enrolment transaction commits**; failed enrolments must not produce success notifications.

## API Contract (HLD/LLD Baseline)

| Method | Endpoint | Purpose | Access |
| --- | --- | --- | --- |
| `POST` | `/api/v1/courses/{id}/enrolments` | Enrol in a course | `LEARNER` |

The final request/response DTO shapes and any additional read endpoints must be agreed with the backend owner/integration lead before being treated as established contracts. Use the team's shared API client and `VITE_API_BASE_URL` configuration.

## UI and Validation Notes

- Do not treat a hidden button or route guard as backend authorization.
- Show meaningful messages for invalid input (`400`), unauthenticated (`401`), forbidden (`403`), missing course (`404`), duplicate/conflict (`409`), and unexpected errors (`500`), as applicable.
- Do not store credentials or JWT signing secrets in frontend code.
- Scope enrolment display to the authenticated learner; the backend enforces ownership and team isolation.

## Testing Plan

- Enrol button and confirmation states render correctly.
- Pending state prevents accidental repeated clicks.
- Successful enrolment shows confirmation.
- Duplicate enrolment and permission errors are displayed clearly.
- Mocked API calls use the agreed endpoint and handle failures.
- Integrated learner flow is covered when the backend becomes available.

## Dependencies and Coordination

- **M1:** authentication and learner role.
- **M2:** course identity, published status, and catalogue navigation.
- **M3:** access to enrolled course content.
- **M6:** notification triggered after successful backend commit.

Avoid direct cross-module data ownership assumptions; confirm shared types and API contracts with the team.

## Development

Run the existing frontend app from the repository's `frontend/` directory, using the scripts defined in its `package.json` (for example, `npm install` and `npm run dev` if those scripts exist). Do **not** create a second React application inside this folder.
