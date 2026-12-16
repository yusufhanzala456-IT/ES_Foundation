package com.esfoundation.backend.model;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "test_series")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TestSeries {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long testId;

    @Column(nullable = false)
    private String title;

    @Column(nullable = false)
    private String examCategory; // e.g. JEE, NEET

    private Long courseId; // optional: agar kisi specific course/batch se jorna ho

    @Column(nullable = false)
    private Integer durationMinutes;

    @Column(nullable = false)
    private LocalDateTime createdAt;

    @PrePersist
    public void onCreate() {
        if (this.createdAt == null) {
            this.createdAt = LocalDateTime.now();
        }
        if (this.durationMinutes == null) {
            this.durationMinutes = 60;
        }
    }
}