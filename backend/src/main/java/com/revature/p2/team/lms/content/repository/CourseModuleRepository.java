
package com.revature.p2.team.lms.content.repository;

import com.revature.p2.team.lms.content.domain.CourseModule;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CourseModuleRepository
        extends JpaRepository<CourseModule, Long> {

    // Retrieve all modules belonging to a course, ordered by their position
	@EntityGraph(attributePaths = {
			"lessons",
		    "lessons.resources"
		})
    List<CourseModule> findAllByCourseIdOrderByPositionAsc(
        Long courseId
    );

    // Check whether a module exists within a course
    boolean existsByIdAndCourseId(
        Long id,
        Long courseId
    );

    // Count the modules belonging to a course
    long countByCourseId(Long courseId);

}
