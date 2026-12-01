package com.revature.p2.team.lms.enrollment;

import com.revature.p2.team.lms.common.security.RoleName;
import com.revature.p2.team.lms.enrollment.service.AssessmentAccessService;
import com.revature.p2.team.lms.identity.service.IdentityService;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;

import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import org.springframework.security.access.AccessDeniedException;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AssessmentAccessServiceTest {

    @Mock
    private IdentityService identityService;

    @InjectMocks
    private AssessmentAccessService accessService;

    private final Long trainerId = 10L;
    private final Long learnerId = 20L;
    private final Long courseId = 100L;

    @Test
    void requireActiveTrainer_shouldAcceptActiveTrainer() {

        when(identityService.isActiveUserWithRole(
                trainerId, RoleName.TRAINER))
                .thenReturn(true);

        assertDoesNotThrow(
                () -> accessService.requireActiveTrainer(trainerId));

        verify(identityService).isActiveUserWithRole(
                trainerId, RoleName.TRAINER);
    }

    @Test
    void requireActiveTrainer_shouldRejectMissingTrainerId() {

        assertThrows(
                AccessDeniedException.class,
                () -> accessService.requireActiveTrainer(null));

        verifyNoInteractions(identityService);
    }

    @Test
    void requireActiveTrainer_shouldRejectInactiveTrainer() {

        when(identityService.isActiveUserWithRole(
                trainerId, RoleName.TRAINER))
                .thenReturn(false);

        assertThrows(
                AccessDeniedException.class,
                () -> accessService.requireActiveTrainer(trainerId));
    }

    @Test
    void requireActiveTrainer_shouldRejectUserWithoutTrainerRole() {

        when(identityService.isActiveUserWithRole(
                learnerId, RoleName.TRAINER))
                .thenReturn(false);

        assertThrows(
                AccessDeniedException.class,
                () -> accessService.requireActiveTrainer(learnerId));
    }

    @Test
    void requireActiveTrainer_shouldRejectNonexistentUser() {

        Long nonexistentUserId = 999L;

        when(identityService.isActiveUserWithRole(
                nonexistentUserId, RoleName.TRAINER))
                .thenReturn(false);

        assertThrows(
                AccessDeniedException.class,
                () -> accessService.requireActiveTrainer(
                        nonexistentUserId));
    }

    @Test
    void requireCourseManagementAccess_shouldRejectMissingTrainer() {

        assertThrows(
                AccessDeniedException.class,
                () -> accessService.requireCourseManagementAccess(
                        null, courseId));

        verifyNoInteractions(identityService);
    }

    @Test
    void requireCourseManagementAccess_shouldRejectInactiveTrainer() {

        when(identityService.isActiveUserWithRole(
                trainerId, RoleName.TRAINER))
                .thenReturn(false);

        assertThrows(
                AccessDeniedException.class,
                () -> accessService.requireCourseManagementAccess(
                        trainerId, courseId));

        verify(identityService).isActiveUserWithRole(
                trainerId, RoleName.TRAINER);
    }

    @Test
    void requireCourseManagementAccess_shouldDenyUnverifiedAccess() {

        when(identityService.isActiveUserWithRole(
                trainerId, RoleName.TRAINER))
                .thenReturn(true);

        AccessDeniedException exception = assertThrows(
                AccessDeniedException.class,
                () -> accessService.requireCourseManagementAccess(
                        trainerId, courseId));

        assertEquals(
                "Course management access has not been established.",
                exception.getMessage());

        verify(identityService).isActiveUserWithRole(
                trainerId, RoleName.TRAINER);
    }
}