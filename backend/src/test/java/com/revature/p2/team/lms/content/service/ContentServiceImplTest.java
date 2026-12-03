package com.revature.p2.team.lms.content.service;

import com.revature.p2.team.lms.content.domain.CourseModule;
import com.revature.p2.team.lms.content.domain.LearnerProgress;
import com.revature.p2.team.lms.content.domain.LearningResource;
import com.revature.p2.team.lms.content.domain.Lesson;
import com.revature.p2.team.lms.content.domain.ProgressStatus;
import com.revature.p2.team.lms.content.domain.ResourceType;
import com.revature.p2.team.lms.content.dto.CourseProgressResponse;
import com.revature.p2.team.lms.content.dto.ModuleResponse;
import com.revature.p2.team.lms.content.dto.LessonResponse;
import com.revature.p2.team.lms.content.dto.ResourceResponse;
import com.revature.p2.team.lms.content.exception.InvalidOperationException;
import com.revature.p2.team.lms.content.exception.ResourceNotFoundException;
import com.revature.p2.team.lms.content.repository.CourseModuleRepository;
import com.revature.p2.team.lms.content.repository.LearnerProgressRepository;
import com.revature.p2.team.lms.content.repository.LessonRepository;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.NullSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;
import org.springframework.test.util.ReflectionTestUtils;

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
import static org.junit.jupiter.api.Assertions.assertAll;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyList;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.mockito.Mockito.verifyNoInteractions;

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

    // The supplied implementation still throws IllegalArgumentException here.
    // Reactivate these edge cases instead of losing them during the merge.
    // Finish creating/stubbing fixture mocks before starting repository stubbing.
    // Calling moduleMock inside thenReturn would interrupt an unfinished when.
    @Test
    void reorderModules_nullOrderThrows() {
        List<CourseModule> existingModules = List.of(moduleMock(1L));
        when(courseModuleRepository.findAllByCourseIdOrderByPositionAsc(COURSE_ID))
                .thenReturn(existingModules);

        assertThrows(IllegalArgumentException.class,
                () -> service.reorderModules(COURSE_ID, null));
    }


    @Test
    void reorderModules_sizeMismatchThrows() {
        List<CourseModule> existingModules = List.of(moduleMock(1L), moduleMock(2L));
        when(courseModuleRepository.findAllByCourseIdOrderByPositionAsc(COURSE_ID))
                .thenReturn(existingModules);

        assertThrows(IllegalArgumentException.class,
                () -> service.reorderModules(COURSE_ID, List.of(1L)));
    }

    @Test
    void reorderModules_duplicateIdsThrow() {
        List<CourseModule> existingModules = List.of(moduleMock(1L), moduleMock(2L));
        when(courseModuleRepository.findAllByCourseIdOrderByPositionAsc(COURSE_ID))
                .thenReturn(existingModules);

        assertThrows(IllegalArgumentException.class,
                () -> service.reorderModules(COURSE_ID, List.of(1L, 1L)));
    }

    @Test
    void reorderModules_unknownIdsThrow() {
        List<CourseModule> existingModules = List.of(moduleMock(1L), moduleMock(2L));
        when(courseModuleRepository.findAllByCourseIdOrderByPositionAsc(COURSE_ID))
                .thenReturn(existingModules);

        assertThrows(IllegalArgumentException.class,
                () -> service.reorderModules(COURSE_ID, List.of(1L, 99L)));
    }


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

    // Separate fixtures preserve M2's checks without colliding with the outer
    // Development fixtures. No production code is changed to satisfy a test.
    @Nested
    @MockitoSettings(strictness = Strictness.STRICT_STUBS)
    class M2SupplementalBehavior {
        private CourseModuleRepository modules;
        private LessonRepository lessons;
        private LearnerProgressRepository progressRecords;
        private ContentServiceImpl service;

        @BeforeEach
        void setUp() {
            // Create these inside the strict Mockito session, after outer injection,
            // so the outer @InjectMocks cannot select the supplemental repositories.
            modules = mock(CourseModuleRepository.class);
            lessons = mock(LessonRepository.class);
            progressRecords = mock(LearnerProgressRepository.class);
            service = new ContentServiceImpl(modules, lessons, progressRecords);
        }

        private CourseModule module(long id) {
            CourseModule value = new CourseModule(10L, "Module", "Description", 1, 7L);
            // Entity IDs are fixture data; these tests do not insert database rows.
            ReflectionTestUtils.setField(value, "id", id);
            return value;
        }

        private Lesson lesson(long id) {
            Lesson value = new Lesson(module(20L), "Lesson", "Description", 1, true, 7L);
            ReflectionTestUtils.setField(value, "id", id);
            return value;
        }

        private void saveProgressAsSupplied() {
            when(progressRecords.save(any(LearnerProgress.class)))
                    .thenAnswer(call -> call.getArgument(0));
        }

        @Test
        void createsModuleAfterTheExistingModules() {
            when(modules.countByCourseId(10L)).thenReturn(2L);
            when(modules.save(any(CourseModule.class))).thenAnswer(call -> call.getArgument(0));

            CourseModule saved = service.createModule(10L, "Next", "Next module", 7L);

            assertAll(
                    () -> assertEquals(10L, saved.getCourseId()),
                    () -> assertEquals("Next", saved.getTitle()),
                    () -> assertEquals("Next module", saved.getDescription()),
                    () -> assertEquals(3, saved.getPosition()),
                    () -> assertEquals(7L, saved.getCreatedBy())
            );
            verify(modules).save(saved);
        }

        @Test
        void reordersEveryModuleAndPersistsOneBasedPositions() {
            CourseModule first = module(1L);
            CourseModule second = module(2L);
            when(modules.findAllByCourseIdOrderByPositionAsc(10L)).thenReturn(List.of(first, second));
            when(modules.saveAll(anyList())).thenAnswer(call -> call.getArgument(0));

            List<CourseModule> reordered = service.reorderModules(10L, List.of(2L, 1L));

            assertEquals(List.of(second, first), reordered);
            assertEquals(1, second.getPosition());
            assertEquals(2, first.getPosition());
            verify(modules).saveAll(reordered);
        }

        @Test
        void rejectsNullOrIncompleteOrderingWithoutSaving() {
            when(modules.findAllByCourseIdOrderByPositionAsc(10L))
                    .thenReturn(List.of(module(1L), module(2L)));

            assertThrows(IllegalArgumentException.class, () -> service.reorderModules(10L, null));
            assertThrows(IllegalArgumentException.class, () -> service.reorderModules(10L, List.of(1L)));
            verify(modules, never()).saveAll(anyList());
        }

        @Test
        void rejectsDuplicateAndForeignModuleIdsWithoutSaving() {
            when(modules.findAllByCourseIdOrderByPositionAsc(10L))
                    .thenReturn(List.of(module(1L), module(2L)));

            assertThrows(IllegalArgumentException.class,
                    () -> service.reorderModules(10L, List.of(1L, 1L)));
            assertThrows(IllegalArgumentException.class,
                    () -> service.reorderModules(10L, List.of(1L, 999L)));
            verify(modules, never()).saveAll(anyList());
        }

        @Test
        void acceptsAnEmptyOrderingForACourseWithNoModules() {
            when(modules.findAllByCourseIdOrderByPositionAsc(10L)).thenReturn(List.of());
            when(modules.saveAll(anyList())).thenReturn(List.of());
            assertTrue(service.reorderModules(10L, List.of()).isEmpty());
        }

        @Test
        void addsLessonWithItsParentAndNextPosition() {
            CourseModule parent = module(20L);
            when(modules.findById(20L)).thenReturn(Optional.of(parent));
            when(lessons.countByModule_Id(20L)).thenReturn(3L);
            when(lessons.save(any(Lesson.class))).thenAnswer(call -> call.getArgument(0));

            Lesson saved = service.addLesson(20L, "Practice", "Exercise", false, 7L);

            assertAll(
                    () -> assertSame(parent, saved.getModule()),
                    () -> assertEquals("Practice", saved.getTitle()),
                    () -> assertEquals("Exercise", saved.getDescription()),
                    () -> assertEquals(4, saved.getPosition()),
                    () -> assertFalse(saved.isRequired()),
                    () -> assertEquals(7L, saved.getCreatedBy())
            );
            verify(lessons).save(saved);
        }

        @Test
        void refusesLessonCreationWhenTheParentIsMissing() {
            when(modules.findById(20L)).thenReturn(Optional.empty());
            assertThrows(ResourceNotFoundException.class,
                    () -> service.addLesson(20L, "Practice", "Exercise", true, 7L));
            verifyNoInteractions(lessons);
        }

        @ParameterizedTest
        @NullSource
        @ValueSource(ints = {-1, 101})
        void rejectsInvalidProgressBeforeRepositoryAccess(Integer percent) {
            assertThrows(InvalidOperationException.class,
                    () -> service.updateProgress(7L, 30L, percent));
            verifyNoInteractions(lessons, progressRecords);
        }

        @Test
        void refusesProgressForAMissingLesson() {
            when(lessons.findById(30L)).thenReturn(Optional.empty());
            assertThrows(ResourceNotFoundException.class,
                    () -> service.updateProgress(7L, 30L, 50));
            verifyNoInteractions(progressRecords);
        }

        @ParameterizedTest
        @ValueSource(ints = {0, 40, 100})
        void createsProgressWithTheCorrectStateAndTimestamps(int percent) {
            Lesson parent = lesson(30L);
            when(lessons.findById(30L)).thenReturn(Optional.of(parent));
            when(progressRecords.findByLearnerIdAndLesson_Id(7L, 30L)).thenReturn(Optional.empty());
            saveProgressAsSupplied();

            LearnerProgress saved = service.updateProgress(7L, 30L, percent);

            assertEquals(7L, saved.getLearnerId());
            assertSame(parent, saved.getLesson());
            assertEquals(7L, saved.getCreatedBy());
            assertEquals(percent, saved.getProgressPercent());
            if (percent == 0) {
                assertEquals(ProgressStatus.NOT_STARTED, saved.getStatus());
                assertNull(saved.getStartedAt());
                assertNull(saved.getCompletedAt());
            } else if (percent == 100) {
                assertEquals(ProgressStatus.COMPLETED, saved.getStatus());
                assertNotNull(saved.getStartedAt());
                assertEquals(saved.getStartedAt(), saved.getCompletedAt());
            } else {
                assertEquals(ProgressStatus.IN_PROGRESS, saved.getStatus());
                assertNotNull(saved.getStartedAt());
                assertNull(saved.getCompletedAt());
            }
            verify(progressRecords).save(saved);
        }

        @Test
        void completingAgainPreservesExistingProgressAndTimestamps() {
            Lesson parent = lesson(30L);
            LearnerProgress existing = new LearnerProgress(7L, parent, 7L);
            Instant start = Instant.parse("2026-01-01T10:00:00Z");
            Instant finish = start.plusSeconds(60);
            existing.setStartedAt(start);
            existing.setCompletedAt(finish);
            when(lessons.findById(30L)).thenReturn(Optional.of(parent));
            when(progressRecords.findByLearnerIdAndLesson_Id(7L, 30L)).thenReturn(Optional.of(existing));
            saveProgressAsSupplied();

            assertSame(existing, service.updateProgress(7L, 30L, 100));
            assertEquals(ProgressStatus.COMPLETED, existing.getStatus());
            assertEquals(start, existing.getStartedAt());
            assertEquals(finish, existing.getCompletedAt());
        }

        @Test
        void reopeningProgressClearsCompletionAndRetainsTheOriginalStart() {
            Lesson parent = lesson(30L);
            LearnerProgress existing = new LearnerProgress(7L, parent, 7L);
            Instant start = Instant.parse("2026-01-01T10:00:00Z");
            existing.setStartedAt(start);
            existing.setCompletedAt(start.plusSeconds(60));
            when(lessons.findById(30L)).thenReturn(Optional.of(parent));
            when(progressRecords.findByLearnerIdAndLesson_Id(7L, 30L)).thenReturn(Optional.of(existing));
            saveProgressAsSupplied();

            service.updateProgress(7L, 30L, 40);
            assertEquals(ProgressStatus.IN_PROGRESS, existing.getStatus());
            assertEquals(start, existing.getStartedAt());
            assertNull(existing.getCompletedAt());

            // Resetting to zero must clear both timestamps, not leave stale completion.
            service.updateProgress(7L, 30L, 0);
            assertEquals(ProgressStatus.NOT_STARTED, existing.getStatus());
            assertNull(existing.getStartedAt());
            assertNull(existing.getCompletedAt());
        }

        @Test
        void marksANewProgressRecordComplete() {
            Lesson parent = lesson(30L);
            when(lessons.findById(30L)).thenReturn(Optional.of(parent));
            when(progressRecords.findByLearnerIdAndLesson_Id(7L, 30L)).thenReturn(Optional.empty());
            saveProgressAsSupplied();

            LearnerProgress saved = service.markComplete(7L, 30L);

            assertSame(parent, saved.getLesson());
            assertEquals(100, saved.getProgressPercent());
            assertEquals(ProgressStatus.COMPLETED, saved.getStatus());
            assertNotNull(saved.getStartedAt());
            assertEquals(saved.getStartedAt(), saved.getCompletedAt());
        }

        @Test
        void markingCompleteAgainPreservesExistingTimestamps() {
            Lesson parent = lesson(30L);
            LearnerProgress existing = new LearnerProgress(7L, parent, 7L);
            Instant start = Instant.parse("2026-01-01T10:00:00Z");
            Instant finish = start.plusSeconds(60);
            existing.setStartedAt(start);
            existing.setCompletedAt(finish);
            when(lessons.findById(30L)).thenReturn(Optional.of(parent));
            when(progressRecords.findByLearnerIdAndLesson_Id(7L, 30L)).thenReturn(Optional.of(existing));
            saveProgressAsSupplied();

            assertSame(existing, service.markComplete(7L, 30L));
            assertEquals(start, existing.getStartedAt());
            assertEquals(finish, existing.getCompletedAt());
            assertEquals(100, existing.getProgressPercent());
        }

        @Test
        void cannotMarkAMissingLessonComplete() {
            when(lessons.findById(30L)).thenReturn(Optional.empty());
            // This method still uses IllegalArgumentException in the supplied code.
            assertThrows(IllegalArgumentException.class, () -> service.markComplete(7L, 30L));
            verifyNoInteractions(progressRecords);
        }

        @Test
        void aCourseWithoutRequiredLessonsIsNotComplete() {
            when(lessons.findAllByModule_CourseIdAndRequiredTrue(10L)).thenReturn(List.of());
            assertFalse(service.isCourseComplete(7L, 10L));
            verifyNoInteractions(progressRecords);
        }

        @Test
        void aMissingOrUnfinishedRequiredProgressRecordPreventsCompletion() {
            Lesson required = lesson(30L);
            LearnerProgress unfinished = new LearnerProgress(7L, required, 7L);
            unfinished.setStatus(ProgressStatus.IN_PROGRESS);
            when(lessons.findAllByModule_CourseIdAndRequiredTrue(10L)).thenReturn(List.of(required));
            when(progressRecords.findByLearnerIdAndLesson_Id(7L, 30L))
                    .thenReturn(Optional.empty(), Optional.of(unfinished));

            assertFalse(service.isCourseComplete(7L, 10L));
            assertFalse(service.isCourseComplete(7L, 10L));
        }

        @Test
        void completionRequiresEveryRequiredLessonToBeCompleted() {
            Lesson first = lesson(30L);
            Lesson second = lesson(31L);
            LearnerProgress firstProgress = new LearnerProgress(7L, first, 7L);
            LearnerProgress secondProgress = new LearnerProgress(7L, second, 7L);
            firstProgress.setStatus(ProgressStatus.COMPLETED);
            secondProgress.setStatus(ProgressStatus.COMPLETED);
            when(lessons.findAllByModule_CourseIdAndRequiredTrue(10L)).thenReturn(List.of(first, second));
            when(progressRecords.findByLearnerIdAndLesson_Id(7L, 30L)).thenReturn(Optional.of(firstProgress));
            when(progressRecords.findByLearnerIdAndLesson_Id(7L, 31L)).thenReturn(Optional.of(secondProgress));

            assertTrue(service.isCourseComplete(7L, 10L));
            verify(progressRecords).findByLearnerIdAndLesson_Id(7L, 31L);
        }

        @Test
        void readsCourseContentThroughTheFetchRepositoryQuery() {
            when(modules.findModulesWithLessonsByCourseId(10L)).thenReturn(List.of(module(20L)));

            List<ModuleResponse> actual = service.getCourseContent(10L);

            assertEquals(1, actual.size());
            assertEquals(20L, actual.getFirst().getId());
            verify(modules).findModulesWithLessonsByCourseId(10L);
            verifyNoInteractions(lessons, progressRecords);
        }

        @Test
        void mapsTheCompleteModuleLessonResourceGraphWithoutLosingFields() {
            // Actual entity-to-DTO conversion moved from controller to service.
            CourseModule module = new CourseModule(10L, "Java", "Fundamentals", 2, 7L);
            Lesson lesson = new Lesson(module, "Variables", "Practice", 3, true, 7L);
            LearningResource resource = new LearningResource(
                    lesson, "Worksheet", "Exercises", ResourceType.DOCUMENT,
                    "/resources/worksheet.pdf", "worksheet.pdf", "application/pdf", 4, 7L
            );
            ReflectionTestUtils.setField(module, "id", 20L);
            ReflectionTestUtils.setField(lesson, "id", 30L);
            ReflectionTestUtils.setField(resource, "id", 40L);
            module.getLessons().add(lesson);
            lesson.getResources().add(resource);
            when(modules.findModulesWithLessonsByCourseId(10L)).thenReturn(List.of(module));

            List<ModuleResponse> result = service.getCourseContent(10L);

            assertEquals(1, result.size());
            ModuleResponse mapped = result.getFirst();
            assertAll(
                    () -> assertEquals(20L, mapped.getId()),
                    () -> assertEquals(10L, mapped.getCourseId()),
                    () -> assertEquals("Java", mapped.getTitle()),
                    () -> assertEquals("Fundamentals", mapped.getDescription()),
                    () -> assertEquals(2, mapped.getPosition()),
                    () -> assertEquals(1, mapped.getLessons().size())
            );
            LessonResponse mappedLesson = mapped.getLessons().getFirst();
            assertAll(
                    () -> assertEquals(30L, mappedLesson.getId()),
                    () -> assertEquals(20L, mappedLesson.getModuleId()),
                    () -> assertEquals("Variables", mappedLesson.getTitle()),
                    () -> assertEquals("Practice", mappedLesson.getDescription()),
                    () -> assertEquals(3, mappedLesson.getPosition()),
                    () -> assertTrue(mappedLesson.isRequired()),
                    () -> assertEquals(1, mappedLesson.getResources().size())
            );
            ResourceResponse mappedResource = mappedLesson.getResources().getFirst();
            assertAll(
                    () -> assertEquals(40L, mappedResource.getId()),
                    () -> assertEquals("Worksheet", mappedResource.getTitle()),
                    () -> assertEquals("Exercises", mappedResource.getDescription()),
                    () -> assertEquals(ResourceType.DOCUMENT, mappedResource.getResourceType()),
                    () -> assertEquals("/resources/worksheet.pdf", mappedResource.getResourceUrl()),
                    () -> assertEquals("worksheet.pdf", mappedResource.getFileName()),
                    () -> assertEquals("application/pdf", mappedResource.getMimeType()),
                    () -> assertEquals(4, mappedResource.getDisplayOrder())
            );
            verify(modules).findModulesWithLessonsByCourseId(10L);
        }
    }
}
