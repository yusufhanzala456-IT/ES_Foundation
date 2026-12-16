package com.esfoundation.backend.dtos.request;

import lombok.Data;

@Data
public class ForgotPasswordRequest {
    private String email;
}