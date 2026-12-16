package com.esfoundation.backend.controller;

import com.esfoundation.backend.service.EnrollmentService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/enrollments")
@RequiredArgsConstructor
public class EnrollmentController {

    private final EnrollmentService enrollmentService;

    @PostMapping("/{courseId}")
    public ResponseEntity<Object> enrollInBatch(@PathVariable Long courseId) {
        return ResponseEntity.ok(enrollmentService.enrollCurrentUser(courseId));
    }

    @GetMapping("/my")
    public ResponseEntity<Object> getMyEnrollments() {
        return ResponseEntity.ok(enrollmentService.getMyEnrolledCourseIds());
    }

    @GetMapping("/course/{courseId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    public ResponseEntity<Object> getBatchStudents(@PathVariable Long courseId) {
        return ResponseEntity.ok(enrollmentService.getEnrolledStudentsForCourse(courseId));
    }
}