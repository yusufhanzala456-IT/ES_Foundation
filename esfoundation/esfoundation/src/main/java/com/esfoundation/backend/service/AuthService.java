package com.esfoundation.backend.service;

import com.esfoundation.backend.dtos.request.ForgotPasswordRequest;
import com.esfoundation.backend.dtos.request.LoginRequest;
import com.esfoundation.backend.dtos.request.RegisterRequest;
import com.esfoundation.backend.dtos.request.ResetPasswordRequest;
import com.esfoundation.backend.dtos.response.AuthResponse;
import com.esfoundation.backend.enums.Role;
import com.esfoundation.backend.exception.ResourceNotFoundException;
import com.esfoundation.backend.model.Course;
import com.esfoundation.backend.model.Student;
import com.esfoundation.backend.model.Teacher;
import com.esfoundation.backend.model.User;
import com.esfoundation.backend.repository.StudentRepository;
import com.esfoundation.backend.repository.TeacherRepository;
import com.esfoundation.backend.repository.UserRepository;
import com.esfoundation.backend.security.JwtUtil;
import com.esfoundation.backend.transformer.AuthTransformer;
import lombok.RequiredArgsConstructor;
import org.springframework.lang.Nullable;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ThreadLocalRandom;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final TeacherRepository teacherRepository;
    private final StudentRepository studentRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final OtpService otpService;
    @Nullable
    private final JavaMailSender mailSender;

    private final Map<String, ResetOtpEntry> resetOtpStore = new ConcurrentHashMap<>();

    private record ResetOtpEntry(String otp, LocalDateTime expiresAt) {
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (request == null || request.getName() == null || request.getName().isBlank()) {
            throw new IllegalArgumentException("Name is required.");
        }

        String cleanEmail = otpService.normalizeEmail(request.getEmail());
        if (!otpService.isValidEmail(cleanEmail)) {
            throw new IllegalArgumentException("Enter a valid email address.");
        }

        if (!otpService.isEmailVerified(cleanEmail)) {
            throw new IllegalArgumentException("Please verify your email OTP before registering.");
        }

        if (request.getPassword() == null || request.getPassword().length() < 6) {
            throw new IllegalArgumentException("Password must be at least 6 characters.");
        }

        if (userRepository.existsByEmail(cleanEmail)) {
            throw new IllegalArgumentException("An account with this email already exists.");
        }

        User user = User.builder()
                .name(request.getName().trim())
                .email(cleanEmail)
                .emailVerified(true)
                .password(passwordEncoder.encode(request.getPassword()))
                .role(Role.STUDENT)
                .isActive(true)
                .build();

        User savedUser = userRepository.save(user);
        otpService.consumeVerification(cleanEmail);

        Student student = Student.builder()
                .user(savedUser)
                .build();
        Student savedStudent = studentRepository.save(student);

        String token = jwtUtil.generateToken(savedUser.getEmail(), savedUser.getRole().name());

        return AuthTransformer.userToAuthResponse(
                savedUser,
                savedStudent.getStudentId(),
                Collections.emptyList(),
                token,
                "Registration successful"
        );
    }

    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByEmail(request.getEmail().trim().toLowerCase())
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + request.getEmail()));

        if (!user.isActive()) {
            throw new IllegalArgumentException("Account is deactivated");
        }

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new IllegalArgumentException("Invalid email or password");
        }

        Long profileId = null;
        List<Long> assignedBatchIds = Collections.emptyList();

        if (user.getRole() == Role.TEACHER) {
            Optional<Teacher> teacherOpt = teacherRepository.findByUser_UserId(user.getUserId());
            if (teacherOpt.isPresent()) {
                Teacher teacher = teacherOpt.get();
                profileId = teacher.getTeacherId();
                assignedBatchIds = teacher.getAssignedCourses().stream()
                        .map(Course::getCourseId)
                        .toList();
            }
        } else if (user.getRole() == Role.STUDENT) {
            profileId = studentRepository.findByUser_UserId(user.getUserId())
                    .map(Student::getStudentId)
                    .orElse(null);
        }

        String token = jwtUtil.generateToken(user.getEmail(), user.getRole().name());

        return AuthTransformer.userToAuthResponse(user, profileId, assignedBatchIds, token, "Login successful");
    }

    public void forgotPassword(ForgotPasswordRequest request) {
        if (request == null || request.getEmail() == null || request.getEmail().isBlank()) {
            throw new IllegalArgumentException("Email is required.");
        }

        String cleanEmail = otpService.normalizeEmail(request.getEmail());
        if (!otpService.isValidEmail(cleanEmail)) {
            throw new IllegalArgumentException("Enter a valid email address.");
        }

        User user = userRepository.findByEmail(cleanEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + cleanEmail));

        if (!user.isActive()) {
            throw new IllegalArgumentException("Account is deactivated");
        }

        String otp = String.format("%06d", ThreadLocalRandom.current().nextInt(0, 1_000_000));
        resetOtpStore.put(cleanEmail, new ResetOtpEntry(otp, LocalDateTime.now().plusMinutes(10)));

        System.out.println("Password reset OTP for " + cleanEmail + ": " + otp);

        if (mailSender != null) {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(cleanEmail);
            message.setSubject("E.S. Foundation Classes - Password Reset OTP");
            message.setText(
                    "Hello " + user.getName() + ",\n\n" +
                            "Your OTP to reset your password is: " + otp + "\n" +
                            "This OTP is valid for 10 minutes.\n\n" +
                            "Regards,\nE.S. Foundation Classes"
            );
            mailSender.send(message);
        }
    }

    @Transactional
    public void resetPassword(ResetPasswordRequest request) {
        if (request == null || request.getEmail() == null || request.getEmail().isBlank()) {
            throw new IllegalArgumentException("Email is required.");
        }
        if (request.getOtp() == null || request.getOtp().isBlank()) {
            throw new IllegalArgumentException("OTP is required.");
        }
        if (request.getNewPassword() == null || request.getNewPassword().length() < 6) {
            throw new IllegalArgumentException("New password must be at least 6 characters.");
        }

        String cleanEmail = otpService.normalizeEmail(request.getEmail());
        User user = userRepository.findByEmail(cleanEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + cleanEmail));

        if (!user.isActive()) {
            throw new IllegalArgumentException("Account is deactivated");
        }

        ResetOtpEntry entry = resetOtpStore.get(cleanEmail);
        if (entry == null || LocalDateTime.now().isAfter(entry.expiresAt())) {
            resetOtpStore.remove(cleanEmail);
            throw new IllegalArgumentException("OTP expired or not found. Please request a new OTP.");
        }
        if (!entry.otp().equals(request.getOtp().trim())) {
            throw new IllegalArgumentException("Invalid OTP.");
        }

        resetOtpStore.remove(cleanEmail);
        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);
    }
}