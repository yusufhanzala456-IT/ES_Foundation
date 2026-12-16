package com.esfoundation.backend.service;

import com.esfoundation.backend.dtos.request.SubjectRequest;
import com.esfoundation.backend.dtos.response.SubjectResponse;
import com.esfoundation.backend.exception.ResourceNotFoundException;
import com.esfoundation.backend.model.Course;
import com.esfoundation.backend.model.Subject;
import com.esfoundation.backend.model.Teacher;
import com.esfoundation.backend.repository.CourseRepository;
import com.esfoundation.backend.repository.SubjectRepository;
import com.esfoundation.backend.repository.TeacherRepository;
import com.esfoundation.backend.security.BatchAccessValidator;
import com.esfoundation.backend.transformer.SubjectTransformer;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class SubjectService {

    private final SubjectRepository subjectRepository;
    private final CourseRepository courseRepository;
    private final TeacherRepository teacherRepository;
    private final BatchAccessValidator batchAccessValidator;

    public SubjectResponse createSubject(SubjectRequest request) {
        batchAccessValidator.validateCourseManageAccess(request.getCourseId());

        Course course = courseRepository.findById(request.getCourseId())
                .orElseThrow(() -> new ResourceNotFoundException("Course not found with id: " + request.getCourseId()));

        Teacher teacher = null;
        if (request.getTeacherId() != null) {
            teacher = teacherRepository.findById(request.getTeacherId()).orElse(null);
        } else {
            teacher = batchAccessValidator.getCurrentTeacherIfPresent();
        }

        Subject subject = SubjectTransformer.subjectRequestToSubject(request, course, teacher);
        Subject savedSubject = subjectRepository.save(subject);

        return SubjectTransformer.subjectToSubjectResponse(savedSubject);
    }

    public SubjectResponse getSubjectById(Long subjectId) {
        Subject subject = subjectRepository.findById(subjectId)
                .orElseThrow(() -> new ResourceNotFoundException("Subject not found with id: " + subjectId));
        batchAccessValidator.validateCourseAccess(subject.getCourse().getCourseId());
        return SubjectTransformer.subjectToSubjectResponse(subject);
    }

    public List<SubjectResponse> getSubjectsByCourseId(Long courseId) {
        batchAccessValidator.validateCourseAccess(courseId);
        return subjectRepository.findByCourse_CourseId(courseId)
                .stream()
                .map(SubjectTransformer::subjectToSubjectResponse)
                .toList();
    }

    public List<SubjectResponse> getSubjectsByTeacherId(Long teacherId) {
        return subjectRepository.findByTeacher_TeacherId(teacherId)
                .stream()
                .map(SubjectTransformer::subjectToSubjectResponse)
                .toList();
    }

    public void deleteSubject(Long subjectId) {
        Subject subject = subjectRepository.findById(subjectId)
                .orElseThrow(() -> new ResourceNotFoundException("Subject not found with id: " + subjectId));
        batchAccessValidator.validateCourseManageAccess(subject.getCourse().getCourseId());
        subjectRepository.delete(subject);
    }
}