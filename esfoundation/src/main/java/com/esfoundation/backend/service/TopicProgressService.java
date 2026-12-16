package com.esfoundation.backend.service;

import com.esfoundation.backend.dtos.request.TopicProgressRequest;
import com.esfoundation.backend.dtos.response.TopicProgressResponse;
import com.esfoundation.backend.exception.ResourceNotFoundException;
import com.esfoundation.backend.model.Student;
import com.esfoundation.backend.model.Topic;
import com.esfoundation.backend.model.TopicProgress;
import com.esfoundation.backend.repository.StudentRepository;
import com.esfoundation.backend.repository.TopicProgressRepository;
import com.esfoundation.backend.repository.TopicRepository;
import com.esfoundation.backend.transformer.TopicProgressTransformer;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class TopicProgressService {

    private final TopicProgressRepository topicProgressRepository;
    private final StudentRepository studentRepository;
    private final TopicRepository topicRepository;

    @Transactional
    public TopicProgressResponse markTopicProgress(TopicProgressRequest request) {
        Student student = studentRepository.findById(request.getStudentId())
                .orElseThrow(() -> new ResourceNotFoundException("Student not found with id: " + request.getStudentId()));

        Topic topic = topicRepository.findById(request.getTopicId())
                .orElseThrow(() -> new ResourceNotFoundException("Topic not found with id: " + request.getTopicId()));

        TopicProgress progress = topicProgressRepository
                .findByStudent_StudentIdAndTopic_TopicId(request.getStudentId(), request.getTopicId())
                .map(existing -> {
                    existing.setCompleted(request.isCompleted());
                    existing.setCompletedAt(request.isCompleted() ? LocalDateTime.now() : null);
                    return existing;
                })
                .orElseGet(() -> TopicProgressTransformer.topicProgressRequestToTopicProgress(request, student, topic));

        TopicProgress savedProgress = topicProgressRepository.save(progress);
        return TopicProgressTransformer.topicProgressToTopicProgressResponse(savedProgress);
    }

    public List<TopicProgressResponse> getProgressByStudentId(Long studentId) {
        return topicProgressRepository.findByStudent_StudentId(studentId)
                .stream()
                .map(TopicProgressTransformer::topicProgressToTopicProgressResponse)
                .toList();
    }
}