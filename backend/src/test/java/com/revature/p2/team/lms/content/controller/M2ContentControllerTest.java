package com.revature.p2.team.lms.content.controller;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import com.revature.p2.team.lms.content.domain.*;
import com.revature.p2.team.lms.content.dto.*;
import com.revature.p2.team.lms.content.service.ContentService;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

// Direct mapping tests, not a claim that HTTP routing or JWT security is verified.
class ContentControllerTest {
    private final ContentService service = mock(ContentService.class);
    private final ContentController controller = new ContentController(service);

    @Test
    void mapsTheCompleteModuleLessonResourceGraphWithoutLosingFields() {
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
        when(service.getCourseContent(10L)).thenReturn(List.of(module));

        var response = controller.getCourseContent(10L);

        assertEquals(200, response.getStatusCode().value());
        List<ModuleResponse> body = response.getBody();
        assertNotNull(body);
        assertEquals(1, body.size());
        ModuleResponse mapped = body.getFirst();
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
        verify(service).getCourseContent(10L);
    }

    @Test
    void returnsARealEmptyListForAnEmptyCourse() {
        when(service.getCourseContent(10L)).thenReturn(List.of());
        var response = controller.getCourseContent(10L);
        assertEquals(200, response.getStatusCode().value());
        assertEquals(List.of(), response.getBody());
    }

    @Test
    void doesNotTurnServiceFailuresIntoInventedSuccessfulContent() {
        RuntimeException failure = new IllegalStateException("Unavailable");
        when(service.getCourseContent(10L)).thenThrow(failure);
        assertSame(failure,
                assertThrows(IllegalStateException.class, () -> controller.getCourseContent(10L)));
    }
}
