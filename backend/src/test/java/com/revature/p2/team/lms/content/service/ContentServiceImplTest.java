package com.revature.p2.team.lms.content.service;

import com.revature.p2.team.lms.content.domain.CourseModule;
import com.revature.p2.team.lms.content.domain.LearnerProgress;
import com.revature.p2.team.lms.content.domain.Lesson;
import com.revature.p2.team.lms.content.domain.ProgressStatus;
import com.revature.p2.team.lms.content.exception.InvalidOperationException;
import com.revature.p2.team.lms.content.repository.CourseModuleRepository;
import com.revature.p2.team.lms.content.repository.LearnerProgressRepository;
import com.revature.p2.team.lms.content.repository.LessonRepository;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class ContentServiceImplTest {

    @Mock
    private CourseModuleRepository courseModuleRepository;

    @Mock
    private LessonRepository lessonRepository;

    @Mock
    private LearnerProgressRepository learnerProgressRepository;

    @InjectMocks
    private ContentServiceImpl contentService;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
    }

    // ---------------------------------------------
    // CREATE MODULE TESTS
    // ---------------------------------------------

    @Test
    void createModuleSuccessfully() {

        when(courseModuleRepository.countByCourseId(1L))
            .thenReturn(2L);

        when(courseModuleRepository.save(any(CourseModule.class)))
            .thenAnswer(invocation -> invocation.getArgument(0));

        CourseModule result = contentService.createModule(
            1L,
            "Java Fundamentals",
            "Introduction to Java",
            10L
        );

        assertNotNull(result);

        assertEquals("Java Fundamentals", result.getTitle());

        assertEquals(3, result.getPosition());

        verify(courseModuleRepository).save(any(CourseModule.class));
    }

    // ---------------------------------------------
    // UPDATE PROGRESS TESTS
    // ---------------------------------------------

    @Test
    void updateProgressSuccessfully() {

        Lesson lesson = mock(Lesson.class);

        when(lessonRepository.findById(1L))
            .thenReturn(Optional.of(lesson));

        when(learnerProgressRepository
            .findByLearnerIdAndLesson_Id(10L, 1L))
            .thenReturn(Optional.empty());

        when(learnerProgressRepository.save(any(LearnerProgress.class)))
            .thenAnswer(invocation -> invocation.getArgument(0));

        LearnerProgress result = contentService.updateProgress(
            10L,
            1L,
            50
        );

        assertNotNull(result);

        assertEquals(50, result.getProgressPercent());

        assertEquals(
            ProgressStatus.IN_PROGRESS,
            result.getStatus()
        );

        assertNotNull(result.getStartedAt());

        verify(learnerProgressRepository).save(any(LearnerProgress.class));
    }

    @Test
    void updateProgressRejectsNegativePercentage() {

        assertThrows(
            InvalidOperationException.class,
            () -> contentService.updateProgress(10L, 1L, -5)
        );

        verify(lessonRepository, never()).findById(anyLong());
    }

    @Test
    void updateProgressRejectsPercentageAbove100() {

        assertThrows(
            InvalidOperationException.class,
            () -> contentService.updateProgress(10L, 1L, 150)
        );

        verify(lessonRepository, never()).findById(anyLong());
    }

    // ---------------------------------------------
    // MARK COMPLETE TESTS
    // ---------------------------------------------

    @Test
    void markCompleteSuccessfully() {

        Lesson lesson = mock(Lesson.class);

        when(lessonRepository.findById(1L))
            .thenReturn(Optional.of(lesson));

        when(learnerProgressRepository
            .findByLearnerIdAndLesson_Id(10L, 1L))
            .thenReturn(Optional.empty());

        when(learnerProgressRepository.save(any(LearnerProgress.class)))
            .thenAnswer(invocation -> invocation.getArgument(0));

        LearnerProgress result = contentService.markComplete(10L, 1L);

        assertNotNull(result);

        assertEquals(100, result.getProgressPercent());

        assertEquals(
            ProgressStatus.COMPLETED,
            result.getStatus()
        );

        assertNotNull(result.getCompletedAt());
    }

    // ---------------------------------------------
    // COURSE COMPLETION TESTS
    // ---------------------------------------------

    @Test
    void courseIsIncompleteWhenProgressDoesNotExist() {

        Lesson lesson = mock(Lesson.class);

        when(lesson.getId()).thenReturn(1L);

        when(lessonRepository
            .findAllByModule_CourseIdAndRequiredTrue(1L))
            .thenReturn(java.util.List.of(lesson));

        when(learnerProgressRepository
            .findByLearnerIdAndLesson_Id(10L, 1L))
            .thenReturn(Optional.empty());

        boolean result = contentService.isCourseComplete(10L, 1L);

        assertFalse(result);
    }
}
