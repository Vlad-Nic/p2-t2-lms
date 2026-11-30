
package com.revature.p2.team.lms.enrollment;

import com.revature.p2.team.lms.enrollment.enums.EnrollmentStatus;
import com.revature.p2.team.lms.enrollment.model.Enrollment;

import org.junit.jupiter.api.Test;

import java.time.LocalDateTime;

import static org.junit.jupiter.api.Assertions.*;

class EnrollmentTest {

    @Test
    void constructor_initializesNewEnrollment() {

        LocalDateTime before = LocalDateTime.now();

        Enrollment enrollment = new Enrollment(10L, 100L);

        LocalDateTime after = LocalDateTime.now();

        assertNull(enrollment.getId());

        assertEquals(10L, enrollment.getLearnerId());
        assertEquals(100L, enrollment.getCourseId());

        assertEquals(
                EnrollmentStatus.ACTIVE,
                enrollment.getStatus()
        );

        assertTrue(enrollment.isActive());

        LocalDateTime enrolledAt = enrollment.getEnrolledAt();

        assertTrue(
                !enrolledAt.isBefore(before)
                && !enrolledAt.isAfter(after)
        );
    }

    @Test
    void setStatus_updatesEnrollmentStatus() {

        Enrollment enrollment = new Enrollment(10L, 100L);

        enrollment.setStatus(EnrollmentStatus.COMPLETED);

        assertEquals(
                EnrollmentStatus.COMPLETED,
                enrollment.getStatus()
        );
    }

    @Test
    void setActive_supportsSoftDeletion() {

        Enrollment enrollment = new Enrollment(10L, 100L);

        assertTrue(enrollment.isActive());

        enrollment.setActive(false);

        assertFalse(enrollment.isActive());
    }

    @Test
    void constructor_initializesDefaultAuditUsers() {

        Enrollment enrollment = new Enrollment(10L, 100L);

        assertEquals("system", enrollment.getCreatedBy());
        assertEquals("system", enrollment.getModifiedBy());
    }

    @Test
    void setters_updateAuditUsers() {

        Enrollment enrollment = new Enrollment(10L, 100L);

        enrollment.setCreatedBy("creator");
        enrollment.setModifiedBy("modifier");

        assertEquals("creator", enrollment.getCreatedBy());
        assertEquals("modifier", enrollment.getModifiedBy());
    }
}
