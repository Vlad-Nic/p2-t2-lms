package com.revature.p2.team.lms.enrollment;

import com.revature.p2.team.lms.enrollment.service.AssessmentAccessService;

import org.junit.jupiter.api.Test;
import org.springframework.security.access.AccessDeniedException;

import static org.junit.jupiter.api.Assertions.*;

class AssessmentAccessServiceTest {

    private final AssessmentAccessService accessService =
            new AssessmentAccessService();

    @Test
    void requireCourseManagementAccess_shouldRejectMissingTrainer() {

        assertThrows(
                AccessDeniedException.class,
                () -> accessService.requireCourseManagementAccess(
                        null, 100L));
    }

    @Test
    void requireCourseManagementAccess_shouldDenyUnverifiedAccess() {

        assertThrows(
                AccessDeniedException.class,
                () -> accessService.requireCourseManagementAccess(
                        10L, 100L));
    }
}