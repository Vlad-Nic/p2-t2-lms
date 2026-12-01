package com.revature.p2.team.lms.enrollment.service;

import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;

@Service
public class AssessmentAccessService {

    public void requireCourseManagementAccess(
            Long trainerId,
            Long courseId) {

        if (trainerId == null) {
            throw new AccessDeniedException(
                    "Authenticated trainer is required.");
        }

        // TODO: Integrate with M2 course management service.
        // Verify course existence and trainer authorization.

        throw new AccessDeniedException(
                "Course management access has not been established.");
    }
}