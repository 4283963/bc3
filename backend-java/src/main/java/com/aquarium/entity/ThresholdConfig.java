package com.aquarium.entity;

import lombok.Data;
import javax.persistence.*;

@Data
@Entity
@Table(name = "threshold_config")
public class ThresholdConfig {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "turbidity_slight", nullable = false)
    private Double turbiditySlight = 35.0;

    @Column(name = "turbidity_moderate", nullable = false)
    private Double turbidityModerate = 45.0;

    @Column(name = "turbidity_heavy", nullable = false)
    private Double turbidityHeavy = 55.0;

    @Column(name = "turbidity_critical", nullable = false)
    private Double turbidityCritical = 70.0;

    @Column(name = "turbidity_max", nullable = false)
    private Double turbidityMax = 80.0;

    @Column(name = "temp_min", nullable = false)
    private Double tempMin = 24.0;

    @Column(name = "temp_max", nullable = false)
    private Double tempMax = 28.0;

    @Column(name = "ph_min", nullable = false)
    private Double phMin = 6.5;

    @Column(name = "ph_max", nullable = false)
    private Double phMax = 7.5;
}
