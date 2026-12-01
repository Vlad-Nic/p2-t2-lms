package com.revature.p2.team.lms.enrollment.dto;

import com.revature.p2.team.lms.enrollment.model.QuestionOption;

public record LearnerQuestionOptionResponse(

        Long id,
        String optionText,
        int displayOrder

) {

    public static LearnerQuestionOptionResponse from(
            QuestionOption option) {

        return new LearnerQuestionOptionResponse(
                option.getId(),
                option.getOptionText(),
                option.getDisplayOrder()
        );
    }
}