package com.aquarium.repository;

import com.aquarium.entity.DeviceStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface DeviceStatusRepository extends JpaRepository<DeviceStatus, Long> {
    DeviceStatus findTopByOrderByIdDesc();
}
