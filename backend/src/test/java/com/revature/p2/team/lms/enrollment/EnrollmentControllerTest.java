package com.revature.p2.team.lms.enrollment;

import com.revature.p2.team.lms.enrollment.controller.EnrollmentController;
import com.revature.p2.team.lms.enrollment.dto.EnrollmentResponse;
import com.revature.p2.team.lms.enrollment.exception.DuplicateEnrollmentException;
import com.revature.p2.team.lms.enrollment.model.Enrollment;
import com.revature.p2.team.lms.enrollment.service.EnrollmentService;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;

import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class EnrollmentControllerTest {

    @Mock
    private EnrollmentService enrollmentService;

    @InjectMocks
    private EnrollmentController enrollmentController;

    private Long learnerId;
    private Long courseId;
    private Long enrollmentId;
    private Enrollment enrollment;

    @BeforeEach
    void setUp() {
        learnerId = 10L;
        courseId = 100L;
        enrollmentId = 1L;

        enrollment = new Enrollment(learnerId, courseId);
    }

    @Test
    void enroll_shouldReturnCreated() {

        when(enrollmentService.enroll(
                learnerId, courseId))
                .thenReturn(enrollment);

        ResponseEntity<EnrollmentResponse> response =
                enrollmentController.enroll(courseId, learnerId);

        assertEquals(
                HttpStatus.CREATED,
                response.getStatusCode());

        assertNotNull(response.getBody());

        assertEquals(
                learnerId,
                response.getBody().learnerId());

        assertEquals(
                courseId,
                response.getBody().courseId());

        verify(enrollmentService)
                .enroll(learnerId, courseId);
    }

    @Test
    void enroll_shouldPropagateDuplicateException() {

        when(enrollmentService.enroll(learnerId, courseId))
                .thenThrow(
                        new DuplicateEnrollmentException(
                                "Learner is already enrolled."));

        assertThrows(
                DuplicateEnrollmentException.class,
                () -> enrollmentController.enroll(courseId, learnerId));
    }

    @Test
    void getLearnerEnrollments_shouldReturnOk() {

        when(enrollmentService
                .getLearnerEnrollments(learnerId))
                .thenReturn(List.of(enrollment));

        ResponseEntity<List<EnrollmentResponse>> response =
                enrollmentController
                        .getLearnerEnrollments(learnerId);

        assertEquals(
                HttpStatus.OK,
                response.getStatusCode());

        assertNotNull(response.getBody());
        assertEquals(1, response.getBody().size());

        assertEquals(
                courseId,
                response.getBody().get(0).courseId());
    }

    @Test
    void getLearnerEnrollments_shouldReturnEmptyList() {

        when(enrollmentService
                .getLearnerEnrollments(learnerId))
                .thenReturn(List.of());

        ResponseEntity<List<EnrollmentResponse>> response =
                enrollmentController
                        .getLearnerEnrollments(learnerId);

        assertEquals(
                HttpStatus.OK,
                response.getStatusCode());

        assertNotNull(response.getBody());
        assertTrue(response.getBody().isEmpty());
    }

    @Test
    void getEnrollment_shouldReturnOk() {

        when(enrollmentService.getEnrollment(enrollmentId, learnerId))
                .thenReturn(enrollment);

        ResponseEntity<EnrollmentResponse> response =
                enrollmentController.getEnrollment(enrollmentId, learnerId);

        assertEquals(
                HttpStatus.OK,
                response.getStatusCode());

        assertNotNull(response.getBody());

        assertEquals(
                learnerId,
                response.getBody().learnerId());
    }

    @Test
    void getEnrollment_shouldPropagateAccessDenied() {

        when(enrollmentService.getEnrollment(enrollmentId, learnerId))
                .thenThrow(
                        new AccessDeniedException(
                                "Access denied."));

        assertThrows(
                AccessDeniedException.class,
                () -> enrollmentController.getEnrollment(enrollmentId, learnerId));
    }

    @Test
    void deleteEnrollment_shouldReturnNoContent() {

        ResponseEntity<Void> response =
                enrollmentController.deleteEnrollment(enrollmentId, learnerId);

        assertEquals(
                HttpStatus.NO_CONTENT,
                response.getStatusCode());

        verify(enrollmentService)
                .softDeleteEnrollment(enrollmentId, learnerId);
    }

    @Test
    void enroll_shouldDenyAccess_whenIdentityMissing() {

        assertThrows(
                AccessDeniedException.class,
                () -> enrollmentController.enroll(courseId, null));

        verifyNoInteractions(enrollmentService);
    }
}