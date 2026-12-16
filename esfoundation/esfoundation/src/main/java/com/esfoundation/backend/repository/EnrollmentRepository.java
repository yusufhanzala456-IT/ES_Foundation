package com.esfoundation.backend.repository;

import com.esfoundation.backend.model.Enrollment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface EnrollmentRepository extends JpaRepository<Enrollment, Long> {
    boolean existsByUser_UserIdAndCourse_CourseId(Long userId, Long courseId);
    List<Enrollment> findByUser_UserId(Long userId);
    List<Enrollment> findByCourse_CourseId(Long courseId);
}