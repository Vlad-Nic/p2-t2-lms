package com.revature.p2.team.lms.course.controller;

import com.revature.p2.team.lms.course.dto.CategoryRequest;
import com.revature.p2.team.lms.course.dto.CategoryResponse;
import com.revature.p2.team.lms.course.dto.PageResponse;
import com.revature.p2.team.lms.course.service.CategoryService;
import com.revature.p2.team.lms.course.service.CourseQueryService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

// Categories. Listing (Step 17) is for any logged-in user (catalogue filter).
// Creating, renaming and deleting (Step 19) is for admins only.
@RestController
@RequestMapping("/api/v1/categories")
public class CategoryController {

    private final CourseQueryService queryService;
    private final CategoryService categoryService;

    public CategoryController(CourseQueryService queryService, CategoryService categoryService) {
        this.queryService = queryService;
        this.categoryService = categoryService;
    }

    // GET /api/v1/categories?page=0&size=100 -> active categories, A-Z.
    @GetMapping
    public PageResponse<CategoryResponse> listCategories(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return queryService.listCategories(page, size);
    }

    // 201; 409 CATEGORY_EXISTS when the name is already used.
    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public CategoryResponse create(@Valid @RequestBody CategoryRequest request) {
        return categoryService.create(request.name(), request.description());
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/{categoryId}")
    public CategoryResponse update(@PathVariable Long categoryId, @Valid @RequestBody CategoryRequest request) {
        return categoryService.update(categoryId, request.name(), request.description());
    }

    // 204; 409 CATEGORY_IN_USE while an active course still uses it.
    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/{categoryId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void softDelete(@PathVariable Long categoryId) {
        categoryService.softDelete(categoryId);
    }
}
