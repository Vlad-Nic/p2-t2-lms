package com.revature.p2.team.lms.review.integration;

import org.springframework.stereotype.Component;

@Component
public class StubCurrentUserProvider implements CurrentUserProvider {

    @Override
    public Long currentUserId() {
        return StubEnrollmentLookup.STUB_LEARNER_ID;
    }

    @Override
    public boolean isAdmin() {
        return false;
    }
}
