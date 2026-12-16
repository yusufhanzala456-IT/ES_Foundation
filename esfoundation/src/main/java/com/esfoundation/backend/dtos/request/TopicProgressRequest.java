package com.esfoundation.backend.dtos.request;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TopicProgressRequest {
    private Long studentId;
    private Long topicId;
    private boolean isCompleted;
}