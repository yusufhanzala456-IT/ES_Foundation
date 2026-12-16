package com.esfoundation.backend.dtos.response;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SubjectResponse {
    private Long subjectId;
    private String name;
    private Long courseId;
    private String courseTitle;
    private Long teacherId;
    private String teacherName;
}