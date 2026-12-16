package com.esfoundation.backend.dtos.request;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TeacherRequest {
    private String name;
    private String email;
    private String password;
    private String qualification;
    private Integer experienceYears;
    private String bio;
    private String phoneNumber;
}