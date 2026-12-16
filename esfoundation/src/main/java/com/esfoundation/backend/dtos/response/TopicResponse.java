package com.esfoundation.backend.dtos.response;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TopicResponse {
    private Long topicId;
    private String title;
    private String videoUrl;
    private String notesPdfUrl;
    private Integer sequenceNo;
    private boolean isFreeDemo;
    private Long chapterId;
    private String chapterName;
}