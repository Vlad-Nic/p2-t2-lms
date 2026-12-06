package com.revature.p2.team.lms.course.controller;

import com.revature.p2.team.lms.course.dto.CategoryResponse;
import com.revature.p2.team.lms.course.dto.PageResponse;
import com.revature.p2.team.lms.course.service.CourseQueryService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

// Category list for the catalogue filter (Step 17). Any logged-in user.
@RestController
@RequestMapping("/api/v1/categories")
public class CategoryController {

    private final CourseQueryService queryService;

    public CategoryController(CourseQueryService queryService) {
        this.queryService = queryService;
    }

    // GET /api/v1/categories?page=0&size=100 -> active categories, A-Z.
    @GetMapping
    public PageResponse<CategoryResponse> listCategories(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return queryService.listCategories(page, size);
    }
}
