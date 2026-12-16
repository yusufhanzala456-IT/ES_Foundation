package com.esfoundation.backend.dtos.request;

import com.esfoundation.backend.enums.ClassLevel;
import com.esfoundation.backend.enums.ExamCategory;
import lombok.*;

import java.time.LocalDate;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CourseRequest {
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
}