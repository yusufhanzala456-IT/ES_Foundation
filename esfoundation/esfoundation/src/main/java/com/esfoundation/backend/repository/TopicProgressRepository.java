package com.esfoundation.backend.repository;

import com.esfoundation.backend.model.TopicProgress;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface TopicProgressRepository extends JpaRepository<TopicProgress, Long> {
    Optional<TopicProgress> findByStudent_StudentIdAndTopic_TopicId(Long studentId, Long topicId);
    List<TopicProgress> findByStudent_StudentId(Long studentId);
}