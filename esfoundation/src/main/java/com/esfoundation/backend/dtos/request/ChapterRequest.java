package com.esfoundation.backend.dtos.request;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ChapterRequest {
    private String name;
    private Integer sequenceNo;
    private Long subjectId;
}