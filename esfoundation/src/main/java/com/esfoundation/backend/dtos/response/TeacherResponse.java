package com.esfoundation.backend.dtos.response;

import lombok.*;
import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TeacherResponse {
    private Long teacherId;
    private Long userId;
    private String name;
    private String email;
    private String qualification;
    private Integer experienceYears;
    private String bio;
    private String phoneNumber;
    private boolean isActive;
    private LocalDateTime createdAt;
}