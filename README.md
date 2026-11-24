# Enterprise Monolithic LMS

## Project Scope
**Product:** Learning and Training Management System (LMS) for a corporate training organization. Primary roles are Administrator, Trainer and Learner. Capabilities include user identity, courses, learning content, enrollments, assessments, reviews, notifications and reporting.

**Architecture Constraint:** Modular monolith — one Spring Boot backend application and one deployable backend artifact, containing six logical modules. This is not a microservices deployment.

**Technology Baseline:** Java, Spring Boot, React frontend, Spring Security, Spring Data JPA, Maven, and MySQL.

## Modules
| Module | Owner | Scope | Primary Deliverable |
|---|---|---|---|
| **M1 — Identity, Users & Roles** | Kervin Benoit | Registration, login, profiles, role-based access, and account status | Spring Security, authentication, and authorization |
| **M2 — Course & Curriculum** | Elizabeth Amin Fassler | Catalogue, categories, trainer assignment, objectives, prerequisites, lifecycle, and search | Course and category APIs; publishing workflow |
| **M3 — Learning Content & Delivery** | TBD | Ordered modules and lessons, resource metadata, learner progress, and completion | Content APIs and progress tracking |
| **M4 — Enrolment & Assessment** | Ashley | Enrolments, assessment creation, question bank, submissions, scoring, and attempts | Enrolment and assessment APIs |
| **M5 — Reviews & Learner Feedback** | TBD | Ratings, written reviews, moderation, and rating summaries | Review APIs and eligibility rules |
| **M6 — Notifications & Reporting** | Eoin Nash | In-app alerts, assessment and course notifications, completion summaries, and admin metrics | Notification and dashboard APIs |

## Project Structure
```text
p2-t2-lms/
├── .gitignore
├── package-lock.json
├── README.md
├── backend/
│   ├── src/
│   │   ├── main/
│   │   └── test/
│   ├── pom.xml
│   ├── mvnw
│   └── mvnw.cmd
└── frontend/
    ├── src/
    ├── package.json
    └── index.html
