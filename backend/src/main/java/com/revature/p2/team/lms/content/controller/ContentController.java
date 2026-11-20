
package com.revature.p2.team.lms.content.controller;

import com.revature.p2.team.lms.content.domain.CourseModule;
import com.revature.p2.team.lms.content.domain.Lesson;
import com.revature.p2.team.lms.content.domain.LearningResource;

import com.revature.p2.team.lms.content.dto.ModuleResponse;
import com.revature.p2.team.lms.content.dto.LessonResponse;
import com.revature.p2.team.lms.content.dto.ResourceResponse;

import com.revature.p2.team.lms.content.service.ContentService;

import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;

import java.util.List;

import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/v1")
public class ContentController {

    private final ContentService contentService;

    // Constructor injection
    public ContentController(ContentService contentService) {
        this.contentService = contentService;
    }

    // --------------------------------------------------
    // GET COURSE CONTENT
    // --------------------------------------------------

    @GetMapping("/courses/{courseId}/content")
    public ResponseEntity<List<ModuleResponse>> getCourseContent(
        @PathVariable Long courseId
    ) {

        // Retrieve course modules through the service
        List<CourseModule> modules =
            contentService.getCourseContent(courseId);

        // Convert entities into response DTOs
        List<ModuleResponse> response = modules.stream()
            .map(this::convertToModuleResponse)
            .collect(Collectors.toList());

        return ResponseEntity.ok(response);
    }

    // --------------------------------------------------
    // ENTITY TO DTO CONVERSION
    // --------------------------------------------------

    private ModuleResponse convertToModuleResponse(
        CourseModule module
    ) {

        List<LessonResponse> lessons = module.getLessons()
            .stream()
            .map(this::convertToLessonResponse)
            .collect(Collectors.toList());

        return new ModuleResponse(
            module.getId(),
            module.getCourseId(),
            module.getTitle(),
            module.getDescription(),
            module.getPosition(),
            lessons
        );
    }

    private LessonResponse convertToLessonResponse(
        Lesson lesson
    ) {

        List<ResourceResponse> resources = lesson.getResources()
            .stream()
            .map(this::convertToResourceResponse)
            .collect(Collectors.toList());

        return new LessonResponse(
            lesson.getId(),
            lesson.getModule().getId(),
            lesson.getTitle(),
            lesson.getDescription(),
            lesson.getPosition(),
            lesson.isRequired(),
            resources
        );
    }

    private ResourceResponse convertToResourceResponse(
        LearningResource resource
    ) {

        return new ResourceResponse(
            resource.getId(),
            resource.getTitle(),
            resource.getDescription(),
            resource.getResourceType(),
            resource.getResourceUrl(),
            resource.getFileName(),
            resource.getMimeType(),
            resource.getDisplayOrder()
        );
    }
}
