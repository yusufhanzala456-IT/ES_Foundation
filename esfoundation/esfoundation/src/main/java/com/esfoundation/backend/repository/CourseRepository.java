package com.esfoundation.backend.repository;

import com.esfoundation.backend.enums.ClassLevel;
import com.esfoundation.backend.enums.ExamCategory;
import com.esfoundation.backend.model.Course;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CourseRepository extends JpaRepository<Course, Long> {
    List<Course> findByExamCategoryAndClassLevel(ExamCategory examCategory, ClassLevel classLevel);
    List<Course> findByIsPublishedTrue();
}