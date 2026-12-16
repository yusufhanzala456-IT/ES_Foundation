package com.esfoundation.backend.transformer;

import com.esfoundation.backend.dtos.request.ChapterRequest;
import com.esfoundation.backend.dtos.response.ChapterResponse;
import com.esfoundation.backend.model.Chapter;
import com.esfoundation.backend.model.Subject;

public class ChapterTransformer {

    public static Chapter chapterRequestToChapter(ChapterRequest request, Subject subject) {
        return Chapter.builder()
                .name(request.getName())
                .sequenceNo(request.getSequenceNo())
                .subject(subject)
                .build();
    }

    public static ChapterResponse chapterToChapterResponse(Chapter chapter) {
        return ChapterResponse.builder()
                .chapterId(chapter.getChapterId())
                .name(chapter.getName())
                .sequenceNo(chapter.getSequenceNo())
                .subjectId(chapter.getSubject().getSubjectId())
                .subjectName(chapter.getSubject().getName())
                .build();
    }
}