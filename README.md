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
│   ├── .gitattributes
│   ├── .gitignore
│   ├── mvnw
│   ├── mvnw.cmd
│   ├── pom.xml
│   ├── README.md
│   ├── .mvn/
│   │   └── wrapper/
│   │       └── maven-wrapper.properties
│   └── src/
│       ├── main/
│       │   ├── java/
│       │   │   └── com/
│       │   │       └── revature/
│       │   │           └── p2/
│       │   │               └── team/
│       │   │                   └── lms/
│       │   │                       ├── LmsApplication.java
│       │   │                       ├── common/
│       │   │                       │   ├── config/
│       │   │                       │   │   └── package-info.java
│       │   │                       │   ├── dto/
│       │   │                       │   │   └── package-info.java
│       │   │                       │   ├── exceptions/
│       │   │                       │   │   ├── package-info.java
│       │   │                       │   │   └── security/
│       │   │                       │   │       └── package-info.java
│       │   │                       │   ├── logging/
│       │   │                       │   │   └── package-info.java
│       │   │                       │   ├── security/
│       │   │                       │   │   └── package-info.java
│       │   │                       │   └── validation/
│       │   │                       │       └── package-info.java
│       │   │                       ├── content/
│       │   │                       │   ├── controller/
│       │   │                       │   │   ├── ContentController.java
│       │   │                       │   │   └── package-info.java
│       │   │                       │   ├── domain/
│       │   │                       │   │   ├── CourseModule.java
│       │   │                       │   │   ├── LearnerProgress.java
│       │   │                       │   │   ├── LearningResource.java
│       │   │                       │   │   ├── Lesson.java
│       │   │                       │   │   ├── ProgressStatus.java
│       │   │                       │   │   └── ResourceType.java
│       │   │                       │   ├── dto/
│       │   │                       │   │   ├── LessonResponse.java
│       │   │                       │   │   ├── ModuleResponse.java
│       │   │                       │   │   ├── package-info.java
│       │   │                       │   │   ├── ProgressRequest.java
│       │   │                       │   │   ├── ProgressResponse.java
│       │   │                       │   │   └── ResourceResponse.java
│       │   │                       │   ├── model/
│       │   │                       │   │   └── package-info.java
│       │   │                       │   ├── repository/
│       │   │                       │   │   ├── CourseModuleRepository.java
│       │   │                       │   │   ├── LearnerProgressRepository.java
│       │   │                       │   │   ├── LearningResourceRepository.java
│       │   │                       │   │   ├── LessonRepository.java
│       │   │                       │   │   └── package-info.java
│       │   │                       │   └── service/
│       │   │                       │       ├── ContentService.java
│       │   │                       │       ├── ContentServiceImpl.java
│       │   │                       │       └── package-info.java
│       │   │                       ├── course/
│       │   │                       │   ├── controller/
│       │   │                       │   │   └── package-info.java
│       │   │                       │   ├── dto/
│       │   │                       │   │   └── package-info.java
│       │   │                       │   ├── enums/
│       │   │                       │   │   └── package-info.java
│       │   │                       │   ├── model/
│       │   │                       │   │   └── package-info.java
│       │   │                       │   ├── repository/
│       │   │                       │   │   └── package-info.java
│       │   │                       │   └── service/
│       │   │                       │       └── package-info.java
│       │   │                       ├── enrollment/
│       │   │                       │   ├── controller/
│       │   │                       │   │   └── package-info.java
│       │   │                       │   ├── dto/
│       │   │                       │   │   └── package-info.java
│       │   │                       │   ├── model/
│       │   │                       │   │   └── package-info.java
│       │   │                       │   ├── repository/
│       │   │                       │   │   └── package-info.java
│       │   │                       │   └── service/
│       │   │                       │       └── package-info.java
│       │   │                       ├── identity/
│       │   │                       │   ├── controller/
│       │   │                       │   │   └── package-info.java
│       │   │                       │   ├── dto/
│       │   │                       │   │   └── package-info.java
│       │   │                       │   ├── model/
│       │   │                       │   │   └── package-info.java
│       │   │                       │   ├── repository/
│       │   │                       │   │   └── package-info.java
│       │   │                       │   └── service/
│       │   │                       │       └── package-info.java
│       │   │                       ├── notification/
│       │   │                       │   ├── controller/
│       │   │                       │   │   └── package-info.java
│       │   │                       │   ├── dto/
│       │   │                       │   │   └── package-info.java
│       │   │                       │   ├── model/
│       │   │                       │   │   └── package-info.java
│       │   │                       │   ├── repository/
│       │   │                       │   │   └── package-info.java
│       │   │                       │   └── service/
│       │   │                       │       └── package-info.java
│       │   │                       └── review/
│       │   │                           ├── controller/
│       │   │                           │   └── package-info.java
│       │   │                           ├── dto/
│       │   │                           │   └── package-info.java
│       │   │                           ├── model/
│       │   │                           │   └── package-info.java
│       │   │                           ├── repository/
│       │   │                           │   └── package-info.java
│       │   │                           └── service/
│       │   │                               └── package-info.java
│       │   └── resources/
│       │       ├── application-dev.yml
│       │       ├── application-prod.yml
│       │       ├── application-stage.yml
│       │       ├── application-test.yml
│       │       ├── application.yml
│       │       ├── data-dev.sql
│       │       ├── data-prod.sql
│       │       ├── data-stage.sql
│       │       ├── data-test.sql
│       │       ├── schema.sql
│       │       └── db/
│       │           └── migration/
│       │               ├── V1__baseline.sql
│       │               ├── V2__identity_tables.sql
│       │               ├── V3__course_tables.sql
│       │               ├── V4__content_tables.sql
│       │               ├── V5__enrolment_tables.sql
│       │               ├── V6__review_tables.sql
│       │               └── V7__notification_tables.sql
│       └── test/
│           ├── java/
│           │   └── com/
│           │       └── revature/
│           │           └── p2/
│           │               └── team/
│           │                   └── lms/
│           │                       ├── LmsApplicationTests.java
│           │                       ├── content/
│           │                       │   └── .gitkeep
│           │                       ├── course/
│           │                       │   └── .gitkeep
│           │                       ├── enrolment/
│           │                       │   └── .gitkeep
│           │                       ├── identity/
│           │                       │   └── .gitkeep
│           │                       ├── notification/
│           │                       │   └── .gitkeep
│           │                       └── review/
│           │                           └── .gitkeep
│           └── resources/
│               └── application-test.yml
└── frontend/
    ├── babel.config.cjs
    ├── index.html
    ├── jest.config.cjs
    ├── package-lock.json
    ├── package.json
    ├── vite.config.js
    ├── vite.workspace.config.js
    ├── public/
    │   └── .gitkeep
    └── src/
        ├── App.jsx
        ├── App.test.jsx
        ├── main.jsx
        ├── components/
        │   ├── .gitkeep
        │   └── atoms/
        │       ├── Button.jsx
        │       └── TextInput.jsx
        ├── config/
        │   └── apiConfig.js
        ├── features/
        │   ├── courses/
        │   │   ├── README.md
        │   │   ├── components/
        │   │   │   ├── molecules/
        │   │   │   │   ├── CourseFilters.jsx
        │   │   │   │   ├── CourseObjectiveField.jsx
        │   │   │   │   ├── CoursePrerequisiteSelect.jsx
        │   │   │   │   └── CourseSearchBar.jsx
        │   │   │   ├── organisms/
        │   │   │   │   ├── CategoryForm.jsx
        │   │   │   │   ├── CourseCard.jsx
        │   │   │   │   ├── CourseForm.jsx
        │   │   │   │   └── CourseList.jsx
        │   │   │   └── templates/
        │   │   │       └── CourseManagementLayout.jsx
        │   │   ├── mocks/
        │   │   │   └── courseFixtures.js
        │   │   ├── pages/
        │   │   │   ├── CourseCatalogPage.jsx
        │   │   │   ├── CourseDetailsPage.jsx
        │   │   │   ├── CourseEditorPage.jsx
        │   │   │   ├── ManageCategoriesPage.jsx
        │   │   │   └── ManageCoursesPage.jsx
        │   │   ├── services/
        │   │   │   └── courseApi.js
        │   │   ├── tests/
        │   │   │   ├── courseApi.test.js
        │   │   │   ├── CourseCard.test.jsx
        │   │   │   ├── CourseCatalogPage.test.jsx
        │   │   │   ├── CourseDetailsPage.test.jsx
        │   │   │   ├── CourseFilters.test.jsx
        │   │   │   ├── CourseForm.test.jsx
        │   │   │   ├── CourseList.test.jsx
        │   │   │   ├── ManageCategoriesPage.test.jsx
        │   │   │   └── ManageCoursesPage.test.jsx
        │   │   └── types/
        │   │       └── course.types.js
        │   └── identity/
        │       ├── components/
        │       │   ├── molecules/
        │       │   │   └── FormField.jsx
        │       │   ├── organisms/
        │       │   │   └── LoginForm.jsx
        │       │   └── templates/
        │       │       └── AuthLayout.jsx
        │       ├── mocks/
        │       │   └── authMock.js
        │       ├── pages/
        │       │   └── LoginPage.jsx
        │       ├── services/
        │       │   ├── authApi.js
        │       │   ├── authErrors.js
        │       │   └── session.js
        │       └── tests/
        │           ├── authApi.test.js
        │           ├── LoginForm.test.jsx
        │           ├── LoginPage.test.jsx
        │           └── session.test.js
        ├── hooks/
        │   └── .gitkeep
        ├── pages/
        │   └── .gitkeep
        ├── services/
        │   └── .gitkeep
        └── test/
            └── setupTests.js
