package com.revature.p2.team.lms.enrollment;

import com.revature.p2.team.lms.enrollment.enums.AssessmentStatus;
import com.revature.p2.team.lms.enrollment.model.Assessment;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class AssessmentTest {

    @Test
    void constructor_shouldSetCourseIdAndTitle() {

        Assessment assessment =
                new Assessment(100L, "Java Fundamentals");

        assertEquals(100L, assessment.getCourseId());
        assertEquals(
                "Java Fundamentals",
                assessment.getTitle());
    }

    @Test
    void newAssessment_shouldHaveDraftStatus() {

        Assessment assessment =
                new Assessment(100L, "Java Fundamentals");

        assertEquals(
                AssessmentStatus.DRAFT,
                assessment.getStatus());
    }

    @Test
    void newAssessment_shouldBeActive() {

        Assessment assessment =
                new Assessment(100L, "Java Fundamentals");

        assertTrue(assessment.isActive());
    }

    @Test
    void newAssessment_shouldHaveDefaultPassingPercentage() {

        Assessment assessment =
                new Assessment(100L, "Java Fundamentals");

        assertEquals(
                70, assessment.getPassingPercentage());
    }

    @Test
    void setters_shouldUpdateAssessmentDetails() {

        Assessment assessment =
                new Assessment(100L, "Java Fundamentals");

        assessment.setTitle("Advanced Java");
        assessment.setDescription("Complete all questions.");
        assessment.setPassingPercentage(80);

        assertEquals(
                "Advanced Java", assessment.getTitle());

        assertEquals(
                "Complete all questions.",
                assessment.getDescription());

        assertEquals(
                80, assessment.getPassingPercentage());
    }

    @Test
    void setStatus_shouldUpdateAssessmentStatus() {

        Assessment assessment =
                new Assessment(100L, "Java Fundamentals");

        assessment.setStatus(AssessmentStatus.PUBLISHED);

        assertEquals(
                AssessmentStatus.PUBLISHED,
                assessment.getStatus());

        assessment.setStatus(AssessmentStatus.CLOSED);

        assertEquals(
                AssessmentStatus.CLOSED,
                assessment.getStatus());

        assertTrue(assessment.isActive());
    }

    @Test
    void setActive_shouldSupportSoftDeletion() {

        Assessment assessment =
                new Assessment(100L, "Java Fundamentals");

        assessment.setActive(false);

        assertFalse(assessment.isActive());
    }

    @Test
    void setPassingPercentage_shouldRejectNegativeValue() {

        Assessment assessment =
                new Assessment(100L, "Java Fundamentals");

        assertThrows(
                IllegalArgumentException.class,
                () -> assessment.setPassingPercentage(-1));
    }

    @Test
    void setPassingPercentage_shouldRejectValueAbove100() {

        Assessment assessment =
                new Assessment(100L, "Java Fundamentals");

        assertThrows(
                IllegalArgumentException.class,
                () -> assessment.setPassingPercentage(101));
    }
}