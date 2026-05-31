package com.aquarium.controller;

import com.aquarium.entity.DeviceStatus;
import com.aquarium.repository.DeviceStatusRepository;
import com.aquarium.service.HardwareCommandQueue;
import com.aquarium.service.WebSocketService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.concurrent.atomic.AtomicReference;
import java.util.concurrent.locks.ReentrantLock;

@RestController
@RequestMapping("/api/devices")
@CrossOrigin(origins = "*")
public class DeviceController {
    private static final Logger logger = LoggerFactory.getLogger(DeviceController.class);
    
    @Autowired
    private DeviceStatusRepository deviceStatusRepository;
    
    @Autowired
    private HardwareCommandQueue hardwareCommandQueue;
    
    @Autowired
    private WebSocketService webSocketService;
    
    private final AtomicReference<DeviceStatus> cachedStatus = new AtomicReference<>();
    private final ReentrantLock statusLock = new ReentrantLock();
    private volatile long lastStatusUpdateTime = 0;
    private static final long STATUS_CACHE_MS = 1000;
    
    @GetMapping("/status")
    public ResponseEntity<DeviceStatus> getStatus() {
        DeviceStatus status = getCachedStatus();
        if (status == null) {
            status = new DeviceStatus();
        }
        return ResponseEntity.ok(status);
    }
    
    private DeviceStatus getCachedStatus() {
        long now = System.currentTimeMillis();
        DeviceStatus status = cachedStatus.get();
        
        if (status != null && now - lastStatusUpdateTime < STATUS_CACHE_MS) {
            return status;
        }
        
        if (statusLock.tryLock()) {
            try {
                status = deviceStatusRepository.findTopByOrderByIdDesc();
                if (status != null) {
                    cachedStatus.set(status);
                    lastStatusUpdateTime = now;
                }
            } catch (Exception e) {
                logger.warn("获取设备状态数据库查询失败: {}", e.getMessage());
            } finally {
                statusLock.unlock();
            }
        }
        
        if (status == null) {
            status = cachedStatus.get();
        }
        
        return status;
    }
    
    @PostMapping("/pump")
    public ResponseEntity<Map<String, Object>> setPumpSpeed(@RequestBody Map<String, Integer> body) {
        Integer speed = body.get("speed");
        if (speed == null || speed < 0 || speed > 100) {
            return ResponseEntity.badRequest().body(Map.of(
                "success", false,
                "message", "无效的速度值，必须在 0-100 之间"
            ));
        }
        
        logger.info("收到水泵控制请求: {}%", speed);
        
        hardwareCommandQueue.submitPumpCommand(speed);
        
        DeviceStatus status = updateDeviceStatusInCache(speed, null, null);
        
        webSocketService.sendDeviceStatusUpdate(status);
        
        return ResponseEntity.ok(Map.of(
            "success", true,
            "message", "水泵命令已发送到队列",
            "queueSize", hardwareCommandQueue.getQueueSize(),
            "targetSpeed", speed
        ));
    }
    
    @PostMapping("/heater")
    public ResponseEntity<Map<String, Object>> setHeater(@RequestBody Map<String, Object> body) {
        Boolean on = (Boolean) body.get("on");
        if (on == null) {
            on = false;
        }
        
        double temp = 26.0;
        Object tempObj = body.get("targetTemp");
        if (tempObj != null) {
            temp = ((Number) tempObj).doubleValue();
        }
        
        logger.info("收到加温棒控制请求: on={}, temp={}", on, temp);
        
        hardwareCommandQueue.submitHeaterCommand(on, temp);
        
        DeviceStatus status = updateDeviceStatusInCache(null, on, temp);
        
        webSocketService.sendDeviceStatusUpdate(status);
        
        return ResponseEntity.ok(Map.of(
            "success", true,
            "message", "加温棒命令已发送到队列",
            "queueSize", hardwareCommandQueue.getQueueSize(),
            "targetOn", on,
            "targetTemp", temp
        ));
    }
    
    private DeviceStatus updateDeviceStatusInCache(Integer speed, Boolean heaterOn, Double heaterTemp) {
        DeviceStatus status = cachedStatus.get();
        if (status == null) {
            status = new DeviceStatus();
            status.setPumpSpeed(30);
            status.setHeaterOn(false);
            status.setHeaterTemp(26.0);
        }
        
        DeviceStatus newStatus = new DeviceStatus();
        newStatus.setId(status.getId());
        newStatus.setPumpSpeed(speed != null ? speed : status.getPumpSpeed());
        newStatus.setHeaterOn(heaterOn != null ? heaterOn : status.getHeaterOn());
        newStatus.setHeaterTemp(heaterTemp != null ? heaterTemp : status.getHeaterTemp());
        
        cachedStatus.set(newStatus);
        lastStatusUpdateTime = System.currentTimeMillis();
        
        asyncSaveToDatabase(newStatus);
        
        return newStatus;
    }
    
    private void asyncSaveToDatabase(DeviceStatus status) {
        new Thread(() -> {
            try {
                if (statusLock.tryLock()) {
                    try {
                        DeviceStatus existing = deviceStatusRepository.findTopByOrderByIdDesc();
                        if (existing != null) {
                            status.setId(existing.getId());
                        }
                        deviceStatusRepository.save(status);
                        logger.debug("设备状态已同步到数据库");
                    } finally {
                        statusLock.unlock();
                    }
                }
            } catch (Exception e) {
                logger.warn("保存设备状态到数据库失败: {}", e.getMessage());
            }
        }, "DeviceStatusSaver").start();
    }
}
