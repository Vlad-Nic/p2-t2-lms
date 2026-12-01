package com.revature.p2.team.lms.enrollment.controller;

import com.revature.p2.team.lms.enrollment.dto.AssessmentRequest;
import com.revature.p2.team.lms.enrollment.dto.AssessmentResponse;
import com.revature.p2.team.lms.enrollment.dto.TrainerAssessmentDetailResponse;
import com.revature.p2.team.lms.enrollment.model.Assessment;
import com.revature.p2.team.lms.enrollment.service.AssessmentService;
import com.revature.p2.team.lms.enrollment.service.AssessmentAccessService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1")
@PreAuthorize("hasRole('TRAINER')")
public class AssessmentController {

    private final AssessmentService assessmentService;
    private final AssessmentAccessService assessmentAccessService;

    public AssessmentController(
            AssessmentService assessmentService,
            AssessmentAccessService assessmentAccessService) {

        this.assessmentService = assessmentService;
        this.assessmentAccessService = assessmentAccessService;
    }

    @PostMapping("/courses/{courseId}/assessments")
    public ResponseEntity<AssessmentResponse> createAssessment(
            @PathVariable Long courseId,
            @AuthenticationPrincipal Long trainerId,
            @Valid @RequestBody AssessmentRequest request) {

        requireTrainerId(trainerId);

        assessmentAccessService.requireCourseManagementAccess(
                trainerId, courseId);

        Assessment assessment =
                assessmentService.createAssessment(
                        courseId,
                        request.title(),
                        request.description(),
                        request.passingPercentage());

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(AssessmentResponse.from(assessment));
    }

    @GetMapping("/courses/{courseId}/assessments")
    public ResponseEntity<List<AssessmentResponse>> getCourseAssessments(
            @PathVariable Long courseId,
            @AuthenticationPrincipal Long trainerId) {

        requireTrainerId(trainerId);

        assessmentAccessService.requireCourseManagementAccess(
                trainerId, courseId);

        List<AssessmentResponse> assessments =
                assessmentService.getCourseAssessments(courseId)
                        .stream()
                        .map(AssessmentResponse::from)
                        .toList();

        return ResponseEntity.ok(assessments);
    }

    @GetMapping("/assessments/{assessmentId}")
    public ResponseEntity<TrainerAssessmentDetailResponse> getAssessment(
            @PathVariable Long assessmentId,
            @AuthenticationPrincipal Long trainerId) {

        requireAssessmentAccess(assessmentId, trainerId);

        return ResponseEntity.ok(
                assessmentService.getTrainerAssessmentDetails(
                        assessmentId));
    }

    @PutMapping("/assessments/{assessmentId}")
    public ResponseEntity<AssessmentResponse> updateAssessment(
            @PathVariable Long assessmentId,
            @AuthenticationPrincipal Long trainerId,
            @Valid @RequestBody AssessmentRequest request) {

        requireAssessmentAccess(assessmentId, trainerId);

        Assessment assessment =
                assessmentService.updateAssessment(
                        assessmentId,
                        request.title(),
                        request.description(),
                        request.passingPercentage());

        return ResponseEntity.ok(
                AssessmentResponse.from(assessment));
    }

    @DeleteMapping("/assessments/{assessmentId}")
    public ResponseEntity<Void> deleteAssessment(
            @PathVariable Long assessmentId,
            @AuthenticationPrincipal Long trainerId) {

        requireAssessmentAccess(assessmentId, trainerId);

        assessmentService.softDeleteAssessment(assessmentId);

        return ResponseEntity.noContent().build();
    }

    @PostMapping("/assessments/{assessmentId}/publish")
    public ResponseEntity<AssessmentResponse> publishAssessment(
            @PathVariable Long assessmentId,
            @AuthenticationPrincipal Long trainerId) {

        requireAssessmentAccess(assessmentId, trainerId);

        Assessment assessment =
                assessmentService.publishAssessment(assessmentId);

        return ResponseEntity.ok(
                AssessmentResponse.from(assessment));
    }

    @PostMapping("/assessments/{assessmentId}/close")
    public ResponseEntity<AssessmentResponse> closeAssessment(
            @PathVariable Long assessmentId,
            @AuthenticationPrincipal Long trainerId) {

        requireAssessmentAccess(assessmentId, trainerId);

        Assessment assessment =
                assessmentService.closeAssessment(assessmentId);

        return ResponseEntity.ok(
                AssessmentResponse.from(assessment));
    }

    private void requireAssessmentAccess(
            Long assessmentId,
            Long trainerId) {

        requireTrainerId(trainerId);

        Assessment assessment =
                assessmentService.getAssessment(assessmentId);

        assessmentAccessService.requireCourseManagementAccess(
                trainerId,
                assessment.getCourseId());
    }

    private void requireTrainerId(Long trainerId) {

        if (trainerId == null) {
            throw new AccessDeniedException(
                    "Authenticated trainer is required.");
        }
    }
}