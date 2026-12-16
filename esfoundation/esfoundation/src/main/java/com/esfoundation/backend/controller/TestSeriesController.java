package com.esfoundation.backend.controller;

import com.esfoundation.backend.model.TestAttempt;
import com.esfoundation.backend.model.TestQuestion;
import com.esfoundation.backend.model.TestSeries;
import com.esfoundation.backend.service.TestSeriesService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/tests")
@RequiredArgsConstructor
public class TestSeriesController {

    private final TestSeriesService testSeriesService;

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    public ResponseEntity<TestSeries> createTest(@RequestBody Map<String, Object> request) {
        return new ResponseEntity<>(testSeriesService.createTest(request), HttpStatus.CREATED);
    }

    @GetMapping
    public ResponseEntity<List<TestSeries>> getTests(
            @RequestParam(required = false) String exam,
            @RequestParam(required = false) Long courseId,
            Principal principal
    ) {
        return ResponseEntity.ok(testSeriesService.getTests(exam, courseId, principal));
    }

    @DeleteMapping("/{testId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    public ResponseEntity<Void> deleteTest(@PathVariable Long testId) {
        testSeriesService.deleteTest(testId);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{testId}/questions")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    public ResponseEntity<TestQuestion> addQuestion(
            @PathVariable Long testId,
            @RequestBody Map<String, Object> request
    ) {
        return new ResponseEntity<>(testSeriesService.addQuestion(testId, request), HttpStatus.CREATED);
    }

    @DeleteMapping("/questions/{questionId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    public ResponseEntity<Void> deleteQuestion(@PathVariable Long questionId) {
        testSeriesService.deleteQuestion(questionId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{testId}/questions")
    public ResponseEntity<List> getQuestions(@PathVariable Long testId, Principal principal) {
        return ResponseEntity.ok(testSeriesService.getQuestionsForTest(testId, principal));
    }

    @GetMapping("/{testId}/manage-questions")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    public ResponseEntity<List> getManageQuestions(@PathVariable Long testId) {
        return ResponseEntity.ok(testSeriesService.getQuestionsForManage(testId));
    }

    @PostMapping("/{testId}/submit")
    public ResponseEntity submitTest(
            @PathVariable Long testId,
            @RequestBody Map<String, Object> request,
            Principal principal
    ) {
        return ResponseEntity.ok(testSeriesService.submitTest(testId, request, principal));
    }

    @GetMapping("/{testId}/leaderboard")
    public ResponseEntity<List<TestAttempt>> getLeaderboard(@PathVariable Long testId, Principal principal) {
        return ResponseEntity.ok(testSeriesService.getLeaderboard(testId, principal));
    }

    @GetMapping("/my-attempts")
    public ResponseEntity<List<TestAttempt>> getMyAttempts(Principal principal) {
        return ResponseEntity.ok(testSeriesService.getMyAttempts(principal));
    }
}