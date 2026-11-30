package com.revature.p2.team.lms.review.integration;

import java.util.Optional;

import org.springframework.stereotype.Component;

@Component
public class StubEnrollmentLookup implements EnrollmentLookup {

    static final Long STUB_COURSE_ID = 1L;
    static final Long STUB_LEARNER_ID = 1L;

    @Override
    public Optional<EnrollmentSnapshot> findById(Long enrollmentId) {
        if (enrollmentId == null || enrollmentId <= 0) {
            return Optional.empty();
        }
        return Optional.of(new EnrollmentSnapshot(enrollmentId, STUB_COURSE_ID, STUB_LEARNER_ID, true));
    }
}
