package com.revature.p2.team.lms.enrollment.repository;

import com.revature.p2.team.lms.enrollment.model.AssessmentAttempt;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface AssessmentAttemptRepository
        extends JpaRepository<AssessmentAttempt, Long> {

    Optional<AssessmentAttempt> findByIdAndIsActiveTrue(
            Long id);

    List<AssessmentAttempt>
            findByAssessment_IdAndIsActiveTrueOrderBySubmittedAtDescIdDesc(
                    Long assessmentId);

    List<AssessmentAttempt>
            findByEnrollment_IdAndIsActiveTrueOrderBySubmittedAtDescIdDesc(
                    Long enrollmentId);

    List<AssessmentAttempt>
            findByAssessment_IdAndEnrollment_IdAndIsActiveTrueOrderBySubmittedAtDescIdDesc(
                    Long assessmentId,
                    Long enrollmentId);

    List<AssessmentAttempt>
            findByEnrollment_LearnerIdAndIsActiveTrueOrderBySubmittedAtDescIdDesc(
                    Long learnerId);

    boolean existsByAssessment_IdAndEnrollment_IdAndPassedTrueAndIsActiveTrue(
            Long assessmentId,
            Long enrollmentId);
}