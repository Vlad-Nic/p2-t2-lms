# LMS Backend (Spring Boot)

One Spring Boot application for all six modules of the Team 2 LMS. It serves the REST API
under `/api/v1` on port 8080 and stores data in MySQL. Flyway builds the tables.

## Prerequisites

| Tool | Version | Check with |
| --- | --- | --- |
| Java (JDK) | 25 | `java -version` |
| MySQL | 8.x, with an empty database called `lms` | `mysql --version` |
| Maven | not needed; use the wrapper `mvnw` / `mvnw.cmd` | |

Spring Boot 4.1.2. CI (`.github/workflows/ci.yml`) builds with JDK 25.

## Run it (Windows PowerShell)

```powershell
cd backend
$env:DB_URL = "jdbc:mysql://localhost:3306/lms"
$env:DB_USERNAME = "root"
$env:DB_PASSWORD = "<your MySQL password>"
$env:JWT_SECRET = "<any text of 32 or more characters>"
$env:SPRING_PROFILES_ACTIVE = "dev"
.\mvnw.cmd spring-boot:run
```

It is ready when it prints `Started LmsApplication`. On macOS/Linux use `export` and `./mvnw`.

If PowerShell says `JAVA_HOME` is not set:
`$env:JAVA_HOME = "C:\Program Files\Java\jdk-25.0.4.1"` (use your installed folder).

### Environment variables

| Name | Required | Meaning |
| --- | --- | --- |
| `DB_URL` | yes | MySQL JDBC URL |
| `DB_USERNAME`, `DB_PASSWORD` | yes | MySQL login |
| `JWT_SECRET` | yes | Key that signs login tokens. Never commit it. |
| `PORT` | no | Defaults to 8080 |
| `SPRING_PROFILES_ACTIVE` | no | `dev`, `stage` or `prod` |

### Demo data

Flyway creates the tables but does not load demo rows (`spring.sql.init.mode: never`).
Load `src/main/resources/data-dev.sql` into `lms` once, after the first start:

```powershell
Get-Content .\src\main\resources\data-dev.sql | mysql -u root -p lms
```

It uses `INSERT IGNORE`, so running it again is safe. Every demo account uses the password
`Password123!` (for example `admin1@lms.dev`, `trainer1@lms.dev`, `learner1@lms.dev`).
`data-stage.sql` and `data-prod.sql` are placeholders.

## Profiles

| Profile | File | Database |
| --- | --- | --- |
| (default) | `application.yml` | MySQL; Hibernate only validates the schema, Flyway changes it |
| `dev` | `application-dev.yml` | MySQL; also prints SQL |
| `stage`, `prod` | `application-stage.yml`, `application-prod.yml` | MySQL from the environment |
| `test` | `src/test/resources/application-test.yml` | In-memory H2 in MySQL mode (tests only) |

## Database migrations (Flyway)

Files in `src/main/resources/db/migration`. Never edit a migration that is already
merged; add a new version instead.

| Version | Tables | Module |
| --- | --- | --- |
| V1 | baseline (empty placeholder) | shared |
| V2 | identity (users, roles) | M1 |
| V3 | empty placeholder (courses are in V10) | M2 |
| V4 | content (modules, lessons, resources, progress) | M3 |
| V5 | enrolments | M4 |
| V6 | reviews | M5 |
| V7, V7_1 | notifications | M6 |
| V8 | assessments | M4 |
| V9 | review → enrolment foreign key | M5 |
| V10 | course catalogue (categories, courses, objectives, prerequisites) | M2 |

## Code layout

```text
src/main/java/com/revature/p2/team/lms/
├── LmsApplication.java
├── common/        # shared: config, dto, exceptions, logging, model, security (JWT), validation
├── identity/      # M1: auth, users, roles
├── course/        # M2: courses, categories, objectives, prerequisites
├── content/       # M3: course modules, lessons, resources, learner progress
├── enrollment/    # M4: enrolments, assessments, questions, attempts, results
├── review/        # M5: reviews, ratings, moderation
└── notification/  # M6: notifications, admin report summary
```

Each module uses `controller/`, `dto/`, `model/`, `repository/` and `service/` packages.
Modules call each other through services, not through another module's repositories.

## API

| Base path | Module |
| --- | --- |
| `/api/v1/auth`, `/api/v1/users`, `/api/v1/admin/users` | M1 |
| `/api/v1/courses`, `/api/v1/categories` | M2 |
| `/api/v1/courses/{id}/content`, `/modules`, `/lessons`, `/learners/{id}/...` | M3 |
| `/api/v1/enrollments`, `/assessments`, `/questions`, `/attempts`, `/results` | M4 |
| `/api/v1/courses/{id}/reviews`, `/reviews`, `/enrollments/{id}/review(s)` | M5 |
| `/api/v1/notifications`, `/api/v1/admin/reports` | M6 |

Only `POST /api/v1/auth/register`, `POST /api/v1/auth/login`, health and the API docs are
public. Everything else needs `Authorization: Bearer <token>` from the login response.

Swagger UI: **http://localhost:8080/swagger-ui.html** (JSON at `/v3/api-docs`).
Postman: `postman/M2-courses.postman_collection.json` at the repository root (M2 endpoints).

## Tests

```powershell
.\mvnw.cmd clean verify
```

Pass looks like `Tests run: 991, Failures: 0, Errors: 0` and `BUILD SUCCESS`.
`verify` also runs JaCoCo: the build fails if line coverage is below **96%**.
The report is in `target/site/jacoco/index.html`.

Tests use the `test` profile (H2), so no MySQL is needed to run them.

