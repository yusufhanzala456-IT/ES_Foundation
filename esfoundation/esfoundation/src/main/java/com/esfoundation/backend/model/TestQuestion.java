package com.esfoundation.backend.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "test_questions")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TestQuestion {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long questionId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "test_id", nullable = false)
    private TestSeries testSeries;

    @Column(nullable = false, length = 1000)
    private String questionText;

    @Column(nullable = false)
    private String optionA;

    @Column(nullable = false)
    private String optionB;

    @Column(nullable = false)
    private String optionC;

    @Column(nullable = false)
    private String optionD;

    @Column(nullable = false)
    private String correctOption; // "A", "B", "C", or "D"

    @Column(nullable = false)
    @Builder.Default
    private String questionType = "SINGLE"; // "SINGLE" or "MULTIPLE"

    @Column(nullable = false)
    private Integer marks;

    @PrePersist
    public void onCreate() {
        if (this.marks == null) {
            this.marks = 4;
        }
    }
}