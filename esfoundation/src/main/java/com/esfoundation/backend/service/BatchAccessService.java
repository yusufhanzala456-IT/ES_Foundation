package com.esfoundation.backend.service;

import com.esfoundation.backend.enums.Role;
import com.esfoundation.backend.exception.ResourceNotFoundException;
import com.esfoundation.backend.model.User;
import com.esfoundation.backend.repository.EnrollmentRepository;
import com.esfoundation.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.security.Principal;
import java.util.Collections;
import java.util.List;

@Service
@RequiredArgsConstructor
public class BatchAccessService {

    private final UserRepository userRepository;
    private final EnrollmentRepository enrollmentRepository;

    public User resolveUser(Principal principal) {
        if (principal == null || principal.getName() == null || principal.getName().isBlank()) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication required");
        }
        return userRepository.findByEmail(principal.getName().trim().toLowerCase())
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + principal.getName()));
    }

    public List<Long> getEnrolledCourseIds(Long userId) {
        if (userId == null) return Collections.emptyList();
        return enrollmentRepository.findByUser_UserId(userId)
                .stream()
                .filter(e -> e.getCourse() != null && e.getCourse().getCourseId() != null)
                .map(e -> e.getCourse().getCourseId())
                .distinct()
                .toList();
    }

    public boolean canAccessCourse(User user, Long courseId) {
        if (user == null) return false;
        if (user.getRole() == Role.ADMIN || user.getRole() == Role.TEACHER) {
            return true;
        }
        if (courseId == null) {
            return false;
        }
        return enrollmentRepository.existsByUser_UserIdAndCourse_CourseId(user.getUserId(), courseId);
    }

    public void requireCourseAccess(Principal principal, Long courseId) {
        User user = resolveUser(principal);
        if (!canAccessCourse(user, courseId)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You are not enrolled in this batch (courseId: " + courseId + ")"
            );
        }
    }
}