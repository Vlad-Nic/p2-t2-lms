# Step 26: The "Fieldwork / Learn" design for the whole app

In the team repo this file lives in `backend/docs/m2/`.

Goal: every page (login, nav bar, dashboards, trainer workspace, manage users,
403/404, notifications) uses the team design reference: the five-colour palette,
serif headings, paper background, teal actions and a clay focus ring.
The course pages already had it (Step 25).

## How it works
- **New:** `frontend/src/styles/theme.css` holds the palette as CSS variables (`--lms-evergreen`, `--lms-teal`, …),
  base styles for body, headings, links, buttons, inputs, tables and alerts, and
  the classes for the app shell (`lms-header`, `lms-nav`, `lms-main`, `auth-layout`, `lms-message-page`).
- It is imported **once** in `main.jsx`. It only uses plain element selectors, so any
  module's own class styles still take priority.
- Buttons: outlined teal by default, solid teal for the main (submit) action.
- Nav bar: the current page gets a citron underline, and the name and role show as a pill.
  `/admin` no longer also lights up on `/admin/users`.

## Changed files, by owner
| Owner | File | Change |
|---|---|---|
| Shared | `src/styles/theme.css` | NEW |
| Shared | `src/main.jsx` | +1 import line |
| Shared / M1 | `components/organisms/NavBar.jsx`, `components/templates/AppLayout.jsx` | inline styles → classes; `end` on parent nav links |
| M1 | `features/identity/components/templates/AuthLayout.jsx` | inline style → class |
| M1 | `features/identity/pages/ManageUsersPage.jsx` | 3 colour values |
| Shared | `pages/ForbiddenPage.jsx`, `pages/NotFoundPage.jsx` | inline style → class |
| M3 | `pages/TrainerContentManagerPage.jsx`, `pages/CourseContentPage.jsx` | colour values only (blue/cyan → palette) |
| M6 | `features/notifications/NotificationPanel.css`, `features/reporting/pages/AdminDashboardPage.css` | colour values only |
| M2 | `features/courses/pages/ManageCoursesPage.jsx` | Actions cell: flex moved to an inner div (the row lines were broken) |

No text, labels, roles or behaviour changed. Only the look changed.

## Verified in the workspace (2026-12-06)
- Jest: 42 suites, 280 passed. `vite build`: success.
- Playwright E2E: 4 passed.
- Screenshots checked: login, learner dashboard, admin dashboard, manage users,
  trainer workspace, manage courses, catalogue, 403.

## Note for the team
This touches other people's files, so it gets its **own PR**, separate from the M2 work,
and the owners (M1, M3, M6) should approve it.
