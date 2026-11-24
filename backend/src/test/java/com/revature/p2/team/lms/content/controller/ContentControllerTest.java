package com.revature.p2.team.lms.content.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.revature.p2.team.lms.content.domain.CourseModule;
import com.revature.p2.team.lms.content.domain.Lesson;
import com.revature.p2.team.lms.content.dto.CreateLessonRequest;
import com.revature.p2.team.lms.content.dto.CreateModuleRequest;
import com.revature.p2.team.lms.content.dto.ProgressRequest;
import com.revature.p2.team.lms.content.dto.ReorderModulesRequest;
import com.revature.p2.team.lms.content.exception.ContentExceptionHandler;
import com.revature.p2.team.lms.content.exception.InvalidOperationException;
import com.revature.p2.team.lms.content.exception.ResourceNotFoundException;
import com.revature.p2.team.lms.content.service.ContentService;
import com.revature.p2.team.lms.content.dto.CourseProgressResponse;
import com.revature.p2.team.lms.content.dto.ProgressResponse;
import com.revature.p2.team.lms.content.domain.ProgressStatus;
import java.util.List;

import org.junit.jupiter.api.Test;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.util.Collections;
import java.util.List;

import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(ContentController.class)
@AutoConfigureMockMvc(addFilters = false)
@Import(ContentExceptionHandler.class)

class ContentControllerTest {

    @Autowired
    private MockMvc mockMvc;

    private final ObjectMapper objectMapper = new ObjectMapper();

    @MockitoBean
    private ContentService contentService;

    // ---------------------------------------------
    // GET COURSE CONTENT
    // ---------------------------------------------

    @Test
    void retrieveCourseContentSuccessfully() throws Exception {

        when(contentService.getCourseContent(1L))
            .thenReturn(Collections.emptyList());

        mockMvc.perform(
                get("/api/v1/courses/1/content")
                    .contentType(MediaType.APPLICATION_JSON)
            )
            .andExpect(status().isOk())
            .andExpect(content().contentTypeCompatibleWith(
                MediaType.APPLICATION_JSON
            ))
            .andExpect(jsonPath("$").isArray())
            .andExpect(jsonPath("$.length()").value(0));

        verify(contentService).getCourseContent(1L);
    }

    @Test
    void retrieveCourseContentWithInvalidId() throws Exception {

        mockMvc.perform(
                get("/api/v1/courses/invalid/content")
                    .contentType(MediaType.APPLICATION_JSON)
            )
            .andExpect(status().isBadRequest());

        verifyNoInteractions(contentService);
    }

    // ---------------------------------------------
    // CREATE MODULE
    // ---------------------------------------------

    @Test
    void createModuleSuccessfully() throws Exception {

        CreateModuleRequest request = new CreateModuleRequest();
        request.setTitle("Module 1");
        request.setDescription("Intro module");
        request.setCreatedBy(99L);

        CourseModule module = new CourseModule(
            1L,
            "Module 1",
            "Intro module",
            1,
            99L
        );

        when(contentService.createModule(
            1L,
            "Module 1",
            "Intro module",
            99L
        )).thenReturn(module);

        mockMvc.perform(
                post("/api/v1/courses/1/modules")
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(objectMapper.writeValueAsString(request))
            )
            .andExpect(status().isCreated())
            .andExpect(content().contentTypeCompatibleWith(
                MediaType.APPLICATION_JSON
            ))
            .andExpect(jsonPath("$.courseId").value(1))
            .andExpect(jsonPath("$.title").value("Module 1"))
            .andExpect(jsonPath("$.description").value("Intro module"))
            .andExpect(jsonPath("$.position").value(1));

        verify(contentService).createModule(
            1L,
            "Module 1",
            "Intro module",
            99L
        );
    }

    @Test
    void createModuleWithInvalidRequestReturnsBadRequest() throws Exception {

        CreateModuleRequest request = new CreateModuleRequest();
        request.setTitle("");
        request.setDescription("Intro module");
        request.setCreatedBy(null);

        mockMvc.perform(
                post("/api/v1/courses/1/modules")
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(objectMapper.writeValueAsString(request))
            )
            .andExpect(status().isBadRequest());

        verifyNoInteractions(contentService);
    }

    @Test
    void createModuleForMissingCourseReturnsNotFound() throws Exception {

        CreateModuleRequest request = new CreateModuleRequest();
        request.setTitle("Module 1");
        request.setDescription("Intro module");
        request.setCreatedBy(99L);

        when(contentService.createModule(
            1L,
            "Module 1",
            "Intro module",
            99L
        )).thenThrow(new ResourceNotFoundException("Course not found: 1"));

        mockMvc.perform(
                post("/api/v1/courses/1/modules")
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(objectMapper.writeValueAsString(request))
            )
            .andExpect(status().isNotFound());

        verify(contentService).createModule(
            1L,
            "Module 1",
            "Intro module",
            99L
        );
    }

    // ---------------------------------------------
    // REORDER MODULES
    // ---------------------------------------------

    @Test
    void reorderModulesWithInvalidOrderingReturnsBadRequest() throws Exception {

        ReorderModulesRequest request = new ReorderModulesRequest();
        request.setOrderedModuleIds(List.of(10L, 20L));

        when(contentService.reorderModules(1L, List.of(10L, 20L)))
            .thenThrow(new InvalidOperationException(
                "Invalid module IDs or duplicate module IDs."
            ));

        mockMvc.perform(
                put("/api/v1/courses/1/modules/reorder")
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(objectMapper.writeValueAsString(request))
            )
            .andExpect(status().isBadRequest());

        verify(contentService).reorderModules(1L, List.of(10L, 20L));
    }

    @Test
    void reorderModulesWithEmptyListReturnsBadRequest() throws Exception {

        ReorderModulesRequest request = new ReorderModulesRequest();
        request.setOrderedModuleIds(Collections.emptyList());

        mockMvc.perform(
                put("/api/v1/courses/1/modules/reorder")
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(objectMapper.writeValueAsString(request))
            )
            .andExpect(status().isBadRequest());

        verifyNoInteractions(contentService);
    }

    // ---------------------------------------------
    // ADD LESSON
    // ---------------------------------------------

    @Test
    void addLessonSuccessfully() throws Exception {

        CreateLessonRequest request = new CreateLessonRequest();
        request.setTitle("Lesson 1");
        request.setDescription("Lesson intro");
        request.setRequired(true);
        request.setCreatedBy(88L);

        CourseModule module = new CourseModule(
            1L,
            "Module 1",
            "Module desc",
            1,
            77L
        );

        Lesson lesson = new Lesson(
            module,
            "Lesson 1",
            "Lesson intro",
            1,
            true,
            88L
        );

        when(contentService.addLesson(
            5L,
            "Lesson 1",
            "Lesson intro",
            true,
            88L
        )).thenReturn(lesson);

        mockMvc.perform(
                post("/api/v1/modules/5/lessons")
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(objectMapper.writeValueAsString(request))
            )
            .andExpect(status().isCreated())
            .andExpect(content().contentTypeCompatibleWith(
                MediaType.APPLICATION_JSON
            ))
            .andExpect(jsonPath("$.title").value("Lesson 1"))
            .andExpect(jsonPath("$.description").value("Lesson intro"))
            .andExpect(jsonPath("$.position").value(1))
            .andExpect(jsonPath("$.required").value(true));

        verify(contentService).addLesson(
            5L,
            "Lesson 1",
            "Lesson intro",
            true,
            88L
        );
    }

    @Test
    void addLessonWithInvalidRequestReturnsBadRequest() throws Exception {

        CreateLessonRequest request = new CreateLessonRequest();
        request.setTitle("");
        request.setDescription("Lesson intro");
        request.setRequired(true);
        request.setCreatedBy(null);

        mockMvc.perform(
                post("/api/v1/modules/5/lessons")
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(objectMapper.writeValueAsString(request))
            )
            .andExpect(status().isBadRequest());

        verifyNoInteractions(contentService);
    }

    @Test
    void addLessonToMissingModuleReturnsNotFound() throws Exception {

        CreateLessonRequest request = new CreateLessonRequest();
        request.setTitle("Lesson 1");
        request.setDescription("Lesson intro");
        request.setRequired(true);
        request.setCreatedBy(88L);

        when(contentService.addLesson(
            5L,
            "Lesson 1",
            "Lesson intro",
            true,
            88L
        )).thenThrow(new ResourceNotFoundException("Module not found: 5"));

        mockMvc.perform(
                post("/api/v1/modules/5/lessons")
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(objectMapper.writeValueAsString(request))
            )
            .andExpect(status().isNotFound());

        verify(contentService).addLesson(
            5L,
            "Lesson 1",
            "Lesson intro",
            true,
            88L
        );
    }

    // ---------------------------------------------
    // UPDATE LEARNER PROGRESS
    // ---------------------------------------------

    @Test
    void updateProgressWithInvalidPercentReturnsBadRequest() throws Exception {

        ProgressRequest request = new ProgressRequest();
        request.setProgressPercent(101);

        mockMvc.perform(
                put("/api/v1/learners/2/lessons/3/progress")
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(objectMapper.writeValueAsString(request))
            )
            .andExpect(status().isBadRequest());

        verifyNoInteractions(contentService);
    }

    @Test
    void updateProgressForMissingLessonReturnsNotFound() throws Exception {

        ProgressRequest request = new ProgressRequest();
        request.setProgressPercent(50);

        when(contentService.updateProgress(2L, 3L, 50))
            .thenThrow(new ResourceNotFoundException("Lesson not found: 3"));

        mockMvc.perform(
                put("/api/v1/learners/2/lessons/3/progress")
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(objectMapper.writeValueAsString(request))
            )
            .andExpect(status().isNotFound());

        verify(contentService).updateProgress(2L, 3L, 50);
    }

    // ---------------------------------------------
    // MARK COMPLETE
    // ---------------------------------------------

    @Test
    void markCompleteForMissingLessonReturnsNotFound() throws Exception {

        when(contentService.markComplete(2L, 3L))
            .thenThrow(new ResourceNotFoundException("Lesson not found: 3"));

        mockMvc.perform(
                post("/api/v1/learners/2/lessons/3/complete")
                    .contentType(MediaType.APPLICATION_JSON)
            )
            .andExpect(status().isNotFound());

        verify(contentService).markComplete(2L, 3L);
    }

    // ---------------------------------------------
    // COURSE COMPLETION
    // ---------------------------------------------

    @Test
    void checkCourseCompletionSuccessfully() throws Exception {

        when(contentService.isCourseComplete(2L, 7L))
            .thenReturn(true);

        mockMvc.perform(
                get("/api/v1/learners/2/courses/7/completion")
                    .contentType(MediaType.APPLICATION_JSON)
            )
            .andExpect(status().isOk())
            .andExpect(content().string("true"));

        verify(contentService).isCourseComplete(2L, 7L);
    }
    
    @Test
    void getCourseProgressSuccessfully() throws Exception {

        ProgressResponse progress = new ProgressResponse(
            1L,
            2L,
            3L,
            ProgressStatus.IN_PROGRESS,
            50,
            null,
            null
        );

        CourseProgressResponse response = new CourseProgressResponse(
            2L,
            7L,
            50,
            false,
            List.of(progress)
        );

        when(contentService.getCourseProgress(2L, 7L))
            .thenReturn(response);

        mockMvc.perform(
                get("/api/v1/learners/2/courses/7/progress")
                    .contentType(MediaType.APPLICATION_JSON)
            )
            .andExpect(status().isOk())
            .andExpect(content().contentTypeCompatibleWith(
                MediaType.APPLICATION_JSON
            ))
            .andExpect(jsonPath("$.learnerId").value(2))
            .andExpect(jsonPath("$.courseId").value(7))
            .andExpect(jsonPath("$.completionPercent").value(50))
            .andExpect(jsonPath("$.completed").value(false))
            .andExpect(jsonPath("$.lessonProgress[0].lessonId").value(3))
            .andExpect(jsonPath("$.lessonProgress[0].status").value("IN_PROGRESS"));

        verify(contentService).getCourseProgress(2L, 7L);
    }
}
