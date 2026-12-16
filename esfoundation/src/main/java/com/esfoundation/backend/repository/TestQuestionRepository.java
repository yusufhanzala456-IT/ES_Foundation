package com.esfoundation.backend.repository;

import com.esfoundation.backend.model.TestQuestion;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TestQuestionRepository extends JpaRepository<TestQuestion, Long> {
    List<TestQuestion> findByTestSeries_TestId(Long testId);
}