package com.aquarium.config;

import com.aquarium.entity.DeviceStatus;
import com.aquarium.entity.ThresholdConfig;
import com.aquarium.repository.DeviceStatusRepository;
import com.aquarium.repository.ThresholdConfigRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements CommandLineRunner {
    
    @Autowired
    private ThresholdConfigRepository thresholdConfigRepository;
    
    @Autowired
    private DeviceStatusRepository deviceStatusRepository;
    
    @Override
    public void run(String... args) {
        if (thresholdConfigRepository.count() == 0) {
            ThresholdConfig config = new ThresholdConfig();
            config.setTurbiditySlight(35.0);
            config.setTurbidityModerate(45.0);
            config.setTurbidityHeavy(55.0);
            config.setTurbidityCritical(70.0);
            config.setTurbidityMax(80.0);
            config.setTempMin(24.0);
            config.setTempMax(28.0);
            config.setPhMin(6.5);
            config.setPhMax(7.5);
            thresholdConfigRepository.save(config);
            System.out.println("=== 多档位阈值配置已初始化 ===");
            System.out.println("  微风模式: >35 NTU → 水泵 40%");
            System.out.println("  标准模式: >45 NTU → 水泵 55%");
            System.out.println("  强力模式: >55 NTU → 水泵 70%");
            System.out.println("  加急模式: >70 NTU → 水泵 85%");
            System.out.println("  全速模式: >80 NTU → 水泵 100% (危险警告)");
        }
        
        if (deviceStatusRepository.count() == 0) {
            DeviceStatus status = new DeviceStatus();
            status.setPumpSpeed(30);
            status.setHeaterTemp(26.0);
            status.setHeaterOn(false);
            deviceStatusRepository.save(status);
        }
    }
}
