package com.esfoundation.backend.service;

import com.esfoundation.backend.model.Course;
import com.esfoundation.backend.model.Enrollment;
import com.esfoundation.backend.model.User;
import com.esfoundation.backend.repository.CourseRepository;
import com.esfoundation.backend.repository.EnrollmentRepository;
import com.esfoundation.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class EnrollmentService {

    private final EnrollmentRepository enrollmentRepository;
    private final UserRepository userRepository;
    private final CourseRepository courseRepository;

    private User getCurrentUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found: " + email));
    }

    public Map<String, Object> enrollCurrentUser(Long courseId) {
        User user = getCurrentUser();
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new RuntimeException("Batch not found with id: " + courseId));

        if (!enrollmentRepository.existsByUser_UserIdAndCourse_CourseId(user.getUserId(), courseId)) {
            Enrollment enrollment = new Enrollment();
            enrollment.setUser(user);
            enrollment.setCourse(course);
            enrollment.setEnrolledAt(LocalDateTime.now());
            enrollment.setAmountPaid(0.0);
            enrollmentRepository.save(enrollment);
        }

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("courseId", courseId);
        res.put("enrolled", true);
        return res;
    }

    public List<Long> getMyEnrolledCourseIds() {
        User user = getCurrentUser();
        List<Enrollment> enrollments = enrollmentRepository.findByUser_UserId(user.getUserId());
        List<Long> ids = new ArrayList<>();
        for (Enrollment e : enrollments) {
            ids.add(e.getCourse().getCourseId());
        }
        return ids;
    }

    public List<Object> getEnrolledStudentsForCourse(Long courseId) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new RuntimeException("Batch not found with id: " + courseId));
        List<Enrollment> enrollments = enrollmentRepository.findByCourse_CourseId(course.getCourseId());
        List<Object> students = new ArrayList<>();
        for (Enrollment e : enrollments) {
            User u = e.getUser();
            Map<String, Object> item = new LinkedHashMap<>();
            item.put("enrollmentId", e.getEnrollmentId());
            item.put("userId", u != null ? u.getUserId() : null);
            item.put("name", u != null ? u.getName() : "Student");
            item.put("email", u != null ? u.getEmail() : "");
            item.put("enrolledAt", e.getEnrolledAt() != null ? e.getEnrolledAt().toString() : "");
            students.add(item);
        }
        return students;
    }
}