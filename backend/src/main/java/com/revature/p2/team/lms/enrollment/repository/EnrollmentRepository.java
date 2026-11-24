
package com.revature.p2.team.lms.enrollment.repository;

import com.revature.p2.team.lms.enrollment.model.Enrollment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface EnrollmentRepository
        extends JpaRepository<Enrollment, Long> {

    boolean existsByTeamIdAndLearnerIdAndCourseId(
            Long teamId,
            Long learnerId,
            Long courseId
    );

    Optional<Enrollment> findByTeamIdAndLearnerIdAndCourseId(
            Long teamId,
            Long learnerId,
            Long courseId
    );

    List<Enrollment> findByTeamIdAndLearnerId(
            Long teamId,
            Long learnerId
    );
}
