package com.revature.p2.team.lms.enrollment.service;

import com.revature.p2.team.lms.common.security.RoleName;
import com.revature.p2.team.lms.identity.service.IdentityService;

import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;

@Service
public class AssessmentAccessService {

    private final IdentityService identityService;

    public AssessmentAccessService(
            IdentityService identityService) {

        this.identityService = identityService;
    }

    public void requireActiveTrainer(Long trainerId) {

        if (trainerId == null) {

            throw new AccessDeniedException(
                    "Authenticated trainer is required.");
        }

        if (!identityService.isActiveUserWithRole(
                trainerId, RoleName.TRAINER)) {

            throw new AccessDeniedException(
                    "An active trainer account is required.");
        }
    }

    public void requireCourseManagementAccess(
            Long trainerId,
            Long courseId) {

        requireActiveTrainer(trainerId);

        // TODO: Integrate with M2 course management service.
        // Verify course existence and trainer authorization.

        throw new AccessDeniedException(
                "Course management access has not been established.");
    }
}