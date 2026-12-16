package com.esfoundation.backend.transformer;

import com.esfoundation.backend.dtos.request.CourseRequest;
import com.esfoundation.backend.dtos.response.CourseResponse;
import com.esfoundation.backend.enums.ClassLevel;
import com.esfoundation.backend.enums.ExamCategory;
import com.esfoundation.backend.model.Course;

public class CourseTransformer {

    public static Course courseRequestToCourse(CourseRequest request) {
        return Course.builder()
                .title(request.getTitle())
                .subjectsSummary(request.getSubjectsSummary())
                .description(request.getDescription())
                .examCategory(request.getExamCategory() != null ? request.getExamCategory() : ExamCategory.JEE)
                .classLevel(request.getClassLevel() != null ? request.getClassLevel() : ClassLevel.TWELFTH)
                .language(request.getLanguage() != null ? request.getLanguage() : "HINGLISH")
                .startDate(request.getStartDate())
                .price(request.getPrice())
                .originalPrice(request.getOriginalPrice())
                .thumbnailUrl(request.getThumbnailUrl())
                .trending(request.isTrending())
                .isPublished(true)
                .build();
    }

    public static CourseResponse courseToCourseResponse(Course course) {
        return CourseResponse.builder()
                .courseId(course.getCourseId())
                .title(course.getTitle())
                .subjectsSummary(course.getSubjectsSummary())
                .description(course.getDescription())
                .examCategory(course.getExamCategory())
                .classLevel(course.getClassLevel())
                .language(course.getLanguage())
                .startDate(course.getStartDate())
                .price(course.getPrice())
                .originalPrice(course.getOriginalPrice())
                .thumbnailUrl(course.getThumbnailUrl())
                .trending(course.isTrending())
                .isPublished(course.isPublished())
                .createdAt(course.getCreatedAt())
                .build();
    }
}