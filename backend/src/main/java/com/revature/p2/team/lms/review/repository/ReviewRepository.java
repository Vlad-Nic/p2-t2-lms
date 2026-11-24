package com.revature.p2.team.lms.review.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.revature.p2.team.lms.review.enums.ReviewModerationStatus;
import com.revature.p2.team.lms.review.model.Review;

public interface ReviewRepository extends JpaRepository<Review, Long> {
    boolean existsByEnrollmentId(Long enrollmentId);
    //duplicate check for enrollmentId to ensure a learner can only submit one review per course
    List<Review> findAllByCourseIdAndModerationStatusOrderByCreatedAtDesc(Long courseId, ReviewModerationStatus moderationStatus);
    // course page review
    List<Review> findAllByModerationStatusOrderByCreatedAtAsc(ReviewModerationStatus moderationStatus);
    //moderation queue
    long countByCourseIdAndModerationStatus(Long courseId, ReviewModerationStatus moderationStatus);
    //review count for course page
}

