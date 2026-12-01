package com.revature.p2.team.lms.enrollment.service;

import com.revature.p2.team.lms.common.security.RoleName;
import com.revature.p2.team.lms.identity.service.IdentityService;

import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;

@Service
public class AssessmentAccessService {

    private final IdentityService identityService;
    private final EnrollmentService enrollmentService;

    public AssessmentAccessService(
            IdentityService identityService,
            EnrollmentService enrollmentService) {

        this.identityService = identityService;
        this.enrollmentService = enrollmentService;
    }

    public void requireActiveTrainer(Long trainerId) {

        if (trainerId == null) {

            throw new AccessDeniedException("Authenticated trainer is required.");
        }

        if (!identityService.isActiveUserWithRole(
                trainerId, RoleName.TRAINER)) {

            throw new AccessDeniedException("An active trainer account is required.");
        }
    }

    // Until course authorization is integrated, this check denies access even for active trainers.
    public void requireCourseManagementAccess(
            Long trainerId,
            Long courseId) {

        requireActiveTrainer(trainerId);

        // TODO: Integrate with M2 course management service.
        // Verify course existence and trainer authorization.

        throw new AccessDeniedException("Course management access has not been established.");
    }

    public void requireActiveLearner(Long learnerId) {

        if (learnerId == null) {

            throw new AccessDeniedException("Authenticated learner is required.");
        }

        if (!identityService.isActiveUserWithRole(
                learnerId, RoleName.LEARNER)) {

            throw new AccessDeniedException("An active learner account is required.");
        }
    }

    public void requireLearnerCourseAccess(
            Long learnerId,
            Long courseId) {

        requireActiveLearner(learnerId);

        if (!enrollmentService.isLearnerEnrolled(
                learnerId, courseId)) {

            throw new AccessDeniedException("An active course enrollment is required.");
        }
    }

    public void requireActiveAdmin(Long adminId) {

        if (adminId == null) {

            throw new AccessDeniedException("Authenticated administrator is required.");
        }

        if (!identityService.isActiveUserWithRole(
                adminId, RoleName.ADMIN)) {

            throw new AccessDeniedException("An active administrator account is required.");
        }
    }

    public void requireActiveResultViewer(Long viewerId) {

        if (viewerId == null) {

            throw new AccessDeniedException("Authenticated result viewer is required.");
        }

        boolean authorized = identityService.isActiveUserWithRole(
                viewerId, RoleName.ADMIN)
                || identityService.isActiveUserWithRole(
                        viewerId, RoleName.TRAINER);

        if (!authorized) {

            throw new AccessDeniedException("An active trainer or administrator account is required.");
        }
    }

    public void requireCourseResultAccess(
            Long viewerId,
            Long courseId) {

        if (viewerId == null) {

            throw new AccessDeniedException("Authenticated result viewer is required.");
        }

        if (identityService.isActiveUserWithRole(
                viewerId, RoleName.ADMIN)) {

            return;
        }

        // Administrators return above. Trainers must pass the course management check.
        requireCourseManagementAccess(viewerId, courseId);
    }
}