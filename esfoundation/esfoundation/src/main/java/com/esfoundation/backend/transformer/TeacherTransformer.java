package com.esfoundation.backend.transformer;

import com.esfoundation.backend.dtos.request.TeacherRequest;
import com.esfoundation.backend.dtos.response.TeacherResponse;
import com.esfoundation.backend.enums.Role;
import com.esfoundation.backend.model.Teacher;
import com.esfoundation.backend.model.User;

public class TeacherTransformer {

    public static User teacherRequestToUser(TeacherRequest request) {
        return User.builder()
                .name(request.getName())
                .email(request.getEmail())
                .password(request.getPassword())
                .role(Role.TEACHER)
                .isActive(true)
                .build();
    }

    public static Teacher teacherRequestToTeacher(TeacherRequest request, User user) {
        return Teacher.builder()
                .user(user)
                .qualification(request.getQualification())
                .experienceYears(request.getExperienceYears())
                .bio(request.getBio())
                .phoneNumber(request.getPhoneNumber())
                .build();
    }

    public static TeacherResponse teacherToTeacherResponse(Teacher teacher) {
        return TeacherResponse.builder()
                .teacherId(teacher.getTeacherId())
                .userId(teacher.getUser().getUserId())
                .name(teacher.getUser().getName())
                .email(teacher.getUser().getEmail())
                .qualification(teacher.getQualification())
                .experienceYears(teacher.getExperienceYears())
                .bio(teacher.getBio())
                .phoneNumber(teacher.getPhoneNumber())
                .isActive(teacher.getUser().isActive())
                .createdAt(teacher.getUser().getCreatedAt())
                .build();
    }
}