package com.revature.p2.team.lms.review.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.revature.p2.team.lms.review.enums.ReviewModerationStatus;
import com.revature.p2.team.lms.review.model.Review;

public interface ReviewRepository extends JpaRepository<Review, Long> {
    // duplicate check: one review per enrollment
    boolean existsByEnrollmentId(Long enrollmentId);

    // course page: active reviews for a course with a given status, newest first
    List<Review> findAllByCourseIdAndModerationStatusAndActiveTrueOrderByCreatedAtDesc(Long courseId, ReviewModerationStatus moderationStatus);

    // moderation queue: active reviews with a given status across all courses, oldest first
    List<Review> findAllByModerationStatusAndActiveTrueOrderByCreatedAtAsc(ReviewModerationStatus moderationStatus);

    // review count: active reviews for a course with a given status
    long countByCourseIdAndModerationStatusAndActiveTrue(Long courseId, ReviewModerationStatus moderationStatus);
}

