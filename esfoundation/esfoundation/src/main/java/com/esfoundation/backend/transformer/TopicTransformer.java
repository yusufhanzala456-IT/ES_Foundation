package com.esfoundation.backend.transformer;

import com.esfoundation.backend.dtos.request.TopicRequest;
import com.esfoundation.backend.dtos.response.TopicResponse;
import com.esfoundation.backend.model.Chapter;
import com.esfoundation.backend.model.Topic;

public class TopicTransformer {

    public static Topic topicRequestToTopic(TopicRequest request, Chapter chapter) {
        return Topic.builder()
                .title(request.getTitle())
                .videoUrl(request.getVideoUrl())
                .notesPdfUrl(request.getNotesPdfUrl())
                .sequenceNo(request.getSequenceNo())
                .isFreeDemo(request.isFreeDemo())
                .chapter(chapter)
                .build();
    }

    public static TopicResponse topicToTopicResponse(Topic topic) {
        return TopicResponse.builder()
                .topicId(topic.getTopicId())
                .title(topic.getTitle())
                .videoUrl(topic.getVideoUrl())
                .notesPdfUrl(topic.getNotesPdfUrl())
                .sequenceNo(topic.getSequenceNo())
                .isFreeDemo(topic.isFreeDemo())
                .chapterId(topic.getChapter().getChapterId())
                .chapterName(topic.getChapter().getName())
                .build();
    }
}