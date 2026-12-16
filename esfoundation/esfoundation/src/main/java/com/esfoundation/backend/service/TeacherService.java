package com.esfoundation.backend.service;

import com.esfoundation.backend.dtos.request.TeacherRequest;
import com.esfoundation.backend.dtos.response.TeacherResponse;
import com.esfoundation.backend.exception.ResourceNotFoundException;
import com.esfoundation.backend.model.Teacher;
import com.esfoundation.backend.model.User;
import com.esfoundation.backend.repository.TeacherRepository;
import com.esfoundation.backend.repository.UserRepository;
import com.esfoundation.backend.transformer.TeacherTransformer;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class TeacherService {

    private final TeacherRepository teacherRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Transactional
    public TeacherResponse createTeacher(TeacherRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new IllegalArgumentException("Email already registered: " + request.getEmail());
        }
        User user = TeacherTransformer.teacherRequestToUser(request);
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        User savedUser = userRepository.save(user);

        Teacher teacher = TeacherTransformer.teacherRequestToTeacher(request, savedUser);
        Teacher savedTeacher = teacherRepository.save(teacher);

        return TeacherTransformer.teacherToTeacherResponse(savedTeacher);
    }

    public TeacherResponse getTeacherById(Long teacherId) {
        Teacher teacher = teacherRepository.findById(teacherId)
                .orElseThrow(() -> new ResourceNotFoundException("Teacher not found with id: " + teacherId));
        return TeacherTransformer.teacherToTeacherResponse(teacher);
    }

    public List<TeacherResponse> getAllTeachers() {
        return teacherRepository.findAll()
                .stream()
                .map(TeacherTransformer::teacherToTeacherResponse)
                .toList();
    }
}