
package com.revature.p2.team.lms.enrollment.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

import com.revature.p2.team.lms.enrollment.enums.EnrollmentStatus;

@Entity
@Table(
    name = "enrollment",
    uniqueConstraints = {
        @UniqueConstraint(
            name = "uk_enrollment_team_learner_course",
            columnNames = {
                "team_id",
                "learner_id",
                "course_id"
            }
        )
    }
)
public class Enrollment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "team_id", nullable = false)
    private Long teamId;

    @Column(name = "learner_id", nullable = false)
    private Long learnerId;

    @Column(name = "course_id", nullable = false)
    private Long courseId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private EnrollmentStatus status =
            EnrollmentStatus.ACTIVE;

    @Column(name = "enrolled_at", nullable = false)
    private LocalDateTime enrolledAt;

    protected Enrollment() {
        // Required by JPA
    }

    public Enrollment(
            Long teamId,
            Long learnerId,
            Long courseId) {

        this.teamId = teamId;
        this.learnerId = learnerId;
        this.courseId = courseId;
        this.status = EnrollmentStatus.ACTIVE;
        this.enrolledAt = LocalDateTime.now();
    }

    public Long getId() {
        return id;
    }

    public Long getTeamId() {
        return teamId;
    }

    public Long getLearnerId() {
        return learnerId;
    }

    public Long getCourseId() {
        return courseId;
    }

    public EnrollmentStatus getStatus() {
        return status;
    }

    public LocalDateTime getEnrolledAt() {
        return enrolledAt;
    }

    public void setStatus(EnrollmentStatus status) {
        this.status = status;
    }
}
