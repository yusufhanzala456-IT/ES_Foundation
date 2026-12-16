package com.esfoundation.backend.transformer;

import com.esfoundation.backend.model.Course;
import com.esfoundation.backend.model.Enrollment;
import com.esfoundation.backend.model.User;

import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.Map;

public class EnrollmentTransformer {

    public static Enrollment toEnrollment(User user, Course course) {
        Enrollment enrollment = new Enrollment();
        enrollment.setUser(user);
        enrollment.setCourse(course);
        enrollment.setEnrolledAt(LocalDateTime.now());
        return enrollment;
    }

    public static Map<String, Object> toStudentMap(Enrollment enrollment) {
        User user = enrollment.getUser();
        Course course = enrollment.getCourse();

        Map<String, Object> map = new LinkedHashMap<>();
        map.put("enrollmentId", enrollment.getEnrollmentId());
        map.put("courseId", course != null ? course.getCourseId() : null);
        map.put("userId", user != null ? user.getUserId() : null);
        map.put("name", user != null ? user.getName() : "Student");
        map.put("email", user != null ? user.getEmail() : "");
        map.put("enrolledAt", enrollment.getEnrolledAt() != null ? enrollment.getEnrolledAt().toString() : "");
        return map;
    }
}