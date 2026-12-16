package com.esfoundation.backend.security;

import com.esfoundation.backend.enums.Role;
import com.esfoundation.backend.exception.ResourceNotFoundException;
import com.esfoundation.backend.model.Teacher;
import com.esfoundation.backend.model.User;
import com.esfoundation.backend.repository.EnrollmentRepository;
import com.esfoundation.backend.repository.TeacherRepository;
import com.esfoundation.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class BatchAccessValidator {

    private final UserRepository userRepository;
    private final TeacherRepository teacherRepository;
    private final EnrollmentRepository enrollmentRepository;

    private User getAuthenticatedUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || auth.getName() == null || "anonymousUser".equals(auth.getName())) {
            throw new AccessDeniedException("Unauthorized");
        }
        return userRepository.findByEmail(auth.getName().trim().toLowerCase())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    public void validateCourseAccess(Long courseId) {
        if (courseId == null) {
            throw new AccessDeniedException("Course ID is required");
        }

        User user = getAuthenticatedUser();

        if (user.getRole() == Role.ADMIN) {
            return;
        }

        if (user.getRole() == Role.TEACHER) {
            Teacher teacher = teacherRepository.findByUser_UserId(user.getUserId())
                    .orElseThrow(() -> new AccessDeniedException("Teacher profile not found"));

            boolean hasAccess = teacher.getAssignedCourses().stream()
                    .anyMatch(c -> courseId.equals(c.getCourseId()));

            if (!hasAccess) {
                throw new AccessDeniedException("You do not have access to this batch.");
            }
            return;
        }

        boolean enrolled = enrollmentRepository.existsByUser_UserIdAndCourse_CourseId(user.getUserId(), courseId);
        if (!enrolled) {
            throw new AccessDeniedException("You are not enrolled in this batch.");
        }
    }

    public void validateCourseManageAccess(Long courseId) {
        if (courseId == null) {
            throw new AccessDeniedException("Course ID is required");
        }

        User user = getAuthenticatedUser();

        if (user.getRole() == Role.ADMIN) {
            return;
        }

        if (user.getRole() == Role.TEACHER) {
            Teacher teacher = teacherRepository.findByUser_UserId(user.getUserId())
                    .orElseThrow(() -> new AccessDeniedException("Teacher profile not found"));

            boolean hasAccess = teacher.getAssignedCourses().stream()
                    .anyMatch(c -> courseId.equals(c.getCourseId()));

            if (!hasAccess) {
                throw new AccessDeniedException("You do not have permission to edit this batch.");
            }
            return;
        }

        throw new AccessDeniedException("Students cannot modify batch content.");
    }

    public Teacher getCurrentTeacherIfPresent() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || auth.getName() == null) return null;

        return userRepository.findByEmail(auth.getName().trim().toLowerCase())
                .filter(u -> u.getRole() == Role.TEACHER)
                .flatMap(u -> teacherRepository.findByUser_UserId(u.getUserId()))
                .orElse(null);
    }
}