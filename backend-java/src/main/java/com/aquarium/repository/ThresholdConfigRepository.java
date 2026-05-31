package com.aquarium.repository;

import com.aquarium.entity.ThresholdConfig;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ThresholdConfigRepository extends JpaRepository<ThresholdConfig, Long> {
    ThresholdConfig findTopByOrderByIdDesc();
}
