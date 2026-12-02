package com.revature.p2.team.lms.content.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

import com.revature.p2.team.lms.content.domain.*;
import com.revature.p2.team.lms.content.repository.*;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.NullSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

// Unit-test the existing service behavior without starting Spring or a database.
@ExtendWith(MockitoExtension.class)
class ContentServiceImplTest {
    @Mock CourseModuleRepository modules;
    @Mock LessonRepository lessons;
    @Mock LearnerProgressRepository progressRecords;
    private ContentServiceImpl service;

    @BeforeEach
    void setUp() {
        service = new ContentServiceImpl(modules, lessons, progressRecords);
    }

    private CourseModule module(long id) {
        CourseModule value = new CourseModule(10L, "Module", "Description", 1, 7L);
        // Supply an existing entity ID for repository fixtures, not a database insert.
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
        assertThrows(IllegalArgumentException.class,
                () -> service.addLesson(20L, "Practice", "Exercise", true, 7L));
        verifyNoInteractions(lessons);
    }

    @ParameterizedTest
    @NullSource
    @ValueSource(ints = {-1, 101})
    void rejectsInvalidProgressBeforeRepositoryAccess(Integer percent) {
        assertThrows(IllegalArgumentException.class,
                () -> service.updateProgress(7L, 30L, percent));
        verifyNoInteractions(lessons, progressRecords);
    }

    @Test
    void refusesProgressForAMissingLesson() {
        when(lessons.findById(30L)).thenReturn(Optional.empty());
        assertThrows(IllegalArgumentException.class,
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
    void readsCourseContentThroughTheOrderedRepositoryQuery() {
        List<CourseModule> expected = List.of(module(20L));
        when(modules.findAllByCourseIdOrderByPositionAsc(10L)).thenReturn(expected);
        assertSame(expected, service.getCourseContent(10L));
        verifyNoInteractions(lessons, progressRecords);
    }
}

