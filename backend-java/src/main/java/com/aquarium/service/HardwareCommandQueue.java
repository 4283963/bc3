package com.aquarium.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import javax.annotation.PostConstruct;
import javax.annotation.PreDestroy;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicInteger;

@Component
public class HardwareCommandQueue {
    private static final Logger logger = LoggerFactory.getLogger(HardwareCommandQueue.class);
    
    private final BlockingQueue<HardwareCommand> commandQueue = new LinkedBlockingQueue<>(100);
    private final ExecutorService executor = Executors.newSingleThreadExecutor();
    private final AtomicBoolean running = new AtomicBoolean(true);
    
    private final AtomicInteger currentPumpSpeed = new AtomicInteger(30);
    private final AtomicBoolean currentHeaterOn = new AtomicBoolean(false);
    private final AtomicDouble currentHeaterTemp = new AtomicDouble(26.0);
    
    private volatile long lastPumpCommandTime = 0;
    private volatile long lastHeaterCommandTime = 0;
    private static final long MIN_COMMAND_INTERVAL_MS = 500;
    
    @Autowired
    private GoHardwareClient goHardwareClient;
    
    @PostConstruct
    public void init() {
        executor.submit(this::processQueue);
        logger.info("硬件命令队列已启动");
    }
    
    @PreDestroy
    public void shutdown() {
        running.set(false);
        executor.shutdown();
        try {
            if (!executor.awaitTermination(5, TimeUnit.SECONDS)) {
                executor.shutdownNow();
            }
        } catch (InterruptedException e) {
            executor.shutdownNow();
        }
        logger.info("硬件命令队列已关闭");
    }
    
    public boolean submitPumpCommand(int speed) {
        if (speed < 0 || speed > 100) {
            logger.warn("无效的水泵速度: {}", speed);
            return false;
        }
        
        if (currentPumpSpeed.get() == speed) {
            logger.debug("水泵速度已是 {}, 跳过命令", speed);
            return true;
        }
        
        HardwareCommand cmd = new HardwareCommand(CommandType.PUMP, speed, false, 0);
        boolean offered = commandQueue.offer(cmd);
        if (!offered) {
            logger.warn("硬件命令队列已满，丢弃水泵命令: {}", speed);
        }
        return offered;
    }
    
    public boolean submitHeaterCommand(boolean on, double targetTemp) {
        if (currentHeaterOn.get() == on && 
            (!on || Math.abs(currentHeaterTemp.get() - targetTemp) < 0.1)) {
            logger.debug("加温棒状态已是 on={}, temp={}, 跳过命令", on, targetTemp);
            return true;
        }
        
        HardwareCommand cmd = new HardwareCommand(CommandType.HEATER, 0, on, targetTemp);
        boolean offered = commandQueue.offer(cmd);
        if (!offered) {
            logger.warn("硬件命令队列已满，丢弃加温命令: on={}", on);
        }
        return offered;
    }
    
    private void processQueue() {
        while (running.get()) {
            try {
                HardwareCommand cmd = commandQueue.poll(1, TimeUnit.SECONDS);
                if (cmd == null) {
                    continue;
                }
                
                executeCommand(cmd);
                
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
                break;
            } catch (Exception e) {
                logger.error("处理硬件命令时发生错误: {}", e.getMessage());
            }
        }
    }
    
    private void executeCommand(HardwareCommand cmd) {
        long now = System.currentTimeMillis();
        
        try {
            switch (cmd.type) {
                case PUMP:
                    if (now - lastPumpCommandTime < MIN_COMMAND_INTERVAL_MS) {
                        logger.debug("水泵命令太频繁，节流: {}", cmd.speed);
                        return;
                    }
                    
                    boolean pumpSuccess = executeWithTimeout(() -> 
                        goHardwareClient.setPumpSpeed(cmd.speed), 3000);
                    
                    if (pumpSuccess) {
                        currentPumpSpeed.set(cmd.speed);
                        lastPumpCommandTime = now;
                        logger.info("水泵命令执行成功: {}%", cmd.speed);
                    } else {
                        logger.error("水泵命令执行超时或失败: {}%", cmd.speed);
                    }
                    break;
                    
                case HEATER:
                    if (now - lastHeaterCommandTime < MIN_COMMAND_INTERVAL_MS) {
                        logger.debug("加温命令太频繁，节流: on={}", cmd.heaterOn);
                        return;
                    }
                    
                    boolean heaterSuccess = executeWithTimeout(() -> 
                        goHardwareClient.setHeater(cmd.heaterOn, cmd.heaterTemp), 3000);
                    
                    if (heaterSuccess) {
                        currentHeaterOn.set(cmd.heaterOn);
                        currentHeaterTemp.set(cmd.heaterTemp);
                        lastHeaterCommandTime = now;
                        logger.info("加温命令执行成功: on={}, temp={}", cmd.heaterOn, cmd.heaterTemp);
                    } else {
                        logger.error("加温命令执行超时或失败: on={}", cmd.heaterOn);
                    }
                    break;
            }
        } catch (Exception e) {
            logger.error("执行硬件命令异常: {}", e.getMessage());
        }
    }
    
    private <T> T executeWithTimeout(Callable<T> task, long timeoutMs) {
        ExecutorService timeoutExecutor = Executors.newSingleThreadExecutor();
        Future<T> future = timeoutExecutor.submit(task);
        try {
            return future.get(timeoutMs, TimeUnit.MILLISECONDS);
        } catch (TimeoutException e) {
            future.cancel(true);
            logger.error("硬件命令执行超时");
            return null;
        } catch (Exception e) {
            logger.error("硬件命令执行异常: {}", e.getMessage());
            return null;
        } finally {
            timeoutExecutor.shutdown();
        }
    }
    
    public int getCurrentPumpSpeed() {
        return currentPumpSpeed.get();
    }
    
    public boolean isCurrentHeaterOn() {
        return currentHeaterOn.get();
    }
    
    public double getCurrentHeaterTemp() {
        return currentHeaterTemp.get();
    }
    
    public int getQueueSize() {
        return commandQueue.size();
    }
    
    private static class HardwareCommand {
        final CommandType type;
        final int speed;
        final boolean heaterOn;
        final double heaterTemp;
        final long timestamp;
        
        HardwareCommand(CommandType type, int speed, boolean heaterOn, double heaterTemp) {
            this.type = type;
            this.speed = speed;
            this.heaterOn = heaterOn;
            this.heaterTemp = heaterTemp;
            this.timestamp = System.currentTimeMillis();
        }
    }
    
    private enum CommandType {
        PUMP, HEATER
    }
    
    private static class AtomicDouble {
        private volatile double value;
        
        AtomicDouble(double value) {
            this.value = value;
        }
        
        double get() {
            return value;
        }
        
        void set(double value) {
            this.value = value;
        }
    }
}
