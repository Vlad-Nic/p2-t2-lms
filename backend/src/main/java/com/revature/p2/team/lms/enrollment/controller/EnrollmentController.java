package com.revature.p2.team.lms.enrollment.controller;

import com.revature.p2.team.lms.enrollment.dto.EnrollmentResponse;
import com.revature.p2.team.lms.enrollment.model.Enrollment;
import com.revature.p2.team.lms.enrollment.service.EnrollmentService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1")
@PreAuthorize("hasRole('LEARNER')")
public class EnrollmentController {

    private final EnrollmentService enrollmentService;

    public EnrollmentController(
            EnrollmentService enrollmentService) {

        this.enrollmentService = enrollmentService;
    }

    @PostMapping("/courses/{courseId}/enrolments")
    public ResponseEntity<EnrollmentResponse> enroll(
            @PathVariable Long courseId,
            @AuthenticationPrincipal Long learnerId) {

        requireLearnerId(learnerId);

        Enrollment enrollment =
                enrollmentService.enroll(learnerId, courseId);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(EnrollmentResponse.from(enrollment));
    }

    @GetMapping("/enrolments")
    public ResponseEntity<List<EnrollmentResponse>>
            getLearnerEnrollments(
                    @AuthenticationPrincipal Long learnerId) {

        requireLearnerId(learnerId);

        List<EnrollmentResponse> enrollments =
                enrollmentService
                        .getLearnerEnrollments(learnerId)
                        .stream()
                        .map(EnrollmentResponse::from)
                        .toList();

        return ResponseEntity.ok(enrollments);
    }

    @GetMapping("/enrolments/{enrollmentId}")
    public ResponseEntity<EnrollmentResponse> getEnrollment(
            @PathVariable Long enrollmentId,
            @AuthenticationPrincipal Long learnerId) {

        requireLearnerId(learnerId);

        Enrollment enrollment =
                enrollmentService.getEnrollment(enrollmentId, learnerId);

        return ResponseEntity.ok(
                EnrollmentResponse.from(enrollment));
    }

    @DeleteMapping("/enrolments/{enrollmentId}")
    public ResponseEntity<Void> deleteEnrollment(
            @PathVariable Long enrollmentId,
            @AuthenticationPrincipal Long learnerId) {

        requireLearnerId(learnerId);

        enrollmentService.softDeleteEnrollment(enrollmentId, learnerId);

        return ResponseEntity.noContent().build();
    }

    private void requireLearnerId(Long learnerId) {

        if (learnerId == null) {
            throw new AccessDeniedException(
                    "Authenticated learner identity is required.");
        }
    }
}