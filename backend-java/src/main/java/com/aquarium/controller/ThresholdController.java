package com.aquarium.controller;

import com.aquarium.entity.ThresholdConfig;
import com.aquarium.repository.ThresholdConfigRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/thresholds")
@CrossOrigin(origins = "*")
public class ThresholdController {
    
    @Autowired
    private ThresholdConfigRepository thresholdConfigRepository;
    
    @GetMapping
    public ResponseEntity<ThresholdConfig> getThresholds() {
        ThresholdConfig config = thresholdConfigRepository.findTopByOrderByIdDesc();
        if (config == null) {
            config = new ThresholdConfig();
        }
        return ResponseEntity.ok(config);
    }
    
    @PutMapping
    public ResponseEntity<ThresholdConfig> updateThresholds(@RequestBody ThresholdConfig config) {
        ThresholdConfig existing = thresholdConfigRepository.findTopByOrderByIdDesc();
        if (existing != null) {
            config.setId(existing.getId());
        }
        ThresholdConfig saved = thresholdConfigRepository.save(config);
        return ResponseEntity.ok(saved);
    }
}
