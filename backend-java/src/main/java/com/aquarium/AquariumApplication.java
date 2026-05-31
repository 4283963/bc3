package com.aquarium;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class AquariumApplication {
    public static void main(String[] args) {
        SpringApplication.run(AquariumApplication.class, args);
        System.out.println("=== 生态鱼缸智能调理系统 Java 后端启动成功 ===");
        System.out.println("API 端口: 8080");
        System.out.println("H2 控制台: http://localhost:8080/h2-console");
    }
}
