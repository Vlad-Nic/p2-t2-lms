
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
            Long teamId,
            Long learnerId,
            Long courseId) {

        boolean alreadyEnrolled =
                enrollmentRepository
                        .existsByTeamIdAndLearnerIdAndCourseId(
                                teamId,
                                learnerId,
                                courseId
                        );

        if (alreadyEnrolled) {
            throw new IllegalStateException(
                    "Learner is already enrolled in this course."
            );
        }

        Enrollment enrollment = new Enrollment(
                teamId,
                learnerId,
                courseId
        );

        return enrollmentRepository.save(enrollment);
    }
}
