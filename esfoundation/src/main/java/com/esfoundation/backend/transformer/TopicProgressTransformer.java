package com.esfoundation.backend.transformer;

import com.esfoundation.backend.dtos.request.TopicProgressRequest;
import com.esfoundation.backend.dtos.response.TopicProgressResponse;
import com.esfoundation.backend.model.Student;
import com.esfoundation.backend.model.Topic;
import com.esfoundation.backend.model.TopicProgress;

import java.time.LocalDateTime;

public class TopicProgressTransformer {

    public static TopicProgress topicProgressRequestToTopicProgress(
            TopicProgressRequest request, Student student, Topic topic) {
        return TopicProgress.builder()
                .student(student)
                .topic(topic)
                .isCompleted(request.isCompleted())
                .completedAt(request.isCompleted() ? LocalDateTime.now() : null)
                .build();
    }

    public static TopicProgressResponse topicProgressToTopicProgressResponse(TopicProgress progress) {
        return TopicProgressResponse.builder()
                .progressId(progress.getProgressId())
                .studentId(progress.getStudent().getStudentId())
                .studentName(progress.getStudent().getUser().getName())
                .topicId(progress.getTopic().getTopicId())
                .topicTitle(progress.getTopic().getTitle())
                .isCompleted(progress.isCompleted())
                .completedAt(progress.getCompletedAt())
                .build();
    }
}