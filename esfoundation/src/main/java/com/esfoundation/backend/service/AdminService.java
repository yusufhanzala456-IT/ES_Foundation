package com.esfoundation.backend.service;

import com.esfoundation.backend.dtos.response.UserAdminResponse;
import com.esfoundation.backend.enums.Role;
import com.esfoundation.backend.exception.ResourceNotFoundException;
import com.esfoundation.backend.model.Course;
import com.esfoundation.backend.model.Teacher;
import com.esfoundation.backend.model.User;
import com.esfoundation.backend.repository.CourseRepository;
import com.esfoundation.backend.repository.TeacherRepository;
import com.esfoundation.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collections;
import java.util.HashSet;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final UserRepository userRepository;
    private final TeacherRepository teacherRepository;
    private final CourseRepository courseRepository;

    public List<UserAdminResponse> getAllNonAdminUsers() {
        return userRepository.findAll().stream()
                .filter(u -> u.getRole() != Role.ADMIN)
                .map(this::mapToAdminResponse)
                .toList();
    }

    @Transactional
    public UserAdminResponse toggleTeacherRole(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (user.getRole() == Role.ADMIN) {
            throw new IllegalArgumentException("Cannot change ADMIN role");
        }

        if (user.getRole() == Role.STUDENT) {
            user.setRole(Role.TEACHER);
            userRepository.save(user);

            if (teacherRepository.findByUser_UserId(userId).isEmpty()) {
                Teacher teacher = Teacher.builder()
                        .user(user)
                        .build();
                teacherRepository.save(teacher);
            }
        } else {
            user.setRole(Role.STUDENT);
            userRepository.save(user);

            teacherRepository.findByUser_UserId(userId).ifPresent(teacher -> {
                teacher.getAssignedCourses().clear();
                teacherRepository.save(teacher);
            });
        }

        return mapToAdminResponse(user);
    }

    @Transactional
    public UserAdminResponse assignBatchesToTeacher(Long userId, List<Long> batchIds) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (user.getRole() != Role.TEACHER) {
            throw new IllegalArgumentException("User must be a TEACHER before assigning batches");
        }

        Teacher teacher = teacherRepository.findByUser_UserId(userId)
                .orElseGet(() -> teacherRepository.save(Teacher.builder().user(user).build()));

        List<Course> courses = courseRepository.findAllById(batchIds);
        teacher.setAssignedCourses(new HashSet<>(courses));
        teacherRepository.save(teacher);

        return mapToAdminResponse(user);
    }

    private UserAdminResponse mapToAdminResponse(User user) {
        List<Long> assignedIds = Collections.emptyList();
        if (user.getRole() == Role.TEACHER) {
            assignedIds = teacherRepository.findByUser_UserId(user.getUserId())
                    .map(t -> t.getAssignedCourses().stream().map(Course::getCourseId).toList())
                    .orElse(Collections.emptyList());
        }

        return UserAdminResponse.builder()
                .userId(user.getUserId())
                .name(user.getName())
                .email(user.getEmail())
                .role(user.getRole())
                .assignedBatchIds(assignedIds)
                .build();
    }
}