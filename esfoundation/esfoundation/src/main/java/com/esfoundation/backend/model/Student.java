package com.esfoundation.backend.model;

import com.esfoundation.backend.enums.ClassLevel;
import com.esfoundation.backend.enums.ExamCategory;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "students")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Student {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long studentId;

    @OneToOne
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private ExamCategory targetExam = ExamCategory.JEE;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private ClassLevel classLevel = ClassLevel.TWELFTH;

    private String phoneNumber;
}