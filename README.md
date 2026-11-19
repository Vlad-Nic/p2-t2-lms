# p2-t2-lms

p2-t2-lms/
├── frontend/
│   └── src/
│       ├── components/
│       │   ├── atoms/                      # Reuse shared team components
│       │   │   ├── Button/
│       │   │   ├── Input/
│       │   │   └── Badge/
│       │   ├── molecules/
│       │   │   ├── CourseSearchBar/
│       │   │   └── CourseFilter/
│       │   ├── organisms/
│       │   │   ├── CourseCard/
│       │   │   ├── CourseList/
│       │   │   └── CourseForm/
│       │   └── templates/
│       │       └── CourseLayout/
│       ├── pages/
│       │   └── courses/
│       │       ├── CourseCatalogPage.tsx
│       │       ├── CourseDetailsPage.tsx
│       │       ├── ManageCoursesPage.tsx
│       │       └── ManageCategoriesPage.tsx
│       ├── services/
│       │   └── courseApi.ts
│       └── types/
│           └── course.ts
│
└── backend/
    └── src/
        ├── main/
        │   ├── java/com/example/lms/course/
        │   │   ├── controller/
        │   │   │   ├── CourseController.java
        │   │   │   └── CategoryController.java
        │   │   ├── dto/
        │   │   │   ├── CreateCourseRequest.java
        │   │   │   ├── UpdateCourseRequest.java
        │   │   │   ├── CourseResponse.java
        │   │   │   ├── CategoryRequest.java
        │   │   │   └── CategoryResponse.java
        │   │   ├── service/
        │   │   │   ├── CourseService.java
        │   │   │   └── CategoryService.java
        │   │   ├── domain/
        │   │   │   ├── Course.java
        │   │   │   ├── Category.java
        │   │   │   └── CourseStatus.java
        │   │   └── repository/
        │   │       ├── CourseRepository.java
        │   │       └── CategoryRepository.java
        │   └── resources/                               # Shared team configuration
        │       ├── application.yml
        │       ├── application-dev.yml
        │       ├── application-test.yml
        │       ├── application-stage.yml
        │       ├── application-prod.yml
        │       ├── schema.sql
        │       ├── data-dev.sql
        │       ├── data-test.sql
        │       ├── data-stage.sql
        │       └── data-prod.sql
        └── test/java/com/example/lms/course/
            ├── controller/
            ├── service/
            └── repository/
