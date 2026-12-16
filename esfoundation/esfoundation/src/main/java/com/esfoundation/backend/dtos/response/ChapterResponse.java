package com.esfoundation.backend.dtos.response;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ChapterResponse {
    private Long chapterId;
    private String name;
    private Integer sequenceNo;
    private Long subjectId;
    private String subjectName;
}