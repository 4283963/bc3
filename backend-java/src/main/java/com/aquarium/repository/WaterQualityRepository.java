package com.aquarium.repository;

import com.aquarium.entity.WaterQuality;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface WaterQualityRepository extends JpaRepository<WaterQuality, Long> {
    WaterQuality findTopByOrderByTimestampDesc();
    
    List<WaterQuality> findByTimestampAfterOrderByTimestamp(LocalDateTime timestamp);
    
    @Query(value = "SELECT * FROM water_quality ORDER BY timestamp DESC LIMIT ?1", nativeQuery = true)
    List<WaterQuality> findLatestRecords(int limit);
}
