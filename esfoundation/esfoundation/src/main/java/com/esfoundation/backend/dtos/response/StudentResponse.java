package com.esfoundation.backend.dtos.response;

import com.esfoundation.backend.enums.ClassLevel;
import com.esfoundation.backend.enums.ExamCategory;
import lombok.*;
import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class StudentResponse {
    private Long studentId;
    private Long userId;
    private String name;
    private String email;
    private ExamCategory targetExam;
    private ClassLevel classLevel;
    private String phoneNumber;
    private boolean isActive;
    private LocalDateTime createdAt;
}