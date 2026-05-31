package com.aquarium.service;

import com.aquarium.entity.AlertLog;
import com.aquarium.entity.ThresholdConfig;
import com.aquarium.entity.WaterQuality;
import com.aquarium.repository.AlertLogRepository;
import com.aquarium.repository.ThresholdConfigRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicLong;
import java.util.concurrent.atomic.AtomicReference;

@Service
public class ThresholdDetectionService {
    private static final Logger logger = LoggerFactory.getLogger(ThresholdDetectionService.class);
    
    @Autowired
    private ThresholdConfigRepository thresholdConfigRepository;
    
    @Autowired
    private AlertLogRepository alertLogRepository;
    
    @Autowired
    private HardwareCommandQueue hardwareCommandQueue;
    
    @Autowired
    private WebSocketService webSocketService;
    
    public enum CleaningLevel {
        NORMAL(30, "正常过滤"),
        BREEZE(40, "微风模式"),
        MODERATE(55, "标准模式"),
        STRONG(70, "强力模式"),
        URGENCY(85, "加急模式"),
        MAXIMUM(100, "全速抽水 - 请手动换水");
        
        public final int pumpSpeed;
        public final String description;
        
        CleaningLevel(int pumpSpeed, String description) {
            this.pumpSpeed = pumpSpeed;
            this.description = description;
        }
    }
    
    private final AtomicReference<CleaningLevel> currentLevel = new AtomicReference<>(CleaningLevel.NORMAL);
    private final AtomicBoolean criticalMode = new AtomicBoolean(false);
    private final AtomicLong lastLevelChangeTime = new AtomicLong(0);
    private final AtomicLong lastAlertLogTime = new AtomicLong(0);
    private static final long LEVEL_CHANGE_COOLDOWN_MS = 15000;
    private static final long ALERT_COOLDOWN_MS = 10000;
    
    private volatile ThresholdConfig cachedConfig;
    private volatile long lastConfigRefreshTime = 0;
    private static final long CONFIG_CACHE_MS = 5000;
    
    @Transactional(readOnly = true)
    public void checkThresholds(WaterQuality data) {
        ThresholdConfig config = getCachedConfig();
        if (config == null) {
            logger.warn("阈值配置为空，跳过检测");
            return;
        }
        
        checkTurbidity(data.getTurbidity(), config);
        checkTemperature(data.getTemperature(), config.getTempMin(), config.getTempMax());
        checkPh(data.getPh(), config.getPhMin(), config.getPhMax());
    }
    
    private ThresholdConfig getCachedConfig() {
        long now = System.currentTimeMillis();
        if (cachedConfig == null || now - lastConfigRefreshTime > CONFIG_CACHE_MS) {
            try {
                cachedConfig = thresholdConfigRepository.findTopByOrderByIdDesc();
                lastConfigRefreshTime = now;
            } catch (Exception e) {
                logger.warn("获取阈值配置失败，使用缓存: {}", e.getMessage());
            }
        }
        return cachedConfig;
    }
    
    private void checkTurbidity(double turbidity, ThresholdConfig config) {
        long now = System.currentTimeMillis();
        
        CleaningLevel targetLevel = calculateCleaningLevel(turbidity, config);
        boolean isCritical = turbidity >= config.getTurbidityMax();
        
        if (now - lastLevelChangeTime.get() < LEVEL_CHANGE_COOLDOWN_MS && 
            currentLevel.get() == targetLevel && 
            criticalMode.get() == isCritical) {
            return;
        }
        
        boolean levelChanged = currentLevel.get() != targetLevel;
        boolean criticalChanged = criticalMode.get() != isCritical;
        
        if (!levelChanged && !criticalChanged) {
            return;
        }
        
        lastLevelChangeTime.set(now);
        
        if (levelChanged) {
            currentLevel.set(targetLevel);
            hardwareCommandQueue.submitPumpCommand(targetLevel.pumpSpeed);
            logger.info("浊度调节: {:.2f} NTU → {} (水泵 {}%)", 
                turbidity, targetLevel.description, targetLevel.pumpSpeed);
        }
        
        if (criticalChanged) {
            criticalMode.set(isCritical);
            
            if (isCritical) {
                logger.error("【极度危险】浊度 {:.2f} NTU 爆表！鱼苗有生命危险，请立即手动换水！", turbidity);
                
                if (now - lastAlertLogTime.get() > ALERT_COOLDOWN_MS * 2) {
                    saveAlertLogAsync("TURBIDITY", "CRITICAL", 
                        String.format("浊度爆表: %.2f NTU！鱼苗危险，请立即手动换水！", turbidity));
                    lastAlertLogTime.set(now);
                }
                
                webSocketService.sendCriticalAlert(
                    String.format("⚠️ 浊度爆表 %.2f NTU！<br/>鱼苗有被吸走危险，请立即手动换水！", turbidity),
                    turbidity
                );
            } else {
                logger.info("临界状态解除，浊度恢复至 {:.2f} NTU", turbidity);
                webSocketService.sendCriticalClear();
            }
        } else if (isCritical && now - lastAlertLogTime.get() > ALERT_COOLDOWN_MS * 3) {
            webSocketService.sendCriticalAlert(
                String.format("⚠️ 持续危险！浊度仍为 %.2f NTU<br/>请尽快手动换水保护鱼苗！", turbidity),
                turbidity
            );
            lastAlertLogTime.set(now);
        }
    }
    
    private CleaningLevel calculateCleaningLevel(double turbidity, ThresholdConfig config) {
        if (turbidity >= config.getTurbidityCritical()) {
            return turbidity >= config.getTurbidityMax() ? CleaningLevel.MAXIMUM : CleaningLevel.URGENCY;
        }
        if (turbidity >= config.getTurbidityHeavy()) {
            return CleaningLevel.STRONG;
        }
        if (turbidity >= config.getTurbidityModerate()) {
            return CleaningLevel.MODERATE;
        }
        if (turbidity >= config.getTurbiditySlight()) {
            return CleaningLevel.BREEZE;
        }
        return CleaningLevel.NORMAL;
    }
    
    private void checkTemperature(double temperature, double minTemp, double maxTemp) {
        if (temperature < minTemp) {
            logger.warn("水温过低！当前: {}°C, 最低阈值: {}°C", temperature, minTemp);
            hardwareCommandQueue.submitHeaterCommand(true, maxTemp);
        } else if (temperature > maxTemp) {
            logger.warn("水温过高！当前: {}°C, 最高阈值: {}°C", temperature, maxTemp);
            hardwareCommandQueue.submitHeaterCommand(false, 0);
        }
    }
    
    private void checkPh(double ph, double minPh, double maxPh) {
        if (ph < minPh || ph > maxPh) {
            long now = System.currentTimeMillis();
            if (now - lastAlertLogTime.get() > ALERT_COOLDOWN_MS * 2) {
                logger.warn("pH 值异常！当前: {}, 正常范围: {}-{}", ph, minPh, maxPh);
                saveAlertLogAsync("PH", "WARNING", 
                    String.format("pH 值异常: %.2f，正常范围: %.1f-%.1f", ph, minPh, maxPh));
                lastAlertLogTime.set(now);
            }
        }
    }
    
    private void saveAlertLogAsync(String type, String level, String message) {
        new Thread(() -> {
            try {
                AlertLog alert = new AlertLog();
                alert.setType(type);
                alert.setLevel(level);
                alert.setMessage(message);
                alertLogRepository.save(alert);
            } catch (Exception e) {
                logger.error("保存告警日志失败: {}", e.getMessage());
            }
        }, "AlertLogSaver-" + type).start();
    }
    
    public CleaningLevel getCurrentCleaningLevel() {
        return currentLevel.get();
    }
    
    public boolean isCriticalMode() {
        return criticalMode.get();
    }
    
    public int getCurrentPumpSpeed() {
        return currentLevel.get().pumpSpeed;
    }
}
