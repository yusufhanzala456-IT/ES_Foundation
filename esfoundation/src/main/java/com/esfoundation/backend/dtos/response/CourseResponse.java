package com.esfoundation.backend.dtos.response;

import com.esfoundation.backend.enums.ClassLevel;
import com.esfoundation.backend.enums.ExamCategory;
import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CourseResponse {
    private Long courseId;
    private String title;
    private String subjectsSummary;
    private String description;
    private ExamCategory examCategory;
    private ClassLevel classLevel;
    private String language;
    private LocalDate startDate;
    private Double price;
    private Double originalPrice;
    private String thumbnailUrl;
    private boolean trending;
    private boolean isPublished;
    private LocalDateTime createdAt;
}