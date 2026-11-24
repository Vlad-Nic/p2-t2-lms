package com.revature.p2.team.lms.enrollment;

import com.revature.p2.team.lms.enrollment.enums.EnrollmentStatus;
import com.revature.p2.team.lms.enrollment.model.Enrollment;

import org.junit.jupiter.api.Test;

import java.time.LocalDateTime;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

class EnrollmentTest {

    @Test
    void constructor_initializesNewEnrollment() {
        LocalDateTime before = LocalDateTime.now();
        Enrollment enrollment = new Enrollment(1L, 10L, 100L);
        LocalDateTime after = LocalDateTime.now();

        assertNull(enrollment.getId());
        assertEquals(EnrollmentStatus.ACTIVE, enrollment.getStatus());
        LocalDateTime enrolledAt = enrollment.getEnrolledAt();
        assertTrue(!enrolledAt.isBefore(before) && !enrolledAt.isAfter(after));
    }

    @Test
    void setStatus_updatesEnrollmentStatus() {
        Enrollment enrollment = new Enrollment(1L, 10L, 100L);

        enrollment.setStatus(EnrollmentStatus.COMPLETED);

        assertEquals(EnrollmentStatus.COMPLETED, enrollment.getStatus());
    }
}
