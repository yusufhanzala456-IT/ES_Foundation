package com.esfoundation.backend.controller;

import com.esfoundation.backend.repository.UserRepository;
import com.esfoundation.backend.service.OtpService;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthOtpController {

    private final OtpService otpService;
    private final UserRepository userRepository;

    @Data
    public static class EmailOtpRequest {
        private String email;
    }

    @Data
    public static class VerifyEmailOtpRequest {
        private String email;
        private String otp;
    }

    @PostMapping("/send-otp")
    public ResponseEntity sendOtp(@RequestBody EmailOtpRequest req) {
        String cleanEmail = otpService.normalizeEmail(req != null ? req.getEmail() : null);
        if (!otpService.isValidEmail(cleanEmail)) {
            return ResponseEntity.badRequest().body(Map.of("message", "Enter a valid email address."));
        }
        if (userRepository.existsByEmail(cleanEmail)) {
            return ResponseEntity.badRequest().body(Map.of("message", "This email is already registered."));
        }

        otpService.generateAndSendEmailOtp(cleanEmail);
        return ResponseEntity.ok(Map.of(
                "message", "6-digit OTP sent to " + cleanEmail,
                "expiresInSeconds", 300
        ));
    }

    @PostMapping("/verify-otp")
    public ResponseEntity verifyOtp(@RequestBody VerifyEmailOtpRequest req) {
        boolean ok = otpService.verifyOtp(
                req != null ? req.getEmail() : null,
                req != null ? req.getOtp() : null
        );
        if (!ok) {
            return ResponseEntity.badRequest().body(Map.of(
                    "verified", false,
                    "message", "Invalid or expired 6-digit OTP."
            ));
        }
        return ResponseEntity.ok(Map.of(
                "verified", true,
                "message", "Email verified successfully!"
        ));
    }
}