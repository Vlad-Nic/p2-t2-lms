package com.revature.p2.team.lms.enrollment.model;

import jakarta.persistence.*;

import java.time.LocalDateTime;
import java.util.Objects;

@Entity
@Table(
        name = "attempt_answer",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uk_attempt_answer_question",
                        columnNames = {
                                "attempt_id", "question_id"
                        }
                )
        }
)
public class AttemptAnswer {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "attempt_id", nullable = false)
    private AssessmentAttempt attempt;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "question_id", nullable = false)
    private Question question;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "selected_option_id", nullable = false)
    private QuestionOption selectedOption;

    @Column(name = "awarded_points", nullable = false)
    private int awardedPoints;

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

    protected AttemptAnswer() {
    }

    public AttemptAnswer(
            AssessmentAttempt attempt,
            Question question,
            QuestionOption selectedOption) {

        this.attempt = Objects.requireNonNull(
                attempt, "Attempt is required.");

        this.question = Objects.requireNonNull(
                question, "Question is required.");

        this.selectedOption = Objects.requireNonNull(
                selectedOption, "Selected option is required.");

        if (!sameEntity(
                question,
                selectedOption.getQuestion(),
                question.getId(),
                selectedOption.getQuestion().getId())) {

            throw new IllegalArgumentException(
                    "Selected option does not belong "
                    + "to the specified question.");
        }

        if (!sameEntity(
                attempt.getAssessment(),
                question.getAssessment(),
                attempt.getAssessment().getId(),
                question.getAssessment().getId())) {

            throw new IllegalArgumentException(
                    "Question does not belong "
                    + "to the attempted assessment.");
        }

        this.awardedPoints = selectedOption.isCorrect()
                ? question.getPoints()
                : 0;
    }

    private static boolean sameEntity(
            Object first,
            Object second,
            Long firstId,
            Long secondId) {

        return first == second
                || (firstId != null
                    && firstId.equals(secondId));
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

    public AssessmentAttempt getAttempt() {
        return attempt;
    }

    public Question getQuestion() {
        return question;
    }

    public QuestionOption getSelectedOption() {
        return selectedOption;
    }

    public int getAwardedPoints() {
        return awardedPoints;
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