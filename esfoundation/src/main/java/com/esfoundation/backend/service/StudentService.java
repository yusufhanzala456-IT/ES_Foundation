package com.esfoundation.backend.service;

import com.esfoundation.backend.dtos.request.StudentRequest;
import com.esfoundation.backend.dtos.response.StudentResponse;
import com.esfoundation.backend.exception.ResourceNotFoundException;
import com.esfoundation.backend.model.Student;
import com.esfoundation.backend.model.User;
import com.esfoundation.backend.repository.StudentRepository;
import com.esfoundation.backend.repository.UserRepository;
import com.esfoundation.backend.transformer.StudentTransformer;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class StudentService {

    private final StudentRepository studentRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Transactional
    public StudentResponse registerStudent(StudentRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new IllegalArgumentException("Email already registered: " + request.getEmail());
        }
        User user = StudentTransformer.studentRequestToUser(request);
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        User savedUser = userRepository.save(user);

        Student student = StudentTransformer.studentRequestToStudent(request, savedUser);
        Student savedStudent = studentRepository.save(student);

        return StudentTransformer.studentToStudentResponse(savedStudent);
    }

    public StudentResponse getStudentById(Long studentId) {
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found with id: " + studentId));
        return StudentTransformer.studentToStudentResponse(student);
    }

    public List<StudentResponse> getAllStudents() {
        return studentRepository.findAll()
                .stream()
                .map(StudentTransformer::studentToStudentResponse)
                .toList();
    }
}