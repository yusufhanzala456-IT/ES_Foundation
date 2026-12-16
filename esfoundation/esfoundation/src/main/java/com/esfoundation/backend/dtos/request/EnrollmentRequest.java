package com.esfoundation.backend.dtos.request;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class EnrollmentRequest {
    private Long studentId;
    private Long courseId;
    private String razorpayOrderId;
}