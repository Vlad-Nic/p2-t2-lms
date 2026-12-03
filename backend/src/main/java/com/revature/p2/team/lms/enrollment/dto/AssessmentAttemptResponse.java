package com.revature.p2.team.lms.enrollment.dto;

import com.revature.p2.team.lms.enrollment.model.AssessmentAttempt;

import java.time.LocalDateTime;

public record AssessmentAttemptResponse(

        Long id,
        Long assessmentId,
        Long enrollmentId,
        Long learnerId,
        int score,
        int maxScore,
        double percentage,
        boolean passed,
        LocalDateTime submittedAt

) {

    public static AssessmentAttemptResponse from(
            AssessmentAttempt attempt) {

        return new AssessmentAttemptResponse(
                attempt.getId(),
                attempt.getAssessment().getId(),
                attempt.getEnrollment().getId(),
                attempt.getEnrollment().getLearnerId(),
                attempt.getScore(),
                attempt.getMaxScore(),
                attempt.getPercentage(),
                attempt.isPassed(),
                attempt.getSubmittedAt());
    }
}