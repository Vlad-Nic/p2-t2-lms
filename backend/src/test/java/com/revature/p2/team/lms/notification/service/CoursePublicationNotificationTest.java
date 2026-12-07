package com.revature.p2.team.lms.notification.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.revature.p2.team.lms.common.exceptions.ConflictException;
import com.revature.p2.team.lms.course.enums.CourseStatus;
import com.revature.p2.team.lms.course.service.CourseService;
import com.revature.p2.team.lms.notification.repository.NotificationRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;

@SpringBootTest
@ActiveProfiles("test")
@Transactional
class CoursePublicationNotificationTest {

    @Autowired
    private CourseService courseService;

    @Autowired
    private JdbcTemplate jdbc;

    @Autowired
    private NotificationRepository notificationRepository;

    @Test
    void publishingNotifiesTheAssignedTrainerOnce() {
        Long trainerId = createTrainer("course-publish-trainer@example.test");
        Long otherTrainerId = createTrainer("course-publish-other@example.test");
        Long courseId = courseService.createDraft("Publishing test course", "Test description").getId();

        jdbc.update("INSERT INTO course_categories (name, is_active, created_at, created_by, modified_at, modified_by) "
                        + "VALUES (?, TRUE, CURRENT_TIMESTAMP, 'test', CURRENT_TIMESTAMP, 'test')",
                "Publication test category");
        Long categoryId = jdbc.queryForObject("SELECT id FROM course_categories WHERE name = ?",
                Long.class, "Publication test category");

        courseService.assignTrainer(courseId, trainerId);
        courseService.assignCategory(courseId, categoryId);
        courseService.addObjective(courseId, "Verify the course publication event");

        assertThat(courseService.publish(courseId).getStatus()).isEqualTo(CourseStatus.PUBLISHED);
        assertThatThrownBy(() -> courseService.publish(courseId))
                .isInstanceOf(ConflictException.class)
                .hasMessageContaining("Only a DRAFT course");

        assertThat(notificationRepository.findAllByRecipientIdAndActiveTrueOrderByCreatedAtDescIdDesc(trainerId))
                .singleElement()
                .satisfies(notification -> {
                    assertThat(notification.getTitle()).isEqualTo("Course published");
                    assertThat(notification.isRead()).isFalse();
                });
        assertThat(notificationRepository.findAllByRecipientIdAndActiveTrueOrderByCreatedAtDescIdDesc(otherTrainerId))
                .isEmpty();
    }

    private Long createTrainer(String email) {
        jdbc.update("INSERT INTO users (email, password_hash, first_name, last_name) VALUES (?, ?, ?, ?)",
                email, "test-password-hash", "Test", "Trainer");
        Long id = jdbc.queryForObject("SELECT id FROM users WHERE email = ?", Long.class, email);
        jdbc.update("INSERT INTO user_roles (user_id, role_id) SELECT ?, id FROM roles WHERE name = 'TRAINER'", id);
        return id;
    }
}
