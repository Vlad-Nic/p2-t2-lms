package com.revature.p2.team.lms.review.model;

import com.revature.p2.team.lms.review.enums.ReviewModerationStatus;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import java.time.Instant;

@Entity
@Table(name = "review")
public class Review {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "enrolment_id", nullable = false, unique = true)
    private Long enrolmentId;

    @Column(name = "course_id", nullable = false)
    private Long courseId;

    @Column(name = "learner_id", nullable = false)
    private Long learnerId;

    @Column(nullable = false)
    private Integer rating;

    @Column(length = 2000)
    private String content;

    @Enumerated(EnumType.STRING)
    @Column(name = "moderation_status", nullable = false, length = 20)
    private ReviewModerationStatus moderationStatus = ReviewModerationStatus.WAITING;

    @Column(name = "created_by")
    private Long createdBy;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected Review() {
    }

    public Review(Long enrolmentId, Long courseId, Long learnerId, Integer rating, String content) {
        this.enrolmentId = enrolmentId;
        this.courseId = courseId;
        this.learnerId = learnerId;
        this.rating = rating;
        this.content = content;
        this.createdBy = learnerId;
    }

    @PrePersist
    protected void onCreate() {
        Instant now = Instant.now();
        createdAt = now;
        updatedAt = now;
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = Instant.now();
    }

    public void moderate(ReviewModerationStatus status) {
        this.moderationStatus = status;
    }

    public Long getId() {
        return id;
    }

    public Long getEnrolmentId() {
        return enrolmentId;
    }

    public Long getCourseId() {
        return courseId;
    }

    public Long getLearnerId() {
        return learnerId;
    }

    public Integer getRating() {
        return rating;
    }

    public String getContent() {
        return content;
    }

    public ReviewModerationStatus getModerationStatus() {
        return moderationStatus;
    }

    public Long getCreatedBy() {
        return createdBy;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }
}
