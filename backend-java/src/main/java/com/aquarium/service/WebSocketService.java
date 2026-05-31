package com.aquarium.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

import javax.websocket.*;
import javax.websocket.server.ServerEndpoint;
import java.io.IOException;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.CopyOnWriteArraySet;

@Component
@ServerEndpoint("/websocket/dashboard")
public class WebSocketService {
    private static final Logger logger = LoggerFactory.getLogger(WebSocketService.class);
    
    private static CopyOnWriteArraySet<Session> sessions = new CopyOnWriteArraySet<>();
    private static ObjectMapper objectMapper = new ObjectMapper();
    
    @OnOpen
    public void onOpen(Session session) {
        sessions.add(session);
        logger.info("WebSocket 连接建立: {}, 当前连接数: {}", session.getId(), sessions.size());
    }
    
    @OnClose
    public void onClose(Session session) {
        sessions.remove(session);
        logger.info("WebSocket 连接关闭: {}, 当前连接数: {}", session.getId(), sessions.size());
    }
    
    @OnMessage
    public void onMessage(String message, Session session) {
        logger.debug("收到 WebSocket 消息: {}", message);
    }
    
    @OnError
    public void onError(Session session, Throwable error) {
        logger.error("WebSocket 错误: {}", error.getMessage());
    }
    
    public void broadcast(String message) {
        for (Session session : sessions) {
            if (session.isOpen()) {
                try {
                    session.getBasicRemote().sendText(message);
                } catch (IOException e) {
                    logger.error("发送 WebSocket 消息失败: {}", e.getMessage());
                }
            }
        }
    }
    
    public void sendWaterQualityUpdate(Object data) {
        try {
            Map<String, Object> message = new HashMap<>();
            message.put("type", "WATER_QUALITY_UPDATE");
            message.put("data", data);
            message.put("timestamp", LocalDateTime.now().format(DateTimeFormatter.ISO_LOCAL_DATE_TIME));
            broadcast(objectMapper.writeValueAsString(message));
        } catch (Exception e) {
            logger.error("序列化水质数据失败: {}", e.getMessage());
        }
    }
    
    public void sendUrgentCommand(String type, String level, String message) {
        try {
            Map<String, Object> data = new HashMap<>();
            data.put("type", type);
            data.put("level", level);
            data.put("message", message);
            data.put("timestamp", LocalDateTime.now().format(DateTimeFormatter.ISO_LOCAL_DATE_TIME));
            
            Map<String, Object> wrapper = new HashMap<>();
            wrapper.put("type", "URGENT_COMMAND");
            wrapper.put("data", data);
            
            broadcast(objectMapper.writeValueAsString(wrapper));
            logger.info("发送加急指令: type={}, level={}", type, level);
        } catch (Exception e) {
            logger.error("序列化加急指令失败: {}", e.getMessage());
        }
    }
    
    public void sendDeviceStatusUpdate(Object data) {
        try {
            Map<String, Object> message = new HashMap<>();
            message.put("type", "DEVICE_STATUS_UPDATE");
            message.put("data", data);
            message.put("timestamp", LocalDateTime.now().format(DateTimeFormatter.ISO_LOCAL_DATE_TIME));
            broadcast(objectMapper.writeValueAsString(message));
        } catch (Exception e) {
            logger.error("序列化设备状态数据失败: {}", e.getMessage());
        }
    }
    
    public void sendCriticalAlert(String message, double turbidity) {
        try {
            Map<String, Object> data = new HashMap<>();
            data.put("message", message);
            data.put("turbidity", turbidity);
            data.put("level", "CRITICAL");
            data.put("timestamp", LocalDateTime.now().format(DateTimeFormatter.ISO_LOCAL_DATE_TIME));
            
            Map<String, Object> wrapper = new HashMap<>();
            wrapper.put("type", "CRITICAL_ALERT");
            wrapper.put("data", data);
            
            broadcast(objectMapper.writeValueAsString(wrapper));
            logger.error("发送临界告警: {}", message);
        } catch (Exception e) {
            logger.error("序列化临界告警失败: {}", e.getMessage());
        }
    }
    
    public void sendCriticalClear() {
        try {
            Map<String, Object> wrapper = new HashMap<>();
            wrapper.put("type", "CRITICAL_CLEAR");
            wrapper.put("timestamp", LocalDateTime.now().format(DateTimeFormatter.ISO_LOCAL_DATE_TIME));
            
            broadcast(objectMapper.writeValueAsString(wrapper));
            logger.info("临界告警已解除");
        } catch (Exception e) {
            logger.error("序列化临界解除消息失败: {}", e.getMessage());
        }
    }
}
