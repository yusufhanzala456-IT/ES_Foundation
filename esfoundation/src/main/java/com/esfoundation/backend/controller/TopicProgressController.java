package com.esfoundation.backend.controller;

import com.esfoundation.backend.dtos.request.TopicProgressRequest;
import com.esfoundation.backend.dtos.response.TopicProgressResponse;
import com.esfoundation.backend.service.TopicProgressService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/progress")
@RequiredArgsConstructor
public class TopicProgressController {

    private final TopicProgressService topicProgressService;

    @PostMapping
    public ResponseEntity<TopicProgressResponse> markTopicProgress(@RequestBody TopicProgressRequest request) {
        return ResponseEntity.ok(topicProgressService.markTopicProgress(request));
    }

    @GetMapping("/student/{studentId}")
    public ResponseEntity<List<TopicProgressResponse>> getProgressByStudentId(@PathVariable Long studentId) {
        return ResponseEntity.ok(topicProgressService.getProgressByStudentId(studentId));
    }
}