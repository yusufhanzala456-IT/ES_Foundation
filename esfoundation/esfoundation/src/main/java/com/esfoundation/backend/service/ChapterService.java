package com.esfoundation.backend.service;

import com.esfoundation.backend.dtos.request.ChapterRequest;
import com.esfoundation.backend.dtos.response.ChapterResponse;
import com.esfoundation.backend.exception.ResourceNotFoundException;
import com.esfoundation.backend.model.Chapter;
import com.esfoundation.backend.model.Subject;
import com.esfoundation.backend.repository.ChapterRepository;
import com.esfoundation.backend.repository.SubjectRepository;
import com.esfoundation.backend.security.BatchAccessValidator;
import com.esfoundation.backend.transformer.ChapterTransformer;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ChapterService {

    private final ChapterRepository chapterRepository;
    private final SubjectRepository subjectRepository;
    private final BatchAccessValidator batchAccessValidator;

    public ChapterResponse createChapter(ChapterRequest request) {
        Subject subject = subjectRepository.findById(request.getSubjectId())
                .orElseThrow(() -> new ResourceNotFoundException("Subject not found with id: " + request.getSubjectId()));

        batchAccessValidator.validateCourseManageAccess(subject.getCourse().getCourseId());

        if (request.getSequenceNo() == null) {
            int nextSeq = chapterRepository.findBySubject_SubjectIdOrderBySequenceNoAsc(subject.getSubjectId()).size() + 1;
            request.setSequenceNo(nextSeq);
        }

        Chapter chapter = ChapterTransformer.chapterRequestToChapter(request, subject);
        Chapter savedChapter = chapterRepository.save(chapter);

        return ChapterTransformer.chapterToChapterResponse(savedChapter);
    }

    public ChapterResponse getChapterById(Long chapterId) {
        Chapter chapter = chapterRepository.findById(chapterId)
                .orElseThrow(() -> new ResourceNotFoundException("Chapter not found with id: " + chapterId));
        batchAccessValidator.validateCourseAccess(chapter.getSubject().getCourse().getCourseId());
        return ChapterTransformer.chapterToChapterResponse(chapter);
    }

    public List<ChapterResponse> getChaptersBySubjectId(Long subjectId) {
        Subject subject = subjectRepository.findById(subjectId)
                .orElseThrow(() -> new ResourceNotFoundException("Subject not found with id: " + subjectId));
        batchAccessValidator.validateCourseAccess(subject.getCourse().getCourseId());
        return chapterRepository.findBySubject_SubjectIdOrderBySequenceNoAsc(subjectId)
                .stream()
                .map(ChapterTransformer::chapterToChapterResponse)
                .toList();
    }

    public void deleteChapter(Long chapterId) {
        Chapter chapter = chapterRepository.findById(chapterId)
                .orElseThrow(() -> new ResourceNotFoundException("Chapter not found with id: " + chapterId));
        batchAccessValidator.validateCourseManageAccess(chapter.getSubject().getCourse().getCourseId());
        chapterRepository.delete(chapter);
    }
}