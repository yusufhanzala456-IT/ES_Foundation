package com.esfoundation.backend.controller;

import com.esfoundation.backend.dtos.request.AssignBatchesRequest;
import com.esfoundation.backend.dtos.response.UserAdminResponse;
import com.esfoundation.backend.service.AdminService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final AdminService adminService;

    @GetMapping("/users")
    public ResponseEntity<List<UserAdminResponse>> getAllUsers() {
        return ResponseEntity.ok(adminService.getAllNonAdminUsers());
    }

    @PatchMapping("/users/{userId}/toggle-teacher")
    public ResponseEntity<UserAdminResponse> toggleTeacherRole(@PathVariable Long userId) {
        return ResponseEntity.ok(adminService.toggleTeacherRole(userId));
    }

    @PutMapping("/users/{userId}/assign-batches")
    public ResponseEntity<UserAdminResponse> assignBatches(
            @PathVariable Long userId,
            @RequestBody AssignBatchesRequest request) {
        return ResponseEntity.ok(adminService.assignBatchesToTeacher(userId, request.getBatchIds()));
    }
}