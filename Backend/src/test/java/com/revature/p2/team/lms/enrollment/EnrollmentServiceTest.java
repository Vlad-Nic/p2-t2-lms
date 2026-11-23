
package com.revature.p2.team.lms.enrollment;

import com.revature.p2.team.lms.enrollment.model.Enrollment;
import com.revature.p2.team.lms.enrollment.repository.EnrollmentRepository;
import com.revature.p2.team.lms.enrollment.service.EnrollmentService;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;

import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class EnrollmentServiceTest {

    @Mock
    private EnrollmentRepository enrollmentRepository;

    @InjectMocks
    private EnrollmentService enrollmentService;

    private Long teamId;
    private Long learnerId;
    private Long courseId;

    @BeforeEach
    void setUp() {
        teamId = 1L;
        learnerId = 10L;
        courseId = 100L;
    }

    @Test
    void enroll_shouldSaveEnrollment_whenNotAlreadyEnrolled() {

        when(enrollmentRepository
                .existsByTeamIdAndLearnerIdAndCourseId(
                        teamId, learnerId, courseId))
                .thenReturn(false);

        when(enrollmentRepository.save(any(Enrollment.class)))
                .thenAnswer(invocation ->
                        invocation.getArgument(0));

        Enrollment result = enrollmentService.enroll(
                teamId, learnerId, courseId);

        assertNotNull(result);
        assertEquals(teamId, result.getTeamId());
        assertEquals(learnerId, result.getLearnerId());
        assertEquals(courseId, result.getCourseId());

        verify(enrollmentRepository, times(1))
                .save(any(Enrollment.class));
    }

    @Test
    void enroll_shouldThrowException_whenAlreadyEnrolled() {

        when(enrollmentRepository
                .existsByTeamIdAndLearnerIdAndCourseId(
                        teamId, learnerId, courseId))
                .thenReturn(true);

        IllegalStateException exception =
                assertThrows(
                        IllegalStateException.class,
                        () -> enrollmentService.enroll(
                                teamId, learnerId, courseId)
                );

        assertEquals(
                "Learner is already enrolled in this course.",
                exception.getMessage()
        );

        verify(enrollmentRepository, never())
                .save(any(Enrollment.class));
    }
}
