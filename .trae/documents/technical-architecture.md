## 1. 架构设计

```mermaid
graph TB
    subgraph "前端展示层"
        F["React 仪表盘"]
        F --> F1["实时曲线图"]
        F --> F2["数据卡片"]
        F --> F3["加急动画组件"]
        F --> F4["设备控制面板"]
    end
    
    subgraph "Java 业务层"
        J["Spring Boot 后端"]
        J --> J1["数据接收 API"]
        J --> J2["阈值检测服务"]
        J --> J3["WebSocket 推送"]
        J --> J4["Go 服务客户端"]
    end
    
    subgraph "Go 硬件控制层"
        G["Go HTTP 服务"]
        G --> G1["水泵控制"]
        G --> G2["加温棒控制"]
    end
    
    subgraph "数据存储层"
        DB["MySQL 数据库"]
        DB --> DB1["水质数据表"]
        DB --> DB2["设备状态表"]
        DB --> DB3["告警记录表"]
    end
    
    subgraph "传感器层"
        S["传感器模拟/真实设备"]
        S --> S1["pH 传感器"]
        S --> S2["温度传感器"]
        S --> S3["浊度传感器"]
    end
    
    S -->|HTTP| J1
    J1 --> DB
    J2 -->|浊度超标| J4
    J4 -->|HTTP| G
    J3 -->|WebSocket| F
    F -->|HTTP| J
```

## 2. 技术描述

- **前端**: React@18 + TypeScript + Vite + TailwindCSS@3 + Recharts + Framer Motion
- **初始化工具**: npm create vite@latest
- **Java 后端**: Spring Boot 2.7 + Spring Data JPA + WebSocket + MySQL
- **Go 后端**: Go 1.21 + Gin Web Framework
- **数据库**: MySQL 8.0
- **通信协议**: HTTP/REST + WebSocket

## 3. 路由定义

| 路由 | 页面/组件 | 功能 |
|------|----------|------|
| / | 仪表盘主页 | 实时数据展示、曲线图、加急动画 |
| /devices | 设备控制页 | 手动控制水泵和加温棒 |
| /settings | 阈值设置页 | 配置告警参数 |

## 4. API 定义

### 4.1 Java 后端 API

```typescript
// 水质数据
interface WaterQualityData {
  id: number;
  ph: number;
  temperature: number;
  turbidity: number;
  timestamp: string;
}

// 设备状态
interface DeviceStatus {
  pumpSpeed: number; // 0-100
  heaterTemp: number;
  heaterOn: boolean;
}

// 加急指令
interface UrgentCommand {
  type: 'CLEANING' | 'HEATING';
  level: 'NORMAL' | 'URGENT';
  timestamp: string;
}

// API 端点
GET  /api/water-quality/latest          // 获取最新水质数据
GET  /api/water-quality/history?hours=24 // 获取历史数据
POST /api/water-quality                 // 传感器上报数据
GET  /api/devices/status                // 获取设备状态
POST /api/devices/pump                  // 设置水泵速度
POST /api/devices/heater                // 设置加温棒
GET  /api/thresholds                    // 获取阈值配置
PUT  /api/thresholds                    // 更新阈值配置

// WebSocket 推送
/websocket/dashboard  // 实时推送：数据更新、加急告警
```

### 4.2 Go 硬件控制 API

```typescript
POST /api/hardware/pump     // { speed: number } 设置水泵速度
POST /api/hardware/heater   // { on: boolean, targetTemp: number } 控制加温棒
GET  /api/hardware/status   // 获取硬件状态
```

## 5. Java 后端架构

```mermaid
graph LR
    A["Controller层"] --> B["Service层"]
    B --> C["Repository层"]
    C --> D["MySQL数据库"]
    B --> E["WebSocket推送"]
    B --> F["Go服务客户端"]
    B --> G["阈值检测引擎"]
```

## 6. 数据模型

### 6.1 ER 图

```mermaid
erDiagram
    WATER_QUALITY {
        bigint id PK
        decimal ph
        decimal temperature
        decimal turbidity
        datetime timestamp
    }
    
    DEVICE_STATUS {
        bigint id PK
        int pump_speed
        decimal heater_temp
        boolean heater_on
        datetime updated_at
    }
    
    THRESHOLD_CONFIG {
        bigint id PK
        decimal turbidity_max
        decimal temp_min
        decimal temp_max
        decimal ph_min
        decimal ph_max
    }
    
    ALERT_LOG {
        bigint id PK
        varchar type
        varchar level
        text message
        datetime created_at
    }
```

### 6.2 DDL 语句

```sql
CREATE TABLE water_quality (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    ph DECIMAL(4,2) NOT NULL,
    temperature DECIMAL(4,2) NOT NULL,
    turbidity DECIMAL(5,2) NOT NULL,
    timestamp DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_timestamp (timestamp)
);

CREATE TABLE device_status (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    pump_speed INT NOT NULL DEFAULT 30,
    heater_temp DECIMAL(4,2) NOT NULL DEFAULT 26.0,
    heater_on BOOLEAN NOT NULL DEFAULT FALSE,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE threshold_config (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    turbidity_max DECIMAL(5,2) NOT NULL DEFAULT 50.0,
    temp_min DECIMAL(4,2) NOT NULL DEFAULT 24.0,
    temp_max DECIMAL(4,2) NOT NULL DEFAULT 28.0,
    ph_min DECIMAL(4,2) NOT NULL DEFAULT 6.5,
    ph_max DECIMAL(4,2) NOT NULL DEFAULT 7.5
);

CREATE TABLE alert_log (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    type VARCHAR(50) NOT NULL,
    level VARCHAR(20) NOT NULL,
    message TEXT,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO threshold_config (turbidity_max, temp_min, temp_max, ph_min, ph_max)
VALUES (50.0, 24.0, 28.0, 6.5, 7.5);

INSERT INTO device_status (pump_speed, heater_temp, heater_on)
VALUES (30, 26.0, FALSE);
```
