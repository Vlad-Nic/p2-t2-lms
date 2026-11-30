package com.revature.p2.team.lms.enrollment.model;

import jakarta.persistence.*;

import java.time.LocalDateTime;
import java.util.Objects;

@Entity
@Table(name = "assessment_attempt")
public class AssessmentAttempt {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "assessment_id", nullable = false)
    private Assessment assessment;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "enrollment_id", nullable = false)
    private Enrollment enrollment;

    @Column(nullable = false)
    private int score;

    @Column(name = "max_score", nullable = false)
    private int maxScore;

    @Column(nullable = false)
    private boolean passed;

    @Column(name = "submitted_at", nullable = false,
            updatable = false)
    private LocalDateTime submittedAt;

    @Column(name = "is_active", nullable = false)
    private boolean isActive = true;

    @Column(name = "created_at", nullable = false,
            updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "created_by", nullable = false,
            updatable = false, length = 100)
    private String createdBy = "system";

    @Column(name = "modified_at", nullable = false)
    private LocalDateTime modifiedAt;

    @Column(name = "modified_by", nullable = false,
            length = 100)
    private String modifiedBy = "system";

    protected AssessmentAttempt() {
    }

    public AssessmentAttempt(
            Assessment assessment,
            Enrollment enrollment,
            int score,
            int maxScore) {

        this.assessment = Objects.requireNonNull(
                assessment, "Assessment is required.");

        this.enrollment = Objects.requireNonNull(
                enrollment, "Enrollment is required.");

        if (!Objects.equals(
                assessment.getCourseId(),
                enrollment.getCourseId())) {

            throw new IllegalArgumentException(
                    "Assessment and enrollment must belong "
                    + "to the same course.");
        }

        if (maxScore <= 0) {
            throw new IllegalArgumentException(
                    "Maximum score must be greater than zero.");
        }

        if (score < 0 || score > maxScore) {
            throw new IllegalArgumentException(
                    "Score must be between zero "
                    + "and the maximum score.");
        }

        this.score = score;
        this.maxScore = maxScore;

        this.passed =
                (long) score * 100
                >= (long) maxScore
                * assessment.getPassingPercentage();

        this.submittedAt = LocalDateTime.now();
    }

    @PrePersist
    protected void onCreate() {

        LocalDateTime now = LocalDateTime.now();

        createdAt = now;
        modifiedAt = now;
    }

    @PreUpdate
    protected void onUpdate() {

        modifiedAt = LocalDateTime.now();
    }

    public Long getId() {
        return id;
    }

    public Assessment getAssessment() {
        return assessment;
    }

    public Enrollment getEnrollment() {
        return enrollment;
    }

    public int getScore() {
        return score;
    }

    public int getMaxScore() {
        return maxScore;
    }

    public boolean isPassed() {
        return passed;
    }

    public double getPercentage() {
        return (double) score / maxScore * 100;
    }

    public LocalDateTime getSubmittedAt() {
        return submittedAt;
    }

    public boolean isActive() {
        return isActive;
    }

    public void setActive(boolean active) {
        isActive = active;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public String getCreatedBy() {
        return createdBy;
    }

    public void setCreatedBy(String createdBy) {
        this.createdBy = createdBy;
    }

    public LocalDateTime getModifiedAt() {
        return modifiedAt;
    }

    public String getModifiedBy() {
        return modifiedBy;
    }

    public void setModifiedBy(String modifiedBy) {
        this.modifiedBy = modifiedBy;
    }
}