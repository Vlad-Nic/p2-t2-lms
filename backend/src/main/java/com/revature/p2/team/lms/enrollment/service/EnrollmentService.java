package com.revature.p2.team.lms.enrollment.service;

import com.revature.p2.team.lms.enrollment.model.Enrollment;
import com.revature.p2.team.lms.enrollment.repository.EnrollmentRepository;
import com.revature.p2.team.lms.enrollment.exception.DuplicateEnrollmentException;
import com.revature.p2.team.lms.common.exceptions.NotFoundException;
import com.revature.p2.team.lms.enrollment.enums.EnrollmentStatus;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.security.access.AccessDeniedException;

import java.util.List;
import java.util.Optional;

@Service
public class EnrollmentService {

        private final EnrollmentRepository enrollmentRepository;

        public EnrollmentService(EnrollmentRepository enrollmentRepository) {

                this.enrollmentRepository = enrollmentRepository;
        }

        @Transactional
        public Enrollment enroll(Long learnerId, Long courseId) {

                Optional<Enrollment> existingEnrollment = enrollmentRepository.findByLearnerIdAndCourseId(
                                learnerId, courseId);

                if (existingEnrollment.isPresent()) {

                        Enrollment enrollment = existingEnrollment.get();

                        if (enrollment.isActive()) {
                                throw new DuplicateEnrollmentException("Learner is already enrolled in this course.");
                        }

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

        @Transactional
        public void softDeleteEnrollment(
                        Long enrollmentId, Long learnerId) {

                Enrollment enrollment = getEnrollment(enrollmentId, learnerId);

                enrollment.setActive(false);
                enrollment.setStatus(EnrollmentStatus.CANCELLED);

                enrollmentRepository.save(enrollment);
        }
}
