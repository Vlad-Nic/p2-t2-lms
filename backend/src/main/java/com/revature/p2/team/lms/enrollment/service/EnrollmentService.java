package com.revature.p2.team.lms.enrollment.service;

import com.revature.p2.team.lms.common.security.RoleName;
import com.revature.p2.team.lms.identity.service.IdentityService;
import com.revature.p2.team.lms.common.exceptions.NotFoundException;
import com.revature.p2.team.lms.enrollment.model.Enrollment;
import com.revature.p2.team.lms.enrollment.repository.EnrollmentRepository;
import com.revature.p2.team.lms.enrollment.exception.DuplicateEnrollmentException;
import com.revature.p2.team.lms.enrollment.enums.EnrollmentStatus;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.security.access.AccessDeniedException;

import java.util.List;
import java.util.Optional;

@Service
public class EnrollmentService {

        private final EnrollmentRepository enrollmentRepository;
        private final IdentityService identityService;

        public EnrollmentService(
                        EnrollmentRepository enrollmentRepository,
                        IdentityService identityService) {

                this.enrollmentRepository = enrollmentRepository;
                this.identityService = identityService;
        }

        @Transactional
        public Enrollment enroll(Long learnerId, Long courseId) {

                requireActiveLearner(learnerId);

                // Include inactive rows so re-enrollment can reuse the unique learner/course record.
                Optional<Enrollment> existingEnrollment = enrollmentRepository.findByLearnerIdAndCourseId(learnerId,
                                courseId);

                if (existingEnrollment.isPresent()) {

                        Enrollment enrollment = existingEnrollment.get();

                        if (enrollment.isActive()) {

                                throw new DuplicateEnrollmentException("Learner is already enrolled in this course.");
                        }

                        // Reactivation keeps the original enrollment ID and enrollment date.
                        enrollment.setActive(true);
                        enrollment.setStatus(EnrollmentStatus.ACTIVE);

                        return enrollmentRepository.save(enrollment);
                }

                Enrollment enrollment = new Enrollment(learnerId, courseId);

                return enrollmentRepository.save(enrollment);
        }

        @Transactional(readOnly = true)
        public List<Enrollment> getLearnerEnrollments(Long learnerId) {

                return enrollmentRepository
                                .findByLearnerIdAndIsActiveTrue(learnerId);
        }

        @Transactional(readOnly = true)
        public boolean isLearnerEnrolled(Long learnerId, Long courseId) {

                return enrollmentRepository
                                .findByLearnerIdAndCourseIdAndIsActiveTrue(learnerId, courseId)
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

        @Transactional(readOnly = true)
        public Enrollment requireActiveEnrollment(
                        Long learnerId,
                        Long courseId) {

                Enrollment enrollment = enrollmentRepository
                                .findByLearnerIdAndCourseIdAndIsActiveTrue(learnerId, courseId)
                                .orElseThrow(() -> new AccessDeniedException("An active course enrollment is required."));

                if (enrollment.getStatus() == EnrollmentStatus.CANCELLED) {

                        throw new AccessDeniedException("An active course enrollment is required.");
                }

                return enrollment;
        }

        @Transactional
        public void softDeleteEnrollment(
                        Long enrollmentId, Long learnerId) {

                Enrollment enrollment = getEnrollment(enrollmentId, learnerId);

                // Keep the row available to assessment attempts while removing it from active enrollments.
                enrollment.setActive(false);
                enrollment.setStatus(EnrollmentStatus.CANCELLED);

                enrollmentRepository.save(enrollment);
        }

        private void requireActiveLearner(Long learnerId) {

                if (learnerId == null) {

                        throw new AccessDeniedException("Authenticated learner is required.");
                }

                if (!identityService.isActiveUserWithRole(learnerId, RoleName.LEARNER)) {

                        throw new AccessDeniedException("An active learner account is required.");
                }
        }
}
