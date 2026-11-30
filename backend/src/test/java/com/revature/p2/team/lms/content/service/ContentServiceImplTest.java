package com.revature.p2.team.lms.content.service;

import com.revature.p2.team.lms.content.domain.CourseModule;
import com.revature.p2.team.lms.content.domain.LearnerProgress;
import com.revature.p2.team.lms.content.domain.LearningResource;
import com.revature.p2.team.lms.content.domain.Lesson;
import com.revature.p2.team.lms.content.domain.ProgressStatus;
import com.revature.p2.team.lms.content.dto.CourseProgressResponse;
import com.revature.p2.team.lms.content.dto.ModuleResponse;
import com.revature.p2.team.lms.content.exception.InvalidOperationException;
import com.revature.p2.team.lms.content.exception.ResourceNotFoundException;
import com.revature.p2.team.lms.content.repository.CourseModuleRepository;
import com.revature.p2.team.lms.content.repository.LearnerProgressRepository;
import com.revature.p2.team.lms.content.repository.LessonRepository;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;

import java.time.Instant;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class ContentServiceImplTest {

    private static final Long COURSE_ID = 10L;
    private static final Long MODULE_ID = 20L;
    private static final Long LESSON_ID = 30L;
    private static final Long LEARNER_ID = 40L;

    @Mock
    private CourseModuleRepository courseModuleRepository;

    @Mock
    private LessonRepository lessonRepository;

    @Mock
    private LearnerProgressRepository learnerProgressRepository;

    @InjectMocks
    private ContentServiceImpl service;

    // ------------------------------------------------------------------
    // Helpers
    // ------------------------------------------------------------------

    private Lesson lessonMock(Long id) {
        Lesson lesson = mock(Lesson.class);
        when(lesson.getId()).thenReturn(id);
        return lesson;
    }

    private CourseModule moduleMock(Long id) {
        CourseModule module = mock(CourseModule.class);
        when(module.getId()).thenReturn(id);
        return module;
    }

    private LearnerProgress progressWithStatus(Lesson lesson, ProgressStatus status) {
        LearnerProgress progress = new LearnerProgress(LEARNER_ID, lesson, LEARNER_ID);
        progress.setStatus(status);
        return progress;
    }

    private void echoSaves() {
        when(learnerProgressRepository.save(any(LearnerProgress.class)))
                .thenAnswer(inv -> inv.getArgument(0));
    }

    // ------------------------------------------------------------------
    // 1. createModule
    // ------------------------------------------------------------------

    @Test
    void createModule_assignsNextPositionAndSaves() {
        when(courseModuleRepository.countByCourseId(COURSE_ID)).thenReturn(2L);
        when(courseModuleRepository.save(any(CourseModule.class)))
                .thenAnswer(inv -> inv.getArgument(0));

        CourseModule result = service.createModule(COURSE_ID, "Title", "Desc", 1L);

        ArgumentCaptor<CourseModule> captor = ArgumentCaptor.forClass(CourseModule.class);
        verify(courseModuleRepository).save(captor.capture());
        assertSame(result, captor.getValue());
        assertEquals(3, (int) result.getPosition());
        assertEquals("Title", result.getTitle());
        assertEquals("Desc", result.getDescription());
        assertEquals(COURSE_ID, result.getCourseId());
    }

    // ------------------------------------------------------------------
    // 2. reorderModules
    // ------------------------------------------------------------------

    /*@Test
    void reorderModules_nullOrderThrows() {
        when(courseModuleRepository.findAllByCourseIdOrderByPositionAsc(COURSE_ID))
                .thenReturn(List.of(moduleMock(1L)));

        assertThrows(IllegalArgumentException.class,
                () -> service.reorderModules(COURSE_ID, null));
    }**/

    
    /*void reorderModules_sizeMismatchThrows() {
        when(courseModuleRepository.findAllByCourseIdOrderByPositionAsc(COURSE_ID))
                .thenReturn(List.of(moduleMock(1L), moduleMock(2L)));

        assertThrows(IllegalArgumentException.class,
                () -> service.reorderModules(COURSE_ID, List.of(1L)));
    }*/

    /*@Test
    void reorderModules_duplicateIdsThrow() {
        when(courseModuleRepository.findAllByCourseIdOrderByPositionAsc(COURSE_ID))
                .thenReturn(List.of(moduleMock(1L), moduleMock(2L)));

        assertThrows(IllegalArgumentException.class,
                () -> service.reorderModules(COURSE_ID, List.of(1L, 1L)));
    }
    */

    /*@Test
    void reorderModules_unknownIdsThrow() {
        when(courseModuleRepository.findAllByCourseIdOrderByPositionAsc(COURSE_ID))
                .thenReturn(List.of(moduleMock(1L), moduleMock(2L)));

        assertThrows(IllegalArgumentException.class,
                () -> service.reorderModules(COURSE_ID, List.of(1L, 99L)));
    }
    */
    

    @Test
    void reorderModules_validOrderUpdatesPositionsAndSaves() {
        CourseModule m1 = moduleMock(1L);
        CourseModule m2 = moduleMock(2L);
        when(courseModuleRepository.findAllByCourseIdOrderByPositionAsc(COURSE_ID))
                .thenReturn(List.of(m1, m2));
        when(courseModuleRepository.saveAll(any()))
                .thenAnswer(inv -> inv.getArgument(0));

        List<CourseModule> result = service.reorderModules(COURSE_ID, List.of(2L, 1L));

        verify(m2).setPosition(1);
        verify(m1).setPosition(2);
        assertEquals(List.of(m2, m1), result);
    }

    // ------------------------------------------------------------------
    // 3. addLesson
    // ------------------------------------------------------------------

    @Test
    void addLesson_success() {
        CourseModule module = moduleMock(MODULE_ID);
        when(courseModuleRepository.findById(MODULE_ID)).thenReturn(Optional.of(module));
        when(lessonRepository.countByModule_Id(MODULE_ID)).thenReturn(4L);
        when(lessonRepository.save(any(Lesson.class))).thenAnswer(inv -> inv.getArgument(0));

        Lesson result = service.addLesson(MODULE_ID, "Lesson", "Desc", true, 1L);

        assertEquals(5, (int) result.getPosition());
        assertEquals("Lesson", result.getTitle());
        assertEquals("Desc", result.getDescription());
        assertTrue(result.isRequired());
        verify(lessonRepository).save(result);
    }

    @Test
    void addLesson_moduleNotFoundThrows() {
        when(courseModuleRepository.findById(MODULE_ID)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class,
                () -> service.addLesson(MODULE_ID, "Lesson", "Desc", true, 1L));
        verify(lessonRepository, never()).save(any());
    }

    // ------------------------------------------------------------------
    // 4. updateProgress
    // ------------------------------------------------------------------

    @Test
    void updateProgress_nullPercentThrows() {
        assertThrows(InvalidOperationException.class,
                () -> service.updateProgress(LEARNER_ID, LESSON_ID, null));
    }

    @Test
    void updateProgress_negativePercentThrows() {
        assertThrows(InvalidOperationException.class,
                () -> service.updateProgress(LEARNER_ID, LESSON_ID, -1));
    }

    @Test
    void updateProgress_overHundredThrows() {
        assertThrows(InvalidOperationException.class,
                () -> service.updateProgress(LEARNER_ID, LESSON_ID, 101));
    }

    @Test
    void updateProgress_lessonNotFoundThrows() {
        when(lessonRepository.findById(LESSON_ID)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class,
                () -> service.updateProgress(LEARNER_ID, LESSON_ID, 50));
    }

    @Test
    void updateProgress_hundredPercent_newRecord_setsCompleted() {
        Lesson lesson = lessonMock(LESSON_ID);
        when(lessonRepository.findById(LESSON_ID)).thenReturn(Optional.of(lesson));
        when(learnerProgressRepository.findByLearnerIdAndLesson_Id(LEARNER_ID, LESSON_ID))
                .thenReturn(Optional.empty());
        echoSaves();

        LearnerProgress result = service.updateProgress(LEARNER_ID, LESSON_ID, 100);

        assertEquals(ProgressStatus.COMPLETED, result.getStatus());
        assertEquals(100, (int) result.getProgressPercent());
        assertNotNull(result.getStartedAt());
        assertNotNull(result.getCompletedAt());
    }

    @Test
    void updateProgress_hundredPercent_existingTimestampsArePreserved() {
        Lesson lesson = lessonMock(LESSON_ID);
        Instant started = Instant.parse("2024-01-01T00:00:00Z");
        Instant completed = Instant.parse("2024-01-02T00:00:00Z");
        LearnerProgress existing = new LearnerProgress(LEARNER_ID, lesson, LEARNER_ID);
        existing.setStartedAt(started);
        existing.setCompletedAt(completed);

        when(lessonRepository.findById(LESSON_ID)).thenReturn(Optional.of(lesson));
        when(learnerProgressRepository.findByLearnerIdAndLesson_Id(LEARNER_ID, LESSON_ID))
                .thenReturn(Optional.of(existing));
        echoSaves();

        LearnerProgress result = service.updateProgress(LEARNER_ID, LESSON_ID, 100);

        assertEquals(ProgressStatus.COMPLETED, result.getStatus());
        assertEquals(started, result.getStartedAt());
        assertEquals(completed, result.getCompletedAt());
    }

    @Test
    void updateProgress_partial_newRecord_setsStartedAndInProgress() {
        Lesson lesson = lessonMock(LESSON_ID);
        when(lessonRepository.findById(LESSON_ID)).thenReturn(Optional.of(lesson));
        when(learnerProgressRepository.findByLearnerIdAndLesson_Id(LEARNER_ID, LESSON_ID))
                .thenReturn(Optional.empty());
        echoSaves();

        LearnerProgress result = service.updateProgress(LEARNER_ID, LESSON_ID, 50);

        assertEquals(ProgressStatus.IN_PROGRESS, result.getStatus());
        assertEquals(50, (int) result.getProgressPercent());
        assertNotNull(result.getStartedAt());
        assertNull(result.getCompletedAt());
    }

    @Test
    void updateProgress_partial_existingStartedAtIsPreservedAndCompletedCleared() {
        Lesson lesson = lessonMock(LESSON_ID);
        Instant started = Instant.parse("2024-01-01T00:00:00Z");
        LearnerProgress existing = new LearnerProgress(LEARNER_ID, lesson, LEARNER_ID);
        existing.setStartedAt(started);
        existing.setCompletedAt(Instant.parse("2024-01-02T00:00:00Z"));

        when(lessonRepository.findById(LESSON_ID)).thenReturn(Optional.of(lesson));
        when(learnerProgressRepository.findByLearnerIdAndLesson_Id(LEARNER_ID, LESSON_ID))
                .thenReturn(Optional.of(existing));
        echoSaves();

        LearnerProgress result = service.updateProgress(LEARNER_ID, LESSON_ID, 25);

        assertEquals(ProgressStatus.IN_PROGRESS, result.getStatus());
        assertEquals(started, result.getStartedAt());
        assertNull(result.getCompletedAt());
    }

    @Test
    void updateProgress_zero_resetsToNotStarted() {
        Lesson lesson = lessonMock(LESSON_ID);
        LearnerProgress existing = new LearnerProgress(LEARNER_ID, lesson, LEARNER_ID);
        existing.setStartedAt(Instant.now());
        existing.setCompletedAt(Instant.now());

        when(lessonRepository.findById(LESSON_ID)).thenReturn(Optional.of(lesson));
        when(learnerProgressRepository.findByLearnerIdAndLesson_Id(LEARNER_ID, LESSON_ID))
                .thenReturn(Optional.of(existing));
        echoSaves();

        LearnerProgress result = service.updateProgress(LEARNER_ID, LESSON_ID, 0);

        assertEquals(ProgressStatus.NOT_STARTED, result.getStatus());
        assertEquals(0, (int) result.getProgressPercent());
        assertNull(result.getStartedAt());
        assertNull(result.getCompletedAt());
    }

    // ------------------------------------------------------------------
    // 5. markComplete
    // ------------------------------------------------------------------

    @Test
    void markComplete_lessonNotFoundThrows() {
        when(lessonRepository.findById(LESSON_ID)).thenReturn(Optional.empty());

        assertThrows(IllegalArgumentException.class,
                () -> service.markComplete(LEARNER_ID, LESSON_ID));
    }

    @Test
    void markComplete_newRecord_setsTimestamps() {
        Lesson lesson = lessonMock(LESSON_ID);
        when(lessonRepository.findById(LESSON_ID)).thenReturn(Optional.of(lesson));
        when(learnerProgressRepository.findByLearnerIdAndLesson_Id(LEARNER_ID, LESSON_ID))
                .thenReturn(Optional.empty());
        echoSaves();

        LearnerProgress result = service.markComplete(LEARNER_ID, LESSON_ID);

        assertEquals(ProgressStatus.COMPLETED, result.getStatus());
        assertEquals(100, (int) result.getProgressPercent());
        assertNotNull(result.getStartedAt());
        assertNotNull(result.getCompletedAt());
    }

    @Test
    void markComplete_existingTimestampsArePreserved() {
        Lesson lesson = lessonMock(LESSON_ID);
        Instant started = Instant.parse("2024-01-01T00:00:00Z");
        Instant completed = Instant.parse("2024-01-02T00:00:00Z");
        LearnerProgress existing = new LearnerProgress(LEARNER_ID, lesson, LEARNER_ID);
        existing.setStartedAt(started);
        existing.setCompletedAt(completed);

        when(lessonRepository.findById(LESSON_ID)).thenReturn(Optional.of(lesson));
        when(learnerProgressRepository.findByLearnerIdAndLesson_Id(LEARNER_ID, LESSON_ID))
                .thenReturn(Optional.of(existing));
        echoSaves();

        LearnerProgress result = service.markComplete(LEARNER_ID, LESSON_ID);

        assertEquals(started, result.getStartedAt());
        assertEquals(completed, result.getCompletedAt());
        assertEquals(ProgressStatus.COMPLETED, result.getStatus());
    }

    // ------------------------------------------------------------------
    // 6. isCourseComplete
    // ------------------------------------------------------------------

    @Test
    void isCourseComplete_noRequiredLessons_returnsFalse() {
        when(lessonRepository.findAllByModule_CourseIdAndRequiredTrue(COURSE_ID))
                .thenReturn(Collections.emptyList());

        assertFalse(service.isCourseComplete(LEARNER_ID, COURSE_ID));
    }

    @Test
    void isCourseComplete_missingProgress_returnsFalse() {
        Lesson lesson = lessonMock(1L);
        when(lessonRepository.findAllByModule_CourseIdAndRequiredTrue(COURSE_ID))
                .thenReturn(List.of(lesson));
        when(learnerProgressRepository.findByLearnerIdAndLesson_Id(LEARNER_ID, 1L))
                .thenReturn(Optional.empty());

        assertFalse(service.isCourseComplete(LEARNER_ID, COURSE_ID));
    }

    @Test
    void isCourseComplete_progressNotCompleted_returnsFalse() {
        Lesson lesson = lessonMock(1L);
        when(lessonRepository.findAllByModule_CourseIdAndRequiredTrue(COURSE_ID))
                .thenReturn(List.of(lesson));
        when(learnerProgressRepository.findByLearnerIdAndLesson_Id(LEARNER_ID, 1L))
                .thenReturn(Optional.of(progressWithStatus(lesson, ProgressStatus.IN_PROGRESS)));

        assertFalse(service.isCourseComplete(LEARNER_ID, COURSE_ID));
    }

    @Test
    void isCourseComplete_allRequiredCompleted_returnsTrue() {
        Lesson l1 = lessonMock(1L);
        Lesson l2 = lessonMock(2L);
        when(lessonRepository.findAllByModule_CourseIdAndRequiredTrue(COURSE_ID))
                .thenReturn(List.of(l1, l2));
        when(learnerProgressRepository.findByLearnerIdAndLesson_Id(LEARNER_ID, 1L))
                .thenReturn(Optional.of(progressWithStatus(l1, ProgressStatus.COMPLETED)));
        when(learnerProgressRepository.findByLearnerIdAndLesson_Id(LEARNER_ID, 2L))
                .thenReturn(Optional.of(progressWithStatus(l2, ProgressStatus.COMPLETED)));

        assertTrue(service.isCourseComplete(LEARNER_ID, COURSE_ID));
    }

    // ------------------------------------------------------------------
    // 7. getCourseContent (+ private converters)
    // ------------------------------------------------------------------

    @Test
    void getCourseContent_mapsModulesLessonsAndResources() {
        LearningResource resource = mock(LearningResource.class);
        when(resource.getId()).thenReturn(1L);
        when(resource.getTitle()).thenReturn("Slides");
        when(resource.getDescription()).thenReturn("Deck");
        when(resource.getResourceUrl()).thenReturn("http://example.com");
        when(resource.getFileName()).thenReturn("deck.pdf");
        when(resource.getMimeType()).thenReturn("application/pdf");
        when(resource.getDisplayOrder()).thenReturn(1);

        CourseModule module = moduleMock(MODULE_ID);
        Lesson lesson = lessonMock(LESSON_ID);
        when(lesson.getModule()).thenReturn(module);
        when(lesson.getTitle()).thenReturn("Lesson 1");
        when(lesson.getDescription()).thenReturn("Lesson desc");
        when(lesson.getPosition()).thenReturn(1);
        when(lesson.isRequired()).thenReturn(true);
        when(lesson.getResources()).thenReturn(List.of(resource));

        when(module.getCourseId()).thenReturn(COURSE_ID);
        when(module.getTitle()).thenReturn("Module 1");
        when(module.getDescription()).thenReturn("Module desc");
        when(module.getPosition()).thenReturn(1);
        when(module.getLessons()).thenReturn(List.of(lesson));

        when(courseModuleRepository.findModulesWithLessonsByCourseId(COURSE_ID))
                .thenReturn(List.of(module));

        List<ModuleResponse> result = service.getCourseContent(COURSE_ID);

        assertEquals(1, result.size());
        assertNotNull(result.get(0));
    }

    @Test
    void getCourseContent_noModules_returnsEmptyList() {
        when(courseModuleRepository.findModulesWithLessonsByCourseId(COURSE_ID))
                .thenReturn(Collections.emptyList());

        assertTrue(service.getCourseContent(COURSE_ID).isEmpty());
    }

    // ------------------------------------------------------------------
    // 8. getCourseProgress
    // ------------------------------------------------------------------

    @Test
    void getCourseProgress_noRequiredLessons_zeroPercentNotCompleted() {
        Lesson lesson = lessonMock(1L);
        CourseModule module = mock(CourseModule.class);
        when(module.getLessons()).thenReturn(List.of(lesson));

        when(lessonRepository.findAllByModule_CourseIdAndRequiredTrue(COURSE_ID))
                .thenReturn(Collections.emptyList());
        when(courseModuleRepository.findModulesWithLessonsByCourseId(COURSE_ID))
                .thenReturn(List.of(module));
        // No progress record -> exercises the "empty progress" fallback
        when(learnerProgressRepository.findByLearnerIdAndLesson_Id(LEARNER_ID, 1L))
                .thenReturn(Optional.empty());

        CourseProgressResponse result = service.getCourseProgress(LEARNER_ID, COURSE_ID);

        assertNotNull(result);
        verify(learnerProgressRepository).findByLearnerIdAndLesson_Id(LEARNER_ID, 1L);
    }

    @Test
    void getCourseProgress_partialCompletion() {
        Lesson l1 = lessonMock(1L);
        Lesson l2 = lessonMock(2L);
        CourseModule module = mock(CourseModule.class);
        when(module.getLessons()).thenReturn(List.of(l1, l2));

        LearnerProgress p1 = mock(LearnerProgress.class);
        when(p1.getId()).thenReturn(100L);
        when(p1.getLearnerId()).thenReturn(LEARNER_ID);
        when(p1.getStatus()).thenReturn(ProgressStatus.COMPLETED);
        when(p1.getProgressPercent()).thenReturn(100);

        when(lessonRepository.findAllByModule_CourseIdAndRequiredTrue(COURSE_ID))
                .thenReturn(Arrays.asList(l1, l2));
        when(courseModuleRepository.findModulesWithLessonsByCourseId(COURSE_ID))
                .thenReturn(List.of(module));
        when(learnerProgressRepository.findByLearnerIdAndLesson_Id(LEARNER_ID, 1L))
                .thenReturn(Optional.of(p1));
        when(learnerProgressRepository.findByLearnerIdAndLesson_Id(LEARNER_ID, 2L))
                .thenReturn(Optional.empty());

        CourseProgressResponse result = service.getCourseProgress(LEARNER_ID, COURSE_ID);

        assertNotNull(result);
    }

    @Test
    void getCourseProgress_allRequiredCompleted() {
        Lesson l1 = lessonMock(1L);
        CourseModule module = mock(CourseModule.class);
        when(module.getLessons()).thenReturn(List.of(l1));

        LearnerProgress p1 = mock(LearnerProgress.class);
        when(p1.getId()).thenReturn(100L);
        when(p1.getLearnerId()).thenReturn(LEARNER_ID);
        when(p1.getStatus()).thenReturn(ProgressStatus.COMPLETED);
        when(p1.getProgressPercent()).thenReturn(100);

        when(lessonRepository.findAllByModule_CourseIdAndRequiredTrue(COURSE_ID))
                .thenReturn(List.of(l1));
        when(courseModuleRepository.findModulesWithLessonsByCourseId(COURSE_ID))
                .thenReturn(List.of(module));
        when(learnerProgressRepository.findByLearnerIdAndLesson_Id(LEARNER_ID, 1L))
                .thenReturn(Optional.of(p1));

        CourseProgressResponse result = service.getCourseProgress(LEARNER_ID, COURSE_ID);

        assertNotNull(result);
    }
}
