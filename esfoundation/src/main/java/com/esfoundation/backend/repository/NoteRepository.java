package com.esfoundation.backend.repository;

import com.esfoundation.backend.model.Note;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface NoteRepository extends JpaRepository<Note, Long> {
    List<Note> findByChapter_ChapterIdOrderByCreatedAtAsc(Long chapterId);
}