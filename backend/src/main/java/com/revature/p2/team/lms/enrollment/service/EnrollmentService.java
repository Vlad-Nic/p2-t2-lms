
package com.revature.p2.team.lms.enrollment.service;

import com.revature.p2.team.lms.enrollment.model.Enrollment;
import com.revature.p2.team.lms.enrollment.repository.EnrollmentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class EnrollmentService {

        private final EnrollmentRepository enrollmentRepository;

        public EnrollmentService(
                        EnrollmentRepository enrollmentRepository) {
                this.enrollmentRepository = enrollmentRepository;
        }

        @Transactional
        public Enrollment enroll(
                        Long learnerId,
                        Long courseId) {

                boolean alreadyEnrolled = enrollmentRepository
                                .existsByLearnerIdAndCourseId(
                                                learnerId,
                                                courseId);

                if (alreadyEnrolled) {
                        throw new IllegalStateException(
                                        "Learner is already enrolled in this course.");
                }

                Enrollment enrollment = new Enrollment(
                                learnerId,
                                courseId);

                return enrollmentRepository.save(enrollment);
        }

        @Transactional
        public void softDeleteEnrollment(Long enrollmentId) {

                Enrollment enrollment = enrollmentRepository
                                .findById(enrollmentId)
                                .orElseThrow(() -> new IllegalArgumentException(
                                                "Enrollment not found."));

                enrollment.setActive(false);

                enrollmentRepository.save(enrollment);
        }
}
