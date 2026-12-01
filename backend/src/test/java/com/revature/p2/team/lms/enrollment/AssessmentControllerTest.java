package com.revature.p2.team.lms.enrollment;

import com.revature.p2.team.lms.enrollment.controller.AssessmentController;
import com.revature.p2.team.lms.enrollment.dto.*;
import com.revature.p2.team.lms.enrollment.enums.AssessmentStatus;
import com.revature.p2.team.lms.enrollment.exception.AssessmentNotFoundException;
import com.revature.p2.team.lms.enrollment.exception.InvalidAssessmentStateException;
import com.revature.p2.team.lms.enrollment.model.Assessment;
import com.revature.p2.team.lms.enrollment.service.AssessmentService;
import com.revature.p2.team.lms.enrollment.service.AssessmentAccessService;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;

import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AssessmentControllerTest {

    @Mock
    private AssessmentService assessmentService;

    @Mock
    private AssessmentAccessService assessmentAccessService;

    @InjectMocks
    private AssessmentController assessmentController;

    private final Long trainerId = 10L;
    private final Long courseId = 100L;
    private final Long assessmentId = 1L;

    private Assessment assessment;
    private AssessmentRequest request;

    @BeforeEach
    void setUp() {

        assessment = new Assessment(
                courseId, "Java Fundamentals");

        assessment.setDescription("Complete all questions.");

        ReflectionTestUtils.setField(
                assessment, "id", assessmentId);

        request = new AssessmentRequest(
                "Java Fundamentals",
                "Complete all questions.",
                70);
    }

    @Test
    void createAssessment_shouldReturnCreatedAssessment() {

        when(assessmentService.createAssessment(
                courseId,
                request.title(),
                request.description(),
                request.passingPercentage()))
                .thenReturn(assessment);

        var response = assessmentController.createAssessment(
                courseId, trainerId, request);

        assertEquals(HttpStatus.CREATED, response.getStatusCode());
        assertNotNull(response.getBody());
        assertEquals(assessmentId, response.getBody().id());
        assertEquals(courseId, response.getBody().courseId());

        var order = inOrder(
                assessmentAccessService, assessmentService);

        order.verify(assessmentAccessService)
                .requireCourseManagementAccess(trainerId, courseId);

        order.verify(assessmentService).createAssessment(
                courseId,
                request.title(),
                request.description(),
                request.passingPercentage());
    }

    @Test
    void createAssessment_shouldRejectUnauthorizedTrainer() {

        doThrow(new AccessDeniedException("Access denied."))
                .when(assessmentAccessService)
                .requireCourseManagementAccess(trainerId, courseId);

        assertThrows(
                AccessDeniedException.class,
                () -> assessmentController.createAssessment(
                        courseId, trainerId, request));

        verifyNoInteractions(assessmentService);
    }

    @Test
    void createAssessment_shouldRejectMissingTrainerIdentity() {

        assertThrows(
                AccessDeniedException.class,
                () -> assessmentController.createAssessment(
                        courseId, null, request));

        verifyNoInteractions(
                assessmentService, assessmentAccessService);
    }

    @Test
    void getCourseAssessments_shouldReturnAssessmentList() {

        when(assessmentService.getCourseAssessments(courseId))
                .thenReturn(List.of(assessment));

        var response = assessmentController.getCourseAssessments(
                courseId, trainerId);

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        assertEquals(1, response.getBody().size());

        assertEquals(
                assessmentId,
                response.getBody().getFirst().id());

        verify(assessmentAccessService)
                .requireCourseManagementAccess(trainerId, courseId);
    }

    @Test
    void getCourseAssessments_shouldReturnEmptyList() {

        when(assessmentService.getCourseAssessments(courseId))
                .thenReturn(List.of());

        var response = assessmentController.getCourseAssessments(
                courseId, trainerId);

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        assertTrue(response.getBody().isEmpty());
    }

    @Test
    void getAssessment_shouldReturnTrainerAssessmentDetails() {

        var details = new TrainerAssessmentDetailResponse(
                AssessmentResponse.from(assessment),
                List.of());

        when(assessmentService.getAssessment(assessmentId))
                .thenReturn(assessment);

        when(assessmentService
                .getTrainerAssessmentDetails(assessmentId))
                .thenReturn(details);

        var response = assessmentController.getAssessment(
                assessmentId, trainerId);

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertSame(details, response.getBody());

        verify(assessmentAccessService)
                .requireCourseManagementAccess(trainerId, courseId);
    }

    @Test
    void getAssessment_shouldRejectUnauthorizedTrainer() {

        when(assessmentService.getAssessment(assessmentId))
                .thenReturn(assessment);

        doThrow(new AccessDeniedException("Access denied."))
                .when(assessmentAccessService)
                .requireCourseManagementAccess(trainerId, courseId);

        assertThrows(
                AccessDeniedException.class,
                () -> assessmentController.getAssessment(
                        assessmentId, trainerId));

        verify(assessmentService, never())
                .getTrainerAssessmentDetails(anyLong());
    }

    @Test
    void getAssessment_shouldPropagateNotFoundException() {

        when(assessmentService.getAssessment(assessmentId))
                .thenThrow(new AssessmentNotFoundException(
                        "Assessment not found."));

        assertThrows(
                AssessmentNotFoundException.class,
                () -> assessmentController.getAssessment(
                        assessmentId, trainerId));

        verifyNoInteractions(assessmentAccessService);
    }

    @Test
    void updateAssessment_shouldReturnUpdatedAssessment() {

        AssessmentRequest updateRequest = new AssessmentRequest(
                "Advanced Java", "Updated description", 80);

        Assessment updatedAssessment = new Assessment(courseId, "Advanced Java");

        updatedAssessment.setDescription("Updated description");
        updatedAssessment.setPassingPercentage(80);

        ReflectionTestUtils.setField(
                updatedAssessment, "id", assessmentId);

        when(assessmentService.getAssessment(assessmentId))
                .thenReturn(assessment);

        when(assessmentService.updateAssessment(
                assessmentId,
                updateRequest.title(),
                updateRequest.description(),
                updateRequest.passingPercentage()))
                .thenReturn(updatedAssessment);

        var response = assessmentController.updateAssessment(
                assessmentId, trainerId, updateRequest);

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        assertEquals("Advanced Java", response.getBody().title());
        assertEquals(80, response.getBody().passingPercentage());

        verify(assessmentAccessService)
                .requireCourseManagementAccess(trainerId, courseId);
    }

    @Test
    void updateAssessment_shouldRejectUnauthorizedTrainer() {

        when(assessmentService.getAssessment(assessmentId))
                .thenReturn(assessment);

        doThrow(new AccessDeniedException("Access denied."))
                .when(assessmentAccessService)
                .requireCourseManagementAccess(trainerId, courseId);

        assertThrows(
                AccessDeniedException.class,
                () -> assessmentController.updateAssessment(
                        assessmentId, trainerId, request));

        verify(assessmentService, never())
                .updateAssessment(
                        anyLong(), anyString(), any(), anyInt());
    }

    @Test
    void deleteAssessment_shouldReturnNoContent() {

        when(assessmentService.getAssessment(assessmentId))
                .thenReturn(assessment);

        var response = assessmentController.deleteAssessment(
                assessmentId, trainerId);

        assertEquals(
                HttpStatus.NO_CONTENT,
                response.getStatusCode());

        assertNull(response.getBody());

        verify(assessmentAccessService)
                .requireCourseManagementAccess(trainerId, courseId);

        verify(assessmentService)
                .softDeleteAssessment(assessmentId);
    }

    @Test
    void deleteAssessment_shouldRejectUnauthorizedTrainer() {

        when(assessmentService.getAssessment(assessmentId))
                .thenReturn(assessment);

        doThrow(new AccessDeniedException("Access denied."))
                .when(assessmentAccessService)
                .requireCourseManagementAccess(trainerId, courseId);

        assertThrows(
                AccessDeniedException.class,
                () -> assessmentController.deleteAssessment(
                        assessmentId, trainerId));

        verify(assessmentService, never())
                .softDeleteAssessment(anyLong());
    }

    @Test
    void publishAssessment_shouldReturnPublishedAssessment() {

        when(assessmentService.getAssessment(assessmentId))
                .thenReturn(assessment);

        when(assessmentService.publishAssessment(assessmentId))
                .thenAnswer(invocation -> {

                    assessment.setStatus(AssessmentStatus.PUBLISHED);

                    return assessment;
                });

        var response = assessmentController.publishAssessment(
                assessmentId, trainerId);

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());

        assertEquals(
                AssessmentStatus.PUBLISHED,
                response.getBody().status());

        verify(assessmentAccessService)
                .requireCourseManagementAccess(trainerId, courseId);
    }

    @Test
    void publishAssessment_shouldPropagateInvalidStateException() {

        when(assessmentService.getAssessment(assessmentId))
                .thenReturn(assessment);

        when(assessmentService.publishAssessment(assessmentId))
                .thenThrow(new InvalidAssessmentStateException(
                        "Only draft assessments can be published."));

        assertThrows(
                InvalidAssessmentStateException.class,
                () -> assessmentController.publishAssessment(
                        assessmentId, trainerId));
    }

    @Test
    void publishAssessment_shouldRejectUnauthorizedTrainer() {

        when(assessmentService.getAssessment(assessmentId))
                .thenReturn(assessment);

        doThrow(new AccessDeniedException("Access denied."))
                .when(assessmentAccessService)
                .requireCourseManagementAccess(trainerId, courseId);

        assertThrows(
                AccessDeniedException.class,
                () -> assessmentController.publishAssessment(
                        assessmentId, trainerId));

        verify(assessmentService, never())
                .publishAssessment(anyLong());
    }

    @Test
    void closeAssessment_shouldReturnClosedAssessment() {

        assessment.setStatus(AssessmentStatus.PUBLISHED);

        when(assessmentService.getAssessment(assessmentId))
                .thenReturn(assessment);

        when(assessmentService.closeAssessment(assessmentId))
                .thenAnswer(invocation -> {

                    assessment.setStatus(AssessmentStatus.CLOSED);

                    return assessment;
                });

        var response = assessmentController.closeAssessment(
                assessmentId, trainerId);

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());

        assertEquals(
                AssessmentStatus.CLOSED,
                response.getBody().status());

        verify(assessmentAccessService)
                .requireCourseManagementAccess(trainerId, courseId);
    }

    @Test
    void closeAssessment_shouldRejectUnauthorizedTrainer() {

        when(assessmentService.getAssessment(assessmentId))
                .thenReturn(assessment);

        doThrow(new AccessDeniedException("Access denied."))
                .when(assessmentAccessService)
                .requireCourseManagementAccess(trainerId, courseId);

        assertThrows(
                AccessDeniedException.class,
                () -> assessmentController.closeAssessment(
                        assessmentId, trainerId));

        verify(assessmentService, never())
                .closeAssessment(anyLong());
    }
}