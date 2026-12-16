package com.esfoundation.backend.dtos.response;

import lombok.*;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class NoteResponse {
    private Long noteId;
    private Long chapterId;
    private String chapterTitle;
    private Long subjectId;
    private Long courseId;
    private String title;
    private String content;
    private String fileUrl;
    private LocalDateTime createdAt;
}