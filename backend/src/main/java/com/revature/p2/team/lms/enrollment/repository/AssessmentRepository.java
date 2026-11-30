package com.revature.p2.team.lms.enrollment.repository;

import com.revature.p2.team.lms.enrollment.enums.AssessmentStatus;
import com.revature.p2.team.lms.enrollment.model.Assessment;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface AssessmentRepository
        extends JpaRepository<Assessment, Long> {

    Optional<Assessment> findByIdAndIsActiveTrue(
            Long id);

    List<Assessment> findByCourseIdAndIsActiveTrue(
            Long courseId);

    List<Assessment> findByCourseIdAndStatusAndIsActiveTrue(
            Long courseId,
            AssessmentStatus status);
}