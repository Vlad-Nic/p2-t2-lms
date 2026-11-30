package com.revature.p2.team.lms.enrollment.model;

import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "question")
public class Question {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "assessment_id", nullable = false)
    private Assessment assessment;

    @Column(name = "question_text", nullable = false,
            columnDefinition = "TEXT")
    private String questionText;

    @Column(nullable = false)
    private int points = 1;

    @Column(name = "display_order", nullable = false)
    private int displayOrder;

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

    protected Question() {
    }

    public Question(
            Assessment assessment,
            String questionText,
            int displayOrder) {

        this.assessment = assessment;
        this.questionText = questionText;
        setDisplayOrder(displayOrder);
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

    public String getQuestionText() {
        return questionText;
    }

    public void setQuestionText(String questionText) {
        this.questionText = questionText;
    }

    public int getPoints() {
        return points;
    }

    public void setPoints(int points) {

        if (points <= 0) {
            throw new IllegalArgumentException(
                    "Question points must be greater than zero.");
        }

        this.points = points;
    }

    public int getDisplayOrder() {
        return displayOrder;
    }

    public void setDisplayOrder(int displayOrder) {

        if (displayOrder <= 0) {
            throw new IllegalArgumentException(
                    "Display order must be greater than zero.");
        }

        this.displayOrder = displayOrder;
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