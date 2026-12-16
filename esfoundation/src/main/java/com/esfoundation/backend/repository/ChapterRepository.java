package com.esfoundation.backend.repository;

import com.esfoundation.backend.model.Chapter;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ChapterRepository extends JpaRepository<Chapter, Long> {
    List<Chapter> findBySubject_SubjectIdOrderBySequenceNoAsc(Long subjectId);
}