package com.revature.p2.team.lms.review.integration;

public interface CurrentUserProvider {

    Long currentUserId();

    boolean isAdmin();
}
