package com.esfoundation.backend.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/files")
public class FileUploadController {

    private final Path uploadRoot = Paths.get("uploads").toAbsolutePath().normalize();

    @PostMapping("/upload")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    public ResponseEntity<Object> uploadPdf(@RequestParam("file") MultipartFile file) throws IOException {
        if (file.isEmpty()) {
            throw new IllegalArgumentException("Please select a valid PDF file.");
        }

        Files.createDirectories(uploadRoot);

        String originalName = file.getOriginalFilename() != null ? file.getOriginalFilename() : "notes.pdf";
        String cleanName = originalName.replaceAll("[^a-zA-Z0-9._-]", "_");
        String storedFileName = UUID.randomUUID().toString().substring(0, 8) + "_" + cleanName;

        Path targetPath = uploadRoot.resolve(storedFileName);
        Files.copy(file.getInputStream(), targetPath, StandardCopyOption.REPLACE_EXISTING);

        String fileUrl = "http://localhost:8081/uploads/" + storedFileName;
        return ResponseEntity.ok(Map.of(
                "url", fileUrl,
                "fileName", originalName
        ));
    }
}