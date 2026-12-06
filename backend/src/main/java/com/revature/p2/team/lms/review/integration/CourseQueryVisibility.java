package com.revature.p2.team.lms.review.integration;

import org.springframework.stereotype.Component;

import com.revature.p2.team.lms.course.service.CourseQueryService;

@Component
public class CourseQueryVisibility implements CourseVisibility {

    private final CourseQueryService courseQueryService;

    public CourseQueryVisibility(CourseQueryService courseQueryService) {
        this.courseQueryService = courseQueryService;
    }

    @Override
    public void requireVisible(Long courseId) {
        courseQueryService.getCourseDetails(courseId);
    }
}
