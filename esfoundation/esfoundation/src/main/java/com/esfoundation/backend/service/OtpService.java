package com.esfoundation.backend.service;

import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
@RequiredArgsConstructor
public class OtpService {

    private static class OtpEntry {
        final String code;
        final Instant expiresAt;
        boolean verified;

        OtpEntry(String code, Instant expiresAt) {
            this.code = code;
            this.expiresAt = expiresAt;
            this.verified = false;
        }
    }

    private static final long TTL_SECONDS = 300; // 5 minutes
    private final SecureRandom random = new SecureRandom();
    private final Map<String, OtpEntry> otpStore = new ConcurrentHashMap<>();
    private final JavaMailSender mailSender;

    @Value("${spring.mail.username}")
    private String fromEmail;

    public String normalizeEmail(String email) {
        return email == null ? "" : email.trim().toLowerCase();
    }

    public boolean isValidEmail(String email) {
        return normalizeEmail(email).matches("^[^\\s@]+@[^\\s@]+\\.[^\\s@]{2,}$");
    }

    public void generateAndSendEmailOtp(String rawEmail) {
        String email = normalizeEmail(rawEmail);
        if (!isValidEmail(email)) {
            throw new IllegalArgumentException("Please enter a valid email address.");
        }

        String code = String.format("%06d", random.nextInt(1_000_000));
        otpStore.put(email, new OtpEntry(code, Instant.now().plusSeconds(TTL_SECONDS)));

        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(fromEmail);
        message.setTo(email);
        message.setSubject("E.S. Foundation Classes - Email Verification OTP");
        message.setText(
                "Hello,\n\n" +
                        "Your 6-digit OTP for E.S. Foundation Classes registration is: " + code + "\n" +
                        "This OTP is valid for 5 minutes.\n\n" +
                        "Regards,\nE.S. Foundation Team"
        );
        mailSender.send(message);
    }

    public boolean verifyOtp(String rawEmail, String code) {
        String email = normalizeEmail(rawEmail);
        if (code == null || !code.trim().matches("^[0-9]{6}$")) {
            return false;
        }
        OtpEntry entry = otpStore.get(email);
        if (entry == null) return false;
        if (Instant.now().isAfter(entry.expiresAt)) {
            otpStore.remove(email);
            return false;
        }
        if (entry.code.equals(code.trim())) {
            entry.verified = true;
            return true;
        }
        return false;
    }

    public boolean isEmailVerified(String rawEmail) {
        String email = normalizeEmail(rawEmail);
        OtpEntry entry = otpStore.get(email);
        if (entry == null) return false;
        if (Instant.now().isAfter(entry.expiresAt)) {
            otpStore.remove(email);
            return false;
        }
        return entry.verified;
    }

    public void consumeVerification(String rawEmail) {
        otpStore.remove(normalizeEmail(rawEmail));
    }
}