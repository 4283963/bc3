package com.aquarium.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.HashMap;
import java.util.Map;

@Service
public class GoHardwareClient {
    private static final Logger logger = LoggerFactory.getLogger(GoHardwareClient.class);
    
    @Value("${go-hardware.service.url}")
    private String goServiceUrl;
    
    private final RestTemplate restTemplate = new RestTemplate();
    
    public boolean setPumpSpeed(int speed) {
        try {
            String url = goServiceUrl + "/api/hardware/pump";
            Map<String, Object> body = new HashMap<>();
            body.put("speed", speed);
            
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            HttpEntity<Map<String, Object>> request = new HttpEntity<>(body, headers);
            
            ResponseEntity<String> response = restTemplate.postForEntity(url, request, String.class);
            logger.info("设置水泵速度 {}% 成功: {}", speed, response.getStatusCode());
            return response.getStatusCode() == HttpStatus.OK;
        } catch (Exception e) {
            logger.error("设置水泵速度失败: {}", e.getMessage());
            return false;
        }
    }
    
    public boolean setHeater(boolean on, double targetTemp) {
        try {
            String url = goServiceUrl + "/api/hardware/heater";
            Map<String, Object> body = new HashMap<>();
            body.put("on", on);
            body.put("targetTemp", targetTemp);
            
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            HttpEntity<Map<String, Object>> request = new HttpEntity<>(body, headers);
            
            ResponseEntity<String> response = restTemplate.postForEntity(url, request, String.class);
            logger.info("设置加温棒 on={}, temp={} 成功: {}", on, targetTemp, response.getStatusCode());
            return response.getStatusCode() == HttpStatus.OK;
        } catch (Exception e) {
            logger.error("设置加温棒失败: {}", e.getMessage());
            return false;
        }
    }
    
    public Map<String, Object> getHardwareStatus() {
        try {
            String url = goServiceUrl + "/api/hardware/status";
            ResponseEntity<Map> response = restTemplate.getForEntity(url, Map.class);
            return response.getBody();
        } catch (Exception e) {
            logger.error("获取硬件状态失败: {}", e.getMessage());
            return new HashMap<>();
        }
    }
}
