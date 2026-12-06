package com.revature.p2.team.lms.course.controller;

import com.revature.p2.team.lms.course.dto.CourseResponse;
import com.revature.p2.team.lms.course.dto.CourseSummaryResponse;
import com.revature.p2.team.lms.course.dto.CreateCourseRequest;
import com.revature.p2.team.lms.course.dto.ObjectiveRequest;
import com.revature.p2.team.lms.course.dto.PageResponse;
import com.revature.p2.team.lms.course.dto.PrerequisiteRequest;
import com.revature.p2.team.lms.course.dto.TrainerRequest;
import com.revature.p2.team.lms.course.dto.UpdateCourseRequest;
import com.revature.p2.team.lms.course.service.CourseManagementService;
import com.revature.p2.team.lms.course.service.CourseQueryService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

// Course endpoints. The shared SecurityConfig requires a valid JWT for /api/v1/**.
//  - Reads (Step 17): any logged-in user. CourseQueryService hides drafts.
//  - Writes (Step 19): @PreAuthorize allows only TRAINER or ADMIN (others get
//    403); CourseManagementService then checks that a trainer owns the course.
// The controller only reads the request and returns DTOs: no rules here.
// @Valid turns a bad body (blank title, ...) into 400 VALIDATION_FAILED.
@RestController
@RequestMapping("/api/v1/courses")
public class CourseController {

    private static final String TRAINER_OR_ADMIN = "hasAnyRole('TRAINER', 'ADMIN')";

    private final CourseQueryService queryService;
    private final CourseManagementService managementService;

    public CourseController(CourseQueryService queryService, CourseManagementService managementService) {
        this.queryService = queryService;
        this.managementService = managementService;
    }

    // ---------- reads (Step 17) ----------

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

    // ---------- management (Step 19) ----------

    // GET /api/v1/courses/manage -> admin: all courses; trainer: their own. Any status.
    @PreAuthorize(TRAINER_OR_ADMIN)
    @GetMapping("/manage")
    public PageResponse<CourseSummaryResponse> listManageable(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return queryService.listManageable(page, size);
    }

    // POST /api/v1/courses -> 201 with the new DRAFT course.
    @PreAuthorize(TRAINER_OR_ADMIN)
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public CourseResponse create(@Valid @RequestBody CreateCourseRequest request) {
        return managementService.create(request);
    }

    @PreAuthorize(TRAINER_OR_ADMIN)
    @PutMapping("/{courseId}")
    public CourseResponse update(@PathVariable Long courseId, @Valid @RequestBody UpdateCourseRequest request) {
        return managementService.update(courseId, request);
    }

    // 409 COURSE_NOT_READY lists what is missing (category, trainer, objective).
    @PreAuthorize(TRAINER_OR_ADMIN)
    @PatchMapping("/{courseId}/publish")
    public CourseResponse publish(@PathVariable Long courseId) {
        return managementService.publish(courseId);
    }

    @PreAuthorize(TRAINER_OR_ADMIN)
    @PatchMapping("/{courseId}/archive")
    public CourseResponse archive(@PathVariable Long courseId) {
        return managementService.archive(courseId);
    }

    // 204 No Content. A PUBLISHED course must be archived first (409).
    @PreAuthorize(TRAINER_OR_ADMIN)
    @DeleteMapping("/{courseId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void softDelete(@PathVariable Long courseId) {
        managementService.softDelete(courseId);
    }

    @PreAuthorize(TRAINER_OR_ADMIN)
    @PostMapping("/{courseId}/objectives")
    @ResponseStatus(HttpStatus.CREATED)
    public CourseResponse addObjective(@PathVariable Long courseId, @Valid @RequestBody ObjectiveRequest request) {
        return managementService.addObjective(courseId, request.text());
    }

    @PreAuthorize(TRAINER_OR_ADMIN)
    @DeleteMapping("/{courseId}/objectives/{objectiveId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void removeObjective(@PathVariable Long courseId, @PathVariable Long objectiveId) {
        managementService.removeObjective(courseId, objectiveId);
    }

    @PreAuthorize(TRAINER_OR_ADMIN)
    @PostMapping("/{courseId}/prerequisites")
    @ResponseStatus(HttpStatus.CREATED)
    public CourseResponse addPrerequisite(@PathVariable Long courseId,
                                          @Valid @RequestBody PrerequisiteRequest request) {
        return managementService.addPrerequisite(courseId, request.prerequisiteId());
    }

    @PreAuthorize(TRAINER_OR_ADMIN)
    @DeleteMapping("/{courseId}/prerequisites/{prerequisiteId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void removePrerequisite(@PathVariable Long courseId, @PathVariable Long prerequisiteId) {
        managementService.removePrerequisite(courseId, prerequisiteId);
    }

    // Only an admin chooses or changes a course's trainer.
    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/{courseId}/trainer")
    public CourseResponse assignTrainer(@PathVariable Long courseId, @Valid @RequestBody TrainerRequest request) {
        return managementService.assignTrainer(courseId, request.trainerId());
    }
}
