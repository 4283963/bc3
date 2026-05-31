# 🐠 生态鱼缸智能调理系统

一套完整的远程鱼缸监控与自动化管理解决方案，确保出差时娇贵的孔雀鱼也能健康生存。

## 系统架构

```
┌─────────────────┐     WebSocket      ┌─────────────────┐     HTTP      ┌─────────────────┐
│   React 前端     │ ◄───────────────── │   Java 后端      │ ◄─────────── │   Go 硬件控制    │
│  (仪表盘)        │    实时数据推送     │  (数据处理)      │    加急指令    │  (水泵/加温棒)   │
└─────────────────┘                    └─────────────────┘               └─────────────────┘
         │                                      │
         │                                      │ HTTP
         │                                      ▼
         │                               ┌─────────────────┐
         └──────────────────────────────►│    传感器数据    │
                                         │    (模拟/真实)   │
                                         └─────────────────┘
```

## 技术栈

### 前端
- **React 18** + **TypeScript**
- **Vite** - 构建工具
- **TailwindCSS 3** - 样式框架
- **Framer Motion** - 动画效果
- **Recharts** - 实时曲线图
- **Zustand** - 状态管理

### Java 后端
- **Spring Boot 2.7**
- **Spring Data JPA** - 数据持久化
- **WebSocket** - 实时推送
- **H2 Database** - 内存数据库

### Go 硬件控制
- **Gin Web Framework**
- 模拟硬件控制（水泵、加温棒）

## 快速开始

### 1. 启动 Go 硬件控制服务
```bash
cd backend-go
go mod download
go run main.go
```
服务运行在: http://localhost:8081

### 2. 启动 Java 后端
```bash
cd backend-java
mvn spring-boot:run
```
服务运行在: http://localhost:8080
H2 控制台: http://localhost:8080/h2-console

### 3. 启动 React 前端
```bash
cd frontend
npm install
npm run dev
```
前端运行在: http://localhost:5173

## 功能特性

### 📊 实时监控
- **酸碱度 (pH)**: 监测水质酸碱度，正常范围 6.5-7.5
- **水温**: 实时监测水温，孔雀鱼适宜温度 24-28°C
- **浊度**: 监测水质浑浊度，鱼粪堆积会升高浊度

### 📈 数据可视化
- 实时曲线图展示历史数据
- 平滑动画过渡效果
- 数据点悬停详情

### ⚠️ 智能告警
- **浊度超标自动清理**: 浊度超过阈值时自动启动水泵全速运行
- **温度自动调节**: 水温过低自动开启加温棒
- **加急动画弹窗**: 告警时弹出小鱼吐泡泡动画

### 🎛️ 设备控制
- **滤水泵**: 0-100% 速度调节
- **加温棒**: 开关控制 + 温度设定
- 快捷预设按钮

### ⚙️ 阈值配置
- 可自定义各项水质参数告警阈值
- 实时保存配置

## API 接口

### Java 后端 (8080)

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/water-quality/latest` | 获取最新水质数据 |
| GET | `/api/water-quality/history` | 获取历史数据 |
| POST | `/api/water-quality` | 上报传感器数据 |
| GET | `/api/devices/status` | 获取设备状态 |
| POST | `/api/devices/pump` | 设置水泵速度 |
| POST | `/api/devices/heater` | 设置加温棒 |
| GET | `/api/thresholds` | 获取阈值配置 |
| PUT | `/api/thresholds` | 更新阈值配置 |
| WS | `/websocket/dashboard` | WebSocket 实时推送 |

### Go 硬件控制 (8081)

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/hardware/status` | 获取硬件状态 |
| POST | `/api/hardware/pump` | 设置水泵速度 `{speed: number}` |
| POST | `/api/hardware/heater` | 控制加温棒 `{on: boolean, targetTemp: number}` |

## 演示说明

当前版本使用模拟数据演示系统功能：

1. 前端每 2 秒生成模拟传感器数据
2. 当浊度超过 50 NTU 时自动触发加急清理模式
3. 弹出小鱼吐泡泡的动画提示
4. 滤水泵自动切换到 100% 全速运行

接入真实传感器后，只需修改前端数据来源为 Java 后端 API 即可。

## 项目结构

```
bc3/
├── frontend/              # React 前端
│   ├── src/
│   │   ├── components/    # UI 组件
│   │   ├── pages/         # 页面
│   │   ├── store/         # 状态管理
│   │   ├── types/         # 类型定义
│   │   └── utils/         # 工具函数
│   └── package.json
├── backend-java/          # Java 后端
│   ├── src/main/java/
│   │   └── com/aquarium/
│   │       ├── controller/   # 控制器
│   │       ├── service/      # 业务逻辑
│   │       ├── entity/       # 数据实体
│   │       ├── repository/   # 数据访问
│   │       └── config/       # 配置
│   └── pom.xml
└── backend-go/           # Go 硬件控制
    ├── main.go
    └── go.mod
```

## 未来扩展

- 接入真实的 pH、温度、浊度传感器
- 添加视频流监控
- 手机 App 推送通知
- 水质数据分析与预测
- 自动喂食器控制
