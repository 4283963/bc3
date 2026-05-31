package com.aquarium.entity;

import lombok.Data;
import javax.persistence.*;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "device_status")
public class DeviceStatus {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "pump_speed", nullable = false)
    private Integer pumpSpeed = 30;

    @Column(name = "heater_temp", nullable = false)
    private Double heaterTemp = 26.0;

    @Column(name = "heater_on", nullable = false)
    private Boolean heaterOn = false;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
