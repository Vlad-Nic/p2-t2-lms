package com.revature.p2.team.lms.enrollment.service;

import com.revature.p2.team.lms.enrollment.event.EnrollmentConfirmed;
import com.revature.p2.team.lms.enrollment.model.Enrollment;
import com.revature.p2.team.lms.enrollment.repository.EnrollmentRepository;
import com.revature.p2.team.lms.enrollment.exception.DuplicateEnrollmentException;
import com.revature.p2.team.lms.common.exceptions.NotFoundException;
import com.revature.p2.team.lms.enrollment.enums.EnrollmentStatus;

import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.security.access.AccessDeniedException;

import java.util.List;
import java.util.Optional;

@Service
public class EnrollmentService {

        private final EnrollmentRepository enrollmentRepository;
        private final ApplicationEventPublisher eventPublisher;

        public EnrollmentService(EnrollmentRepository enrollmentRepository,
                        ApplicationEventPublisher eventPublisher) {

                this.enrollmentRepository = enrollmentRepository;
                this.eventPublisher = eventPublisher;
        }

        @Transactional
        public Enrollment enroll(Long learnerId, Long courseId) {

                Optional<Enrollment> existingEnrollment = enrollmentRepository.findByLearnerIdAndCourseId(learnerId, courseId);

                if (existingEnrollment.isPresent()) {

                        Enrollment enrollment = existingEnrollment.get();

                        if (enrollment.isActive()) {
                                throw new DuplicateEnrollmentException("Learner is already enrolled in this course.");
                        }

                        enrollment.reactivate();

                        return saveAndPublishConfirmation(enrollment);
                }

                Enrollment enrollment = new Enrollment(learnerId, courseId);

                return saveAndPublishConfirmation(enrollment);
        }

        private Enrollment saveAndPublishConfirmation(Enrollment enrollment) {
                Enrollment saved = enrollmentRepository.save(enrollment);
                eventPublisher.publishEvent(new EnrollmentConfirmed(enrollment.getLearnerId()));
                return saved;
        }

        @Transactional(readOnly = true)
        public long countActiveEnrollments() {
                return enrollmentRepository.countByActiveTrue();
        }

        @Transactional(readOnly = true)
        public long countActiveCompletions() {
                return enrollmentRepository.countByActiveTrueAndStatus(EnrollmentStatus.COMPLETED);
        }

        @Transactional(readOnly = true)
        public List<Enrollment> getLearnerEnrollments(Long learnerId) {

                return enrollmentRepository
                                .findByLearnerIdAndActiveTrue(learnerId);
        }

        @Transactional(readOnly = true)
        public boolean isLearnerEnrolled(Long learnerId, Long courseId) {

                return enrollmentRepository
                                .findByLearnerIdAndCourseIdAndActiveTrue(learnerId, courseId)
                                .filter(enrollment -> enrollment.getStatus() != EnrollmentStatus.CANCELLED)
                                .isPresent();
        }

        @Transactional(readOnly = true)
        public Enrollment getEnrollment(
                        Long enrollmentId, Long learnerId) {

                Enrollment enrollment = enrollmentRepository
                                .findById(enrollmentId)
                                .orElseThrow(() -> new NotFoundException("Enrollment not found"));

                if (!enrollment.getLearnerId().equals(learnerId)) {
                        throw new AccessDeniedException("You do not own this enrollment.");
                }

                return enrollment;
        }

        @Transactional
        public void softDeleteEnrollment(
                        Long enrollmentId, Long learnerId) {

                Enrollment enrollment = getEnrollment(enrollmentId, learnerId);

                enrollment.cancel();

                enrollmentRepository.save(enrollment);
        }
}
