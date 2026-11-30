package com.revature.p2.team.lms.enrollment;

import com.revature.p2.team.lms.enrollment.model.Assessment;
import com.revature.p2.team.lms.enrollment.model.Question;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class QuestionTest {

    private final Assessment assessment =
            new Assessment(100L, "Java Fundamentals");

    @Test
    void constructor_shouldSetQuestionFields() {

        Question question = new Question(
                assessment,
                "What is inheritance?",
                1);

        assertSame(assessment, question.getAssessment());

        assertEquals(
                "What is inheritance?",
                question.getQuestionText());

        assertEquals(1, question.getDisplayOrder());
    }

    @Test
    void newQuestion_shouldHaveDefaultValues() {

        Question question = new Question(
                assessment, "Sample question", 1);

        assertEquals(1, question.getPoints());
        assertTrue(question.isActive());
    }

    @Test
    void setters_shouldUpdateQuestionDetails() {

        Question question = new Question(
                assessment, "Original question", 1);

        question.setQuestionText("Updated question");
        question.setPoints(5);
        question.setDisplayOrder(2);

        assertEquals(
                "Updated question",
                question.getQuestionText());

        assertEquals(5, question.getPoints());
        assertEquals(2, question.getDisplayOrder());
    }

    @Test
    void setPoints_shouldRejectZero() {

        Question question = new Question(
                assessment, "Sample question", 1);

        assertThrows(
                IllegalArgumentException.class,
                () -> question.setPoints(0));
    }

    @Test
    void setPoints_shouldRejectNegativeValue() {

        Question question = new Question(
                assessment, "Sample question", 1);

        assertThrows(
                IllegalArgumentException.class,
                () -> question.setPoints(-1));
    }

    @Test
    void setDisplayOrder_shouldRejectInvalidValue() {

        Question question = new Question(
                assessment, "Sample question", 1);

        assertThrows(
                IllegalArgumentException.class,
                () -> question.setDisplayOrder(0));
    }

    @Test
    void constructor_shouldRejectInvalidDisplayOrder() {

        assertThrows(
                IllegalArgumentException.class,
                () -> new Question(
                        assessment, "Sample question", 0));
    }

    @Test
    void setActive_shouldSupportSoftDeletion() {

        Question question = new Question(
                assessment, "Sample question", 1);

        question.setActive(false);

        assertFalse(question.isActive());
    }
}