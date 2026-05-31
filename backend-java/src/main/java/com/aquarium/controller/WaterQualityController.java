package com.aquarium.controller;

import com.aquarium.entity.WaterQuality;
import com.aquarium.repository.WaterQualityRepository;
import com.aquarium.service.ThresholdDetectionService;
import com.aquarium.service.WebSocketService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/water-quality")
@CrossOrigin(origins = "*")
public class WaterQualityController {
    
    @Autowired
    private WaterQualityRepository waterQualityRepository;
    
    @Autowired
    private ThresholdDetectionService thresholdDetectionService;
    
    @Autowired
    private WebSocketService webSocketService;
    
    @GetMapping("/latest")
    public ResponseEntity<WaterQuality> getLatest() {
        WaterQuality latest = waterQualityRepository.findTopByOrderByTimestampDesc();
        return ResponseEntity.ok(latest);
    }
    
    @GetMapping("/history")
    public ResponseEntity<List<WaterQuality>> getHistory(
            @RequestParam(defaultValue = "24") int hours) {
        LocalDateTime since = LocalDateTime.now().minusHours(hours);
        List<WaterQuality> history = waterQualityRepository.findByTimestampAfterOrderByTimestamp(since);
        return ResponseEntity.ok(history);
    }
    
    @PostMapping
    public ResponseEntity<WaterQuality> receiveData(@RequestBody Map<String, Double> data) {
        WaterQuality waterQuality = new WaterQuality();
        waterQuality.setPh(data.get("ph"));
        waterQuality.setTemperature(data.get("temperature"));
        waterQuality.setTurbidity(data.get("turbidity"));
        
        WaterQuality saved = waterQualityRepository.save(waterQuality);
        
        thresholdDetectionService.checkThresholds(saved);
        
        webSocketService.sendWaterQualityUpdate(saved);
        
        return ResponseEntity.ok(saved);
    }
}
