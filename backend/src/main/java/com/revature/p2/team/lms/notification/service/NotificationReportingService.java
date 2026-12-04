package com.revature.p2.team.lms.notification.service;

import com.revature.p2.team.lms.common.exceptions.NotFoundException;
import com.revature.p2.team.lms.common.security.AuthenticatedUser;
import com.revature.p2.team.lms.common.security.CurrentUser;
import com.revature.p2.team.lms.course.service.CourseStatistics;
import com.revature.p2.team.lms.enrollment.event.EnrollmentConfirmed;
import com.revature.p2.team.lms.enrollment.service.EnrollmentService;
import com.revature.p2.team.lms.identity.service.IdentityService;
import com.revature.p2.team.lms.notification.dto.AdminReportSummary;
import com.revature.p2.team.lms.notification.dto.NotificationResponse;
import com.revature.p2.team.lms.notification.model.Notification;
import com.revature.p2.team.lms.notification.repository.NotificationRepository;
import java.util.List;
import java.util.Optional;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.event.EventListener;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class NotificationReportingService {

    private static final Logger LOGGER = LoggerFactory.getLogger(NotificationReportingService.class);

    private final NotificationRepository repository;
    private final CurrentUser currentUser;
    private final IdentityService identityService;
    private final EnrollmentService enrollmentService;
    private final Optional<CourseStatistics> courseStatistics;

    public NotificationReportingService(
            NotificationRepository repository,
            CurrentUser currentUser,
            IdentityService identityService,
            EnrollmentService enrollmentService,
            Optional<CourseStatistics> courseStatistics) {
        this.repository = repository;
        this.currentUser = currentUser;
        this.identityService = identityService;
        this.enrollmentService = enrollmentService;
        this.courseStatistics = courseStatistics;
    }

    @Transactional(readOnly = true)
    public AdminReportSummary getAdminSummary() {
        AuthenticatedUser admin = currentUser.require();
        if (!admin.isAdmin()) {
            throw new AccessDeniedException("Administrator access is required.");
        }

        // The catalog module supplies this counter when its schema is available.
        long totalCourses = courseStatistics.map(CourseStatistics::countActiveCourses).orElse(0L);
        AdminReportSummary summary = new AdminReportSummary(
                identityService.countActiveUsers(),
                totalCourses,
                enrollmentService.countActiveEnrollments(),
                enrollmentService.countActiveCompletions());
        LOGGER.debug("Generated report summary for administrator {}", admin.id());
        return summary;
    }

    @EventListener
    public void onEnrollmentConfirmed(EnrollmentConfirmed event) {
        repository.save(new Notification(event.learnerId(), "Enrolment confirmed"));
        LOGGER.debug("Created enrolment notification for learner {}", event.learnerId());
    }

    @Transactional(readOnly = true)
    public List<NotificationResponse> listMine() {
        return repository.findAllByRecipientIdAndActiveTrueOrderByCreatedAtDescIdDesc(currentUser.id())
                .stream()
                .map(notification -> new NotificationResponse(
                        notification.getId(), notification.getTitle(), notification.isRead()))
                .toList();
    }

    @Transactional
    public void markRead(Long id) {
        Long recipientId = currentUser.id();
        Notification notification = repository.findByIdAndRecipientIdAndActiveTrue(id, recipientId)
                .orElseThrow(() -> new NotFoundException("Notification not found"));

        if (!notification.isRead()) {
            notification.markRead();
            notification.setModifiedBy(recipientId.toString());
            LOGGER.debug("Marked notification {} as read", id);
        }
    }
}
