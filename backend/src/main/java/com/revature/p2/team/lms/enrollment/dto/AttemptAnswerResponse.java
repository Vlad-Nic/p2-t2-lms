package com.revature.p2.team.lms.enrollment.dto;

import com.revature.p2.team.lms.enrollment.model.AttemptAnswer;

public record AttemptAnswerResponse(

        Long id,
        Long questionId,
        Long selectedOptionId,
        int awardedPoints

) {

    public static AttemptAnswerResponse from(
            AttemptAnswer answer) {

        return new AttemptAnswerResponse(
                answer.getId(),
                answer.getQuestion().getId(),
                answer.getSelectedOption().getId(),
                answer.getAwardedPoints());
    }
}