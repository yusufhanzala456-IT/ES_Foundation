package com.esfoundation.backend.service;

import com.esfoundation.backend.dtos.request.NoteRequest;
import com.esfoundation.backend.dtos.response.NoteResponse;
import com.esfoundation.backend.exception.ResourceNotFoundException;
import com.esfoundation.backend.model.Chapter;
import com.esfoundation.backend.model.Note;
import com.esfoundation.backend.repository.ChapterRepository;
import com.esfoundation.backend.repository.NoteRepository;
import com.esfoundation.backend.security.BatchAccessValidator;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class NoteService {

    private final NoteRepository noteRepository;
    private final ChapterRepository chapterRepository;
    private final BatchAccessValidator batchAccessValidator;

    private Long resolveCourseId(Chapter chapter) {
        return chapter.getSubject().getCourse().getCourseId();
    }

    private NoteResponse toResponse(Note note) {
        Chapter chapter = note.getChapter();
        Long subjectId = chapter.getSubject().getSubjectId();
        Long courseId = resolveCourseId(chapter);

        return NoteResponse.builder()
                .noteId(note.getNoteId())
                .chapterId(chapter.getChapterId())
                .chapterTitle(chapter.getName())
                .subjectId(subjectId)
                .courseId(courseId)
                .title(note.getTitle())
                .content(note.getContent())
                .fileUrl(note.getFileUrl())
                .createdAt(note.getCreatedAt())
                .build();
    }

    public NoteResponse createNote(NoteRequest request) {
        if (request == null || request.getChapterId() == null) {
            throw new IllegalArgumentException("chapterId is required");
        }
        if (request.getTitle() == null || request.getTitle().isBlank()) {
            throw new IllegalArgumentException("Note title is required");
        }

        Chapter chapter = chapterRepository.findById(request.getChapterId())
                .orElseThrow(() -> new ResourceNotFoundException("Chapter not found with id: " + request.getChapterId()));

        batchAccessValidator.validateCourseManageAccess(resolveCourseId(chapter));

        Note note = Note.builder()
                .chapter(chapter)
                .title(request.getTitle().trim())
                .content(request.getContent())
                .fileUrl(request.getFileUrl())
                .build();

        return toResponse(noteRepository.save(note));
    }

    public NoteResponse getNoteById(Long noteId) {
        Note note = noteRepository.findById(noteId)
                .orElseThrow(() -> new ResourceNotFoundException("Note not found with id: " + noteId));

        batchAccessValidator.validateCourseAccess(resolveCourseId(note.getChapter()));
        return toResponse(note);
    }

    public List<NoteResponse> getNotesByChapterId(Long chapterId) {
        Chapter chapter = chapterRepository.findById(chapterId)
                .orElseThrow(() -> new ResourceNotFoundException("Chapter not found with id: " + chapterId));

        batchAccessValidator.validateCourseAccess(resolveCourseId(chapter));

        return noteRepository.findByChapter_ChapterIdOrderByCreatedAtAsc(chapterId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public void deleteNote(Long noteId) {
        Note note = noteRepository.findById(noteId)
                .orElseThrow(() -> new ResourceNotFoundException("Note not found with id: " + noteId));

        batchAccessValidator.validateCourseManageAccess(resolveCourseId(note.getChapter()));
        noteRepository.delete(note);
    }
}