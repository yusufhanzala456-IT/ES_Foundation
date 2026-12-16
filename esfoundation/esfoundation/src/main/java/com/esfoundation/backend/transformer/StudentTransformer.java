package com.esfoundation.backend.transformer;

import com.esfoundation.backend.dtos.request.StudentRequest;
import com.esfoundation.backend.dtos.response.StudentResponse;
import com.esfoundation.backend.enums.Role;
import com.esfoundation.backend.model.Student;
import com.esfoundation.backend.model.User;

public class StudentTransformer {

    public static User studentRequestToUser(StudentRequest request) {
        return User.builder()
                .name(request.getName())
                .email(request.getEmail())
                .password(request.getPassword())
                .role(Role.STUDENT)
                .isActive(true)
                .build();
    }

    public static Student studentRequestToStudent(StudentRequest request, User user) {
        return Student.builder()
                .user(user)
                .targetExam(request.getTargetExam())
                .classLevel(request.getClassLevel())
                .phoneNumber(request.getPhoneNumber())
                .build();
    }

    public static StudentResponse studentToStudentResponse(Student student) {
        return StudentResponse.builder()
                .studentId(student.getStudentId())
                .userId(student.getUser().getUserId())
                .name(student.getUser().getName())
                .email(student.getUser().getEmail())
                .targetExam(student.getTargetExam())
                .classLevel(student.getClassLevel())
                .phoneNumber(student.getPhoneNumber())
                .isActive(student.getUser().isActive())
                .createdAt(student.getUser().getCreatedAt())
                .build();
    }
}