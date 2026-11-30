package com.revature.p2.team.lms.enrollment.repository;

import com.revature.p2.team.lms.enrollment.model.QuestionOption;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface QuestionOptionRepository
        extends JpaRepository<QuestionOption, Long> {

    Optional<QuestionOption> findByIdAndIsActiveTrue(
            Long id);

    List<QuestionOption>
            findByQuestion_IdAndIsActiveTrueOrderByDisplayOrderAscIdAsc(
                    Long questionId);

    long countByQuestion_IdAndIsActiveTrue(
            Long questionId);

    long countByQuestion_IdAndIsCorrectTrueAndIsActiveTrue(
            Long questionId);
}