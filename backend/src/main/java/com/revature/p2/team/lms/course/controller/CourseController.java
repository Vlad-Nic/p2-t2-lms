package com.revature.p2.team.lms.course.controller;

import com.revature.p2.team.lms.course.dto.CourseResponse;
import com.revature.p2.team.lms.course.dto.CourseSummaryResponse;
import com.revature.p2.team.lms.course.dto.PageResponse;
import com.revature.p2.team.lms.course.service.CourseQueryService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

// Course read endpoints (Step 17). Any logged-in user may call them; the
// shared SecurityConfig already requires a valid JWT for /api/v1/**.
// What each user may SEE (drafts, archived courses) is decided in CourseQueryService.
// The controller only reads the request and returns DTOs: no rules here.
@RestController
@RequestMapping("/api/v1/courses")
public class CourseController {

    private final CourseQueryService queryService;

    public CourseController(CourseQueryService queryService) {
        this.queryService = queryService;
    }

    // GET /api/v1/courses?query=java&categoryId=1&page=0&size=20
    // A non-numeric categoryId/page/size returns 400 from GlobalExceptionHandler.
    @GetMapping
    public PageResponse<CourseSummaryResponse> searchCatalogue(
            @RequestParam(required = false) String query,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return queryService.searchCatalogue(query, categoryId, page, size);
    }

    // GET /api/v1/courses/5 -> details, or 404 when missing or hidden from this user.
    @GetMapping("/{courseId}")
    public CourseResponse getCourse(@PathVariable Long courseId) {
        return queryService.getCourseDetails(courseId);
    }
}
