package com.esfoundation.backend.model;

import com.esfoundation.backend.enums.ClassLevel;
import com.esfoundation.backend.enums.ExamCategory;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "courses")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Course {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long courseId;

    @Column(nullable = false)
    private String title;

    private String subjectsSummary;

    @Column(length = 1000)
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ExamCategory examCategory;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ClassLevel classLevel;

    @Column(nullable = false)
    private String language = "HINGLISH";

    private LocalDate startDate;

    @Column(nullable = false)
    private Double price;

    private Double originalPrice;

    private String thumbnailUrl;

    @Column(nullable = false)
    private boolean trending = false;

    @Column(nullable = false)
    private boolean isPublished = true;

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime createdAt;
}