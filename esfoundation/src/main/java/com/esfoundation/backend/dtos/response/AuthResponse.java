package com.esfoundation.backend.dtos.response;

import com.esfoundation.backend.enums.Role;
import lombok.*;

import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AuthResponse {
    private Long userId;
    private String name;
    private String email;
    private Role role;
    private Long profileId;
    private List<Long> assignedBatchIds;
    private String token;
    private String message;
}