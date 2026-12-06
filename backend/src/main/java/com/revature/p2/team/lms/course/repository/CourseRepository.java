package com.revature.p2.team.lms.course.repository;

import com.revature.p2.team.lms.course.enums.CourseStatus;
import com.revature.p2.team.lms.course.model.Course;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

// Reads and saves courses rows. Only the course module uses this repository;
// other modules must go through the course service.
public interface CourseRepository extends JpaRepository<Course, Long> {

    // The catalogue: active courses with one status (normally PUBLISHED), one page at a time.
    Page<Course> findByStatusAndActiveTrue(CourseStatus status, Pageable pageable);

    // A trainer's own active courses, including drafts.
    List<Course> findByTrainerIdAndActiveTrue(Long trainerId);

    // How many active courses still use a category, so the service can refuse
    // to deactivate a category that is in use. "Category_Id" means category.id.
    long countByCategory_IdAndActiveTrue(Long categoryId);

    // How many courses are not soft-deleted (any status). Used by the
    // Module 6 reporting dashboard through CourseStatistics.
    long countByActiveTrue();
}