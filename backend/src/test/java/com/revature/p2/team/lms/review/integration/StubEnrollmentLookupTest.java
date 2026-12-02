package com.revature.p2.team.lms.review.integration;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

class StubEnrollmentLookupTest {

    private final StubEnrollmentLookup lookup = new StubEnrollmentLookup();

    @Test
    void returnsCompletedEnrollmentForPositiveId() {
        EnrollmentSnapshot enrollment = lookup.findById(7L).orElseThrow();

        assertThat(enrollment.enrollmentId()).isEqualTo(7L);
        assertThat(enrollment.courseId()).isEqualTo(StubEnrollmentLookup.STUB_COURSE_ID);
        assertThat(enrollment.learnerId()).isEqualTo(StubEnrollmentLookup.STUB_LEARNER_ID);
        assertThat(enrollment.completed()).isTrue();
    }

    @Test
    void returnsEmptyForMissingOrInvalidId() {
        assertThat(lookup.findById(null)).isEmpty();
        assertThat(lookup.findById(0L)).isEmpty();
        assertThat(lookup.findById(-1L)).isEmpty();
    }
}
