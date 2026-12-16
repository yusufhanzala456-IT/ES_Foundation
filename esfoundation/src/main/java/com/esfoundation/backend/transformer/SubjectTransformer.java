package com.esfoundation.backend.transformer;

import com.esfoundation.backend.dtos.request.SubjectRequest;
import com.esfoundation.backend.dtos.response.SubjectResponse;
import com.esfoundation.backend.model.Course;
import com.esfoundation.backend.model.Subject;
import com.esfoundation.backend.model.Teacher;

public class SubjectTransformer {

    public static Subject subjectRequestToSubject(SubjectRequest request, Course course, Teacher teacher) {
        return Subject.builder()
                .name(request.getName())
                .course(course)
                .teacher(teacher)
                .build();
    }

    public static SubjectResponse subjectToSubjectResponse(Subject subject) {
        return SubjectResponse.builder()
                .subjectId(subject.getSubjectId())
                .name(subject.getName())
                .courseId(subject.getCourse().getCourseId())
                .courseTitle(subject.getCourse().getTitle())
                .teacherId(subject.getTeacher() != null ? subject.getTeacher().getTeacherId() : null)
                .teacherName(subject.getTeacher() != null && subject.getTeacher().getUser() != null
                        ? subject.getTeacher().getUser().getName()
                        : "E.S. Faculty")
                .build();
    }
}