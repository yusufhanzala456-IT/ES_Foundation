package com.esfoundation.backend.controller;

import com.esfoundation.backend.dtos.request.ChapterRequest;
import com.esfoundation.backend.dtos.response.ChapterResponse;
import com.esfoundation.backend.service.ChapterService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/chapters")
@RequiredArgsConstructor
public class ChapterController {

    private final ChapterService chapterService;

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    public ResponseEntity<ChapterResponse> createChapter(@RequestBody ChapterRequest request) {
        return new ResponseEntity<>(chapterService.createChapter(request), HttpStatus.CREATED);
    }

    @GetMapping("/{chapterId}")
    public ResponseEntity<ChapterResponse> getChapterById(@PathVariable Long chapterId) {
        return ResponseEntity.ok(chapterService.getChapterById(chapterId));
    }

    @GetMapping("/subject/{subjectId}")
    public ResponseEntity<List<ChapterResponse>> getChaptersBySubjectId(@PathVariable Long subjectId) {
        return ResponseEntity.ok(chapterService.getChaptersBySubjectId(subjectId));
    }

    @DeleteMapping("/{chapterId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    public ResponseEntity<Void> deleteChapter(@PathVariable Long chapterId) {
        chapterService.deleteChapter(chapterId);
        return ResponseEntity.noContent().build();
    }
}