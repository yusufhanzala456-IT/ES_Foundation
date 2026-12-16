package com.esfoundation.backend.dtos.request;

import com.esfoundation.backend.enums.ClassLevel;
import com.esfoundation.backend.enums.ExamCategory;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class StudentRequest {
    private String name;
    private String email;
    private String password;
    private ExamCategory targetExam;
    private ClassLevel classLevel;
    private String phoneNumber;
}