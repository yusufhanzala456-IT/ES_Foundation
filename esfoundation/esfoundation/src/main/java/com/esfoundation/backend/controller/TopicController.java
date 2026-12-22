package com.esfoundation.backend.controller;

import com.esfoundation.backend.dtos.request.TopicRequest;
import com.esfoundation.backend.dtos.response.TopicResponse;
import com.esfoundation.backend.service.TopicService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/topics")
@RequiredArgsConstructor
public class TopicController {

    private final TopicService topicService;

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    public ResponseEntity<TopicResponse> createTopic(@RequestBody TopicRequest request) {
        return new ResponseEntity<>(topicService.createTopic(request), HttpStatus.CREATED);
    }

    @GetMapping("/{topicId}")
    public ResponseEntity<TopicResponse> getTopicById(@PathVariable Long topicId) {
        return ResponseEntity.ok(topicService.getTopicById(topicId));
    }

    @GetMapping("/chapter/{chapterId}")
    public ResponseEntity<List<TopicResponse>> getTopicsByChapterId(@PathVariable Long chapterId) {
        return ResponseEntity.ok(topicService.getTopicsByChapterId(chapterId));
    }

    // Delete topic by ID for authorized staff
    @DeleteMapping("/{topicId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    public ResponseEntity<Void> deleteTopic(@PathVariable Long topicId) {
        topicService.deleteTopic(topicId);
        return ResponseEntity.noContent().build();
    }
}