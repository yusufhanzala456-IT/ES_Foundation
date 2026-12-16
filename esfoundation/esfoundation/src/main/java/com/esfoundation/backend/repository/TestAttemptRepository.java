package com.esfoundation.backend.repository;

import com.esfoundation.backend.model.TestAttempt;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TestAttemptRepository extends JpaRepository<TestAttempt, Long> {
    List<TestAttempt> findByTestIdOrderByScoreDescSubmittedAtAsc(Long testId);
    List<TestAttempt> findByStudentEmailIgnoreCaseOrderBySubmittedAtDesc(String studentEmail);
}