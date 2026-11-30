package com.revature.p2.team.lms.enrollment;

import com.revature.p2.team.lms.enrollment.model.Assessment;
import com.revature.p2.team.lms.enrollment.model.AssessmentAttempt;
import com.revature.p2.team.lms.enrollment.model.Enrollment;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class AssessmentAttemptTest {

    private final Assessment assessment =
            new Assessment(100L, "Java Fundamentals");

    private final Enrollment enrollment =
            new Enrollment(10L, 100L);

    @Test
    void constructor_shouldSetAttemptFields() {

        AssessmentAttempt attempt =
                new AssessmentAttempt(
                        assessment, enrollment, 8, 10);

        assertSame(assessment, attempt.getAssessment());
        assertSame(enrollment, attempt.getEnrollment());

        assertEquals(8, attempt.getScore());
        assertEquals(10, attempt.getMaxScore());
    }

    @Test
    void constructor_shouldMarkAttemptAsPassed() {

        AssessmentAttempt attempt =
                new AssessmentAttempt(
                        assessment, enrollment, 8, 10);

        assertTrue(attempt.isPassed());
    }

    @Test
    void constructor_shouldMarkAttemptAsFailed() {

        AssessmentAttempt attempt =
                new AssessmentAttempt(
                        assessment, enrollment, 6, 10);

        assertFalse(attempt.isPassed());
    }

    @Test
    void constructor_shouldPassAtExactThreshold() {

        AssessmentAttempt attempt =
                new AssessmentAttempt(
                        assessment, enrollment, 7, 10);

        assertTrue(attempt.isPassed());
    }

    @Test
    void constructor_shouldUseCustomPassingPercentage() {

        assessment.setPassingPercentage(90);

        AssessmentAttempt attempt =
                new AssessmentAttempt(
                        assessment, enrollment, 8, 10);

        assertFalse(attempt.isPassed());
    }

    @Test
    void constructor_shouldRejectNegativeScore() {

        assertThrows(
                IllegalArgumentException.class,
                () -> new AssessmentAttempt(
                        assessment, enrollment, -1, 10));
    }

    @Test
    void constructor_shouldRejectScoreAboveMaximum() {

        assertThrows(
                IllegalArgumentException.class,
                () -> new AssessmentAttempt(
                        assessment, enrollment, 11, 10));
    }

    @Test
    void constructor_shouldRejectZeroMaximumScore() {

        assertThrows(
                IllegalArgumentException.class,
                () -> new AssessmentAttempt(
                        assessment, enrollment, 0, 0));
    }

    @Test
    void constructor_shouldRejectNegativeMaximumScore() {

        assertThrows(
                IllegalArgumentException.class,
                () -> new AssessmentAttempt(
                        assessment, enrollment, 0, -1));
    }

    @Test
    void getPercentage_shouldCalculatePercentage() {

        AssessmentAttempt attempt =
                new AssessmentAttempt(
                        assessment, enrollment, 3, 4);

        assertEquals(
                75.0, attempt.getPercentage(), 0.001);
    }

    @Test
    void newAttempt_shouldBeActive() {

        AssessmentAttempt attempt =
                new AssessmentAttempt(
                        assessment, enrollment, 8, 10);

        assertTrue(attempt.isActive());
    }

    @Test
    void setActive_shouldSupportSoftDeletion() {

        AssessmentAttempt attempt =
                new AssessmentAttempt(
                        assessment, enrollment, 8, 10);

        attempt.setActive(false);

        assertFalse(attempt.isActive());
    }

    @Test
    void newAttempt_shouldHaveSubmissionTimestamp() {

        AssessmentAttempt attempt =
                new AssessmentAttempt(
                        assessment, enrollment, 8, 10);

        assertNotNull(attempt.getSubmittedAt());
    }

    @Test
    void constructor_shouldRejectMismatchedCourse() {

        Enrollment otherEnrollment =
                new Enrollment(10L, 200L);

        assertThrows(
                IllegalArgumentException.class,
                () -> new AssessmentAttempt(
                        assessment, otherEnrollment, 8, 10));
    }

    @Test
    void constructor_shouldRejectNullAssessment() {

        assertThrows(
                NullPointerException.class,
                () -> new AssessmentAttempt(
                        null, enrollment, 8, 10));
    }

    @Test
    void constructor_shouldRejectNullEnrollment() {

        assertThrows(
                NullPointerException.class,
                () -> new AssessmentAttempt(
                        assessment, null, 8, 10));
    }
}