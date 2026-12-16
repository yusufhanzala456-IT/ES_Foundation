package com.esfoundation.backend.repository;

import com.esfoundation.backend.model.TestSeries;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TestSeriesRepository extends JpaRepository<TestSeries, Long> {
    List<TestSeries> findByExamCategoryIgnoreCase(String examCategory);
}