package com.revature.p2.team.lms.enrollment.service;

import com.revature.p2.team.lms.enrollment.dto.AssessmentAttemptResponse;
import com.revature.p2.team.lms.enrollment.dto.AssessmentResponse;
import com.revature.p2.team.lms.enrollment.dto.AssessmentAttemptDetailResponse;
import com.revature.p2.team.lms.enrollment.dto.AttemptAnswerResponse;

import com.revature.p2.team.lms.enrollment.exception.AssessmentAttemptNotFoundException;

import com.revature.p2.team.lms.enrollment.model.Assessment;
import com.revature.p2.team.lms.enrollment.model.AssessmentAttempt;

import com.revature.p2.team.lms.enrollment.repository.AssessmentAttemptRepository;
import com.revature.p2.team.lms.enrollment.repository.AttemptAnswerRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Objects;

@Service
public class AssessmentResultService {

    private final AssessmentAccessService assessmentAccessService;
    private final AssessmentService assessmentService;

    private final AssessmentAttemptRepository
            assessmentAttemptRepository;

    private final AttemptAnswerRepository
            attemptAnswerRepository;

    public AssessmentResultService(
            AssessmentAccessService assessmentAccessService,
            AssessmentService assessmentService,
            AssessmentAttemptRepository assessmentAttemptRepository,
            AttemptAnswerRepository attemptAnswerRepository) {

        this.assessmentAccessService = assessmentAccessService;
        this.assessmentService = assessmentService;

        this.assessmentAttemptRepository =
                assessmentAttemptRepository;

        this.attemptAnswerRepository =
                attemptAnswerRepository;
    }

    @Transactional(readOnly = true)
    public List<AssessmentResponse> getAdminAssessments(Long adminId) {
        assessmentAccessService.requireActiveAdmin(adminId);
        return assessmentService.getResultAssessments().stream().map(AssessmentResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public List<AssessmentAttemptResponse> getAssessmentResults(
            Long viewerId,
            Long assessmentId) {

        requireAssessmentResultAccess(
                viewerId, assessmentId);

        return assessmentAttemptRepository
                .findByAssessment_IdAndActiveTrueOrderBySubmittedAtDescIdDesc(
                        assessmentId)
                .stream()
                .map(AssessmentAttemptResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<AssessmentAttemptResponse>
            getLearnerAssessmentResults(
                    Long viewerId,
                    Long assessmentId,
                    Long learnerId) {

        requireAssessmentResultAccess(
                viewerId, assessmentId);

        return assessmentAttemptRepository
                .findByAssessment_IdAndActiveTrueOrderBySubmittedAtDescIdDesc(
                        assessmentId)
                .stream()
                .filter(attempt -> Objects.equals(
                        attempt.getEnrollment().getLearnerId(),
                        learnerId))
                .map(AssessmentAttemptResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public AssessmentAttemptDetailResponse getAttemptDetails(
            Long viewerId,
            Long attemptId) {

        assessmentAccessService
                .requireActiveResultViewer(viewerId);

        AssessmentAttempt attempt =
                assessmentAttemptRepository
                        .findByIdAndActiveTrue(attemptId)
                        .orElseThrow(() ->
                                new AssessmentAttemptNotFoundException(
                                        "Assessment attempt not found: "
                                                + attemptId));

        // Use the course linked to the attempt's assessment to authorize access to its answers.
        assessmentAccessService.requireCourseResultAccess(
                viewerId,
                attempt.getAssessment().getCourseId());

        List<AttemptAnswerResponse> answers =
                attemptAnswerRepository
                        .findByAttempt_IdAndActiveTrueOrderByQuestion_DisplayOrderAscIdAsc(
                                attemptId)
                        .stream()
                        .map(AttemptAnswerResponse::from)
                        .toList();

        return new AssessmentAttemptDetailResponse(
                AssessmentAttemptResponse.from(attempt),
                answers);
    }

    private void requireAssessmentResultAccess(
            Long viewerId,
            Long assessmentId) {

        assessmentAccessService
                .requireActiveResultViewer(viewerId);

        Assessment assessment =
                assessmentService.getAssessment(assessmentId);

        assessmentAccessService.requireCourseResultAccess(
                viewerId,
                assessment.getCourseId());
    }
}
