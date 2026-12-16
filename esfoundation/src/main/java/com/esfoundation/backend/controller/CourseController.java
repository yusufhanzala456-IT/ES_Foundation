package com.esfoundation.backend.controller;

import com.esfoundation.backend.dtos.request.CourseRequest;
import com.esfoundation.backend.dtos.response.CourseResponse;
import com.esfoundation.backend.enums.ClassLevel;
import com.esfoundation.backend.enums.ExamCategory;
import com.esfoundation.backend.service.CourseService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/courses")
@RequiredArgsConstructor
public class CourseController {

    private final CourseService courseService;

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<CourseResponse> createCourse(@RequestBody CourseRequest request) {
        return new ResponseEntity<>(courseService.createCourse(request), HttpStatus.CREATED);
    }

    @GetMapping("/{courseId}")
    public ResponseEntity<CourseResponse> getCourseById(@PathVariable Long courseId) {
        return ResponseEntity.ok(courseService.getCourseById(courseId));
    }

    @GetMapping
    public ResponseEntity<List<CourseResponse>> getAllCourses() {
        return ResponseEntity.ok(courseService.getAllCourses());
    }

    @GetMapping("/published")
    public ResponseEntity<List<CourseResponse>> getPublishedCourses() {
        return ResponseEntity.ok(courseService.getPublishedCourses());
    }

    @GetMapping("/filter")
    public ResponseEntity<List<CourseResponse>> getCoursesByCategoryAndClass(
            @RequestParam ExamCategory examCategory,
            @RequestParam ClassLevel classLevel) {
        return ResponseEntity.ok(courseService.getCoursesByCategoryAndClass(examCategory, classLevel));
    }

    @PatchMapping("/{courseId}/publish")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    public ResponseEntity<CourseResponse> togglePublishStatus(
            @PathVariable Long courseId,
            @RequestParam boolean isPublished) {
        return ResponseEntity.ok(courseService.togglePublishStatus(courseId, isPublished));
    }

    @DeleteMapping("/{courseId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteCourse(@PathVariable Long courseId) {
        courseService.deleteCourse(courseId);
        return ResponseEntity.noContent().build();
    }
}