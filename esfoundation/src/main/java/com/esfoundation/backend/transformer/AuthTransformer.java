package com.esfoundation.backend.transformer;

import com.esfoundation.backend.dtos.response.AuthResponse;
import com.esfoundation.backend.model.User;

import java.util.List;

public class AuthTransformer {

    public static AuthResponse userToAuthResponse(User user, Long profileId, List<Long> assignedBatchIds, String token, String message) {
        return AuthResponse.builder()
                .userId(user.getUserId())
                .name(user.getName())
                .email(user.getEmail())
                .role(user.getRole())
                .profileId(profileId)
                .assignedBatchIds(assignedBatchIds)
                .token(token)
                .message(message)
                .build();
    }
}