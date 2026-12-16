package com.esfoundation.backend.repository;

import com.esfoundation.backend.model.Subject;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SubjectRepository extends JpaRepository<Subject, Long> {
    List<Subject> findByCourse_CourseId(Long courseId);
    List<Subject> findByTeacher_TeacherId(Long teacherId);
}