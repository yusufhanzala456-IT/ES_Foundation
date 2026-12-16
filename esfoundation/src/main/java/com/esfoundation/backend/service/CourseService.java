package com.esfoundation.backend.service;

import com.esfoundation.backend.dtos.request.CourseRequest;
import com.esfoundation.backend.dtos.response.CourseResponse;
import com.esfoundation.backend.enums.ClassLevel;
import com.esfoundation.backend.enums.ExamCategory;
import com.esfoundation.backend.exception.ResourceNotFoundException;
import com.esfoundation.backend.model.Course;
import com.esfoundation.backend.repository.CourseRepository;
import com.esfoundation.backend.transformer.CourseTransformer;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CourseService {

    private final CourseRepository courseRepository;

    public CourseResponse createCourse(CourseRequest request) {
        Course course = CourseTransformer.courseRequestToCourse(request);
        Course savedCourse = courseRepository.save(course);
        return CourseTransformer.courseToCourseResponse(savedCourse);
    }

    public CourseResponse getCourseById(Long courseId) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Course not found with id: " + courseId));
        return CourseTransformer.courseToCourseResponse(course);
    }

    public List<CourseResponse> getAllCourses() {
        return courseRepository.findAll()
                .stream()
                .map(CourseTransformer::courseToCourseResponse)
                .toList();
    }

    public List<CourseResponse> getPublishedCourses() {
        return courseRepository.findByIsPublishedTrue()
                .stream()
                .map(CourseTransformer::courseToCourseResponse)
                .toList();
    }

    public List<CourseResponse> getCoursesByCategoryAndClass(ExamCategory examCategory, ClassLevel classLevel) {
        return courseRepository.findByExamCategoryAndClassLevel(examCategory, classLevel)
                .stream()
                .map(CourseTransformer::courseToCourseResponse)
                .toList();
    }

    public CourseResponse togglePublishStatus(Long courseId, boolean isPublished) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Course not found with id: " + courseId));
        course.setPublished(isPublished);
        return CourseTransformer.courseToCourseResponse(courseRepository.save(course));
    }

    public void deleteCourse(Long courseId) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Course not found with id: " + courseId));
        courseRepository.delete(course);
    }
}