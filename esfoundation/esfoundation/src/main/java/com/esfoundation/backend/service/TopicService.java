package com.esfoundation.backend.service;

import com.esfoundation.backend.dtos.request.TopicRequest;
import com.esfoundation.backend.dtos.response.TopicResponse;
import com.esfoundation.backend.exception.ResourceNotFoundException;
import com.esfoundation.backend.model.Chapter;
import com.esfoundation.backend.model.Topic;
import com.esfoundation.backend.repository.ChapterRepository;
import com.esfoundation.backend.repository.TopicRepository;
import com.esfoundation.backend.security.BatchAccessValidator;
import com.esfoundation.backend.transformer.TopicTransformer;
import jakarta.persistence.EntityManager;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class TopicService {

    private final TopicRepository topicRepository;
    private final ChapterRepository chapterRepository;
    private final BatchAccessValidator batchAccessValidator;
    private final EntityManager entityManager;

    public TopicResponse createTopic(TopicRequest request) {
        Chapter chapter = chapterRepository.findById(request.getChapterId())
                .orElseThrow(() -> new ResourceNotFoundException("Chapter not found with id: " + request.getChapterId()));

        batchAccessValidator.validateCourseManageAccess(chapter.getSubject().getCourse().getCourseId());

        if (request.getSequenceNo() == null) {
            int nextSeq = topicRepository.findByChapter_ChapterIdOrderBySequenceNoAsc(chapter.getChapterId()).size() + 1;
            request.setSequenceNo(nextSeq);
        }

        Topic topic = TopicTransformer.topicRequestToTopic(request, chapter);
        Topic savedTopic = topicRepository.save(topic);

        return TopicTransformer.topicToTopicResponse(savedTopic);
    }

    public TopicResponse getTopicById(Long topicId) {
        Topic topic = topicRepository.findById(topicId)
                .orElseThrow(() -> new ResourceNotFoundException("Topic not found with id: " + topicId));
        return TopicTransformer.topicToTopicResponse(topic);
    }

    public List<TopicResponse> getTopicsByChapterId(Long chapterId) {
        return topicRepository.findByChapter_ChapterIdOrderBySequenceNoAsc(chapterId)
                .stream()
                .map(TopicTransformer::topicToTopicResponse)
                .toList();
    }

    @Transactional
    public void deleteTopic(Long topicId) {
        Topic topic = topicRepository.findById(topicId)
                .orElseThrow(() -> new ResourceNotFoundException("Topic not found with id: " + topicId));

        batchAccessValidator.validateCourseManageAccess(topic.getChapter().getSubject().getCourse().getCourseId());

        entityManager.createNativeQuery("DELETE FROM topic_progress WHERE topic_id = :topicId")
                .setParameter("topicId", topicId)
                .executeUpdate();

        topicRepository.delete(topic);
    }
}