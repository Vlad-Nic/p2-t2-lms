package com.revature.p2.team.lms.enrollment.event;

/** One successfully scored and persisted attempt (including unsuccessful scores). */
public record AssessmentCompleted(Long learnerId, Long courseId, Long assessmentId, Long attemptId,
                                  int score, int maxScore, boolean passed) {}
