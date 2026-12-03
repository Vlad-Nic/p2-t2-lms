package com.revature.p2.team.lms.notification.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

import com.revature.p2.team.lms.enrollment.exception.DuplicateEnrollmentException;
import com.revature.p2.team.lms.enrollment.model.Enrollment;
import com.revature.p2.team.lms.enrollment.repository.EnrollmentRepository;
import com.revature.p2.team.lms.enrollment.service.EnrollmentService;
import com.revature.p2.team.lms.notification.repository.NotificationRepository;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.transaction.annotation.Transactional;

@SpringBootTest
@ActiveProfiles("test")
@Transactional
class EnrollmentNotificationTest {

    private static final Long COURSE_ID = 1L;
    private static final String EMAIL = "m6-enrolment-notification@example.test";

    @MockitoBean
    private EnrollmentRepository enrollmentRepository;

    @Autowired
    private EnrollmentService enrollmentService;

    @Autowired
    private NotificationRepository notificationRepository;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    private Long learnerId;

@BeforeEach
void insertLearner() {

    jdbcTemplate.update(
            "INSERT INTO users (email, password_hash, first_name, last_name) VALUES (?, ?, ?, ?)",
            EMAIL, "test-password-hash", "Test", "Learner");

    learnerId = jdbcTemplate.queryForObject(
            "SELECT id FROM users WHERE email = ?",
            Long.class,
            EMAIL);

    Long learnerRoleId = jdbcTemplate.queryForObject(
            "SELECT id FROM roles WHERE name = ?",
            Long.class,
            "LEARNER");

    jdbcTemplate.update(
            "INSERT INTO user_roles (user_id, role_id) VALUES (?, ?)",
            learnerId,
            learnerRoleId);
}

    @Test
    void successfulEnrollmentCreatesAnUnreadNotificationForTheLearner() {
        when(enrollmentRepository.findByLearnerIdAndCourseId(learnerId, COURSE_ID))
                .thenReturn(Optional.empty());
        when(enrollmentRepository.save(any(Enrollment.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        enrollmentService.enroll(learnerId, COURSE_ID);

        assertThat(notificationRepository.findAllByRecipientIdAndActiveTrueOrderByCreatedAtDescIdDesc(learnerId))
                .singleElement()
                .satisfies(notification -> {
                    assertThat(notification.getTitle()).isEqualTo("Enrolment confirmed");
                    assertThat(notification.isRead()).isFalse();
                });
    }

    @Test
    void duplicateEnrollmentCreatesNoNotification() {
        when(enrollmentRepository.findByLearnerIdAndCourseId(learnerId, COURSE_ID))
                .thenReturn(Optional.of(new Enrollment(learnerId, COURSE_ID)));

        assertThatThrownBy(() -> enrollmentService.enroll(learnerId, COURSE_ID))
                .isInstanceOf(DuplicateEnrollmentException.class);

        assertThat(notificationRepository.findAllByRecipientIdAndActiveTrueOrderByCreatedAtDescIdDesc(learnerId))
                .isEmpty();
    }
}
