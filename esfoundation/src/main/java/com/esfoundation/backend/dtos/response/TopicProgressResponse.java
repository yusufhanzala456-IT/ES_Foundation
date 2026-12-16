package com.esfoundation.backend.dtos.response;

import lombok.*;
import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TopicProgressResponse {
    private Long progressId;
    private Long studentId;
    private String studentName;
    private Long topicId;
    private String topicTitle;
    private boolean isCompleted;
    private LocalDateTime completedAt;
}