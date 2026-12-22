package com.esfoundation.backend.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;

import java.security.SecureRandom;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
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
    private static final String BREVO_SEND_URL = "https://api.brevo.com/v3/smtp/email";

    private final SecureRandom random = new SecureRandom();
    private final Map<String, OtpEntry> otpStore = new ConcurrentHashMap<>();
    private final RestClient restClient;
    private final String brevoApiKey;
    private final String fromEmail;
    private final String senderName;

    public OtpService(
            @Value("${brevo.api-key:}") String brevoApiKey,
            @Value("${brevo.sender-email:hunza132627@gmail.com}") String fromEmail,
            @Value("${brevo.sender-name:E.S. Foundation}") String senderName
    ) {
        this.restClient = RestClient.builder().build();
        this.brevoApiKey = brevoApiKey;
        this.fromEmail = fromEmail;
        this.senderName = senderName;
    }

    public String normalizeEmail(String email) {
        return email == null ? "" : email.trim().toLowerCase();
    }

    public boolean isValidEmail(String email) {
        return normalizeEmail(email).matches("^[^\\s@]+@[^\\s@]+\\.[^\\s@]{2,}$");
    }

    public void sendEmail(String rawEmail, String subject, String textBody) {
        String email = normalizeEmail(rawEmail);
        if (!isValidEmail(email)) {
            throw new IllegalArgumentException("Please enter a valid email address.");
        }
        if (brevoApiKey == null || brevoApiKey.isBlank()) {
            throw new IllegalStateException("BREVO_API_KEY is not configured.");
        }

        Map<String, Object> payload = Map.of(
                "sender", Map.of("name", senderName, "email", fromEmail),
                "to", List.of(Map.of("email", email)),
                "subject", subject,
                "textContent", textBody
        );

        try {
            restClient.post()
                    .uri(BREVO_SEND_URL)
                    .header("api-key", brevoApiKey)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(payload)
                    .retrieve()
                    .toBodilessEntity();
        } catch (RestClientResponseException ex) {
            throw new IllegalStateException(
                    "Brevo email send failed (" + ex.getStatusCode() + "): " + ex.getResponseBodyAsString(),
                    ex
            );
        } catch (Exception ex) {
            throw new IllegalStateException("Unable to send email right now.", ex);
        }
    }

    public void generateAndSendEmailOtp(String rawEmail) {
        String email = normalizeEmail(rawEmail);
        if (!isValidEmail(email)) {
            throw new IllegalArgumentException("Please enter a valid email address.");
        }
        if (brevoApiKey == null || brevoApiKey.isBlank()) {
            throw new IllegalStateException("BREVO_API_KEY is not configured.");
        }

        String code = String.format("%06d", random.nextInt(1_000_000));
        otpStore.put(email, new OtpEntry(code, Instant.now().plusSeconds(TTL_SECONDS)));

        String textBody = "Hello,\n\n" +
                "Your 6-digit OTP for E.S. Foundation Classes registration is: " + code + "\n" +
                "This OTP is valid for 5 minutes.\n\n" +
                "Regards,\nE.S. Foundation Team";

        try {
            sendEmail(email, "E.S. Foundation Classes - Email Verification OTP", textBody);
        } catch (RuntimeException ex) {
            otpStore.remove(email);
            throw ex;
        }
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
