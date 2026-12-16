package com.esfoundation.backend.dtos.request;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TopicRequest {
    private String title;
    private String videoUrl;
    private String notesPdfUrl;
    private Integer sequenceNo;
    private boolean isFreeDemo;
    private Long chapterId;
}