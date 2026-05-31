package main

import (
	"context"
	"fmt"
	"log"
	"net/http"
	"sync"
	"time"

	"github.com/gin-gonic/gin"
)

type HardwareStatus struct {
	PumpSpeed   int     `json:"pumpSpeed"`
	HeaterOn    bool    `json:"heaterOn"`
	HeaterTemp  float64 `json:"heaterTemp"`
	CurrentTemp float64 `json:"currentTemp"`
	LastUpdated string  `json:"lastUpdated"`
}

type PumpRequest struct {
	Speed int `json:"speed" binding:"required,min=0,max=100"`
}

type HeaterRequest struct {
	On         bool    `json:"on"`
	TargetTemp float64 `json:"targetTemp"`
}

type Command struct {
	Type      string
	Speed     int
	HeaterOn  bool
	HeaterTemp float64
	Timestamp time.Time
}

var (
	status HardwareStatus
	mu     sync.RWMutex
	
	commandQueue chan Command
	queueCtx     context.Context
	queueCancel  context.CancelFunc
	
	lastPumpCmdTime   time.Time
	lastHeaterCmdTime time.Time
	minCmdInterval    = 500 * time.Millisecond
	
	healthStatus = struct {
		sync.RWMutex
		isHealthy bool
		lastError time.Time
		errorCount int
	}{isHealthy: true}
)

func init() {
	status = HardwareStatus{
		PumpSpeed:   30,
		HeaterOn:    false,
		HeaterTemp:  26.0,
		CurrentTemp: 25.5,
		LastUpdated: time.Now().Format(time.RFC3339),
	}
	
	commandQueue = make(chan Command, 100)
	queueCtx, queueCancel = context.WithCancel(context.Background())
}

func main() {
	go processCommandQueue()
	go simulateHardware()
	go healthMonitor()

	r := gin.Default()

	r.Use(func(c *gin.Context) {
		c.Writer.Header().Set("Access-Control-Allow-Origin", "*")
		c.Writer.Header().Set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
		c.Writer.Header().Set("Access-Control-Allow-Headers", "Content-Type")
		if c.Request.Method == "OPTIONS" {
			c.AbortWithStatus(http.StatusNoContent)
			return
		}
		c.Next()
	})

	api := r.Group("/api/hardware")
	{
		api.GET("/status", getStatus)
		api.GET("/health", getHealth)
		api.POST("/pump", setPumpSpeed)
		api.POST("/heater", setHeater)
		api.POST("/reset", resetHardware)
	}

	fmt.Println("=== 生态鱼缸智能调理系统 Go 硬件控制服务启动成功 ===")
	fmt.Println("服务端口: 8081")
	fmt.Println("API 端点:")
	fmt.Println("  GET  /api/hardware/status - 获取硬件状态")
	fmt.Println("  GET  /api/hardware/health - 获取健康状态")
	fmt.Println("  POST /api/hardware/pump   - 设置水泵速度")
	fmt.Println("  POST /api/hardware/heater - 控制加温棒")
	fmt.Println("  POST /api/hardware/reset  - 硬件重置")
	fmt.Println("================================================")

	if err := r.Run(":8081"); err != nil {
		log.Fatal("启动失败:", err)
	}
}

func processCommandQueue() {
	log.Println("[系统] 硬件命令处理队列已启动")
	
	for {
		select {
		case <-queueCtx.Done():
			log.Println("[系统] 命令处理队列已关闭")
			return
		case cmd := <-commandQueue:
			executeCommand(cmd)
		case <-time.After(5 * time.Second):
		}
	}
}

func executeCommand(cmd Command) {
	mu.Lock()
	defer mu.Unlock()
	
	now := time.Now()
	
	switch cmd.Type {
	case "PUMP":
		if now.Sub(lastPumpCmdTime) < minCmdInterval {
			log.Printf("[限流] 水泵命令过于频繁，跳过: speed=%d", cmd.Speed)
			return
		}
		
		if status.PumpSpeed == cmd.Speed {
			log.Printf("[优化] 水泵速度已是 %d%%，跳过", cmd.Speed)
			return
		}
		
		oldSpeed := status.PumpSpeed
		status.PumpSpeed = cmd.Speed
		status.LastUpdated = now.Format(time.RFC3339)
		lastPumpCmdTime = now
		
		log.Printf("[执行] 水泵速度: %d%% → %d%% (队列剩余: %d)", 
			oldSpeed, cmd.Speed, len(commandQueue))
		
	case "HEATER":
		if now.Sub(lastHeaterCmdTime) < minCmdInterval {
			log.Printf("[限流] 加温命令过于频繁，跳过: on=%v", cmd.HeaterOn)
			return
		}
		
		if status.HeaterOn == cmd.HeaterOn && 
			(!cmd.HeaterOn || abs(status.HeaterTemp - cmd.HeaterTemp) < 0.1) {
			log.Printf("[优化] 加温棒状态已是 on=%v temp=%.1f，跳过", 
				status.HeaterOn, status.HeaterTemp)
			return
		}
		
		oldOn, oldTemp := status.HeaterOn, status.HeaterTemp
		status.HeaterOn = cmd.HeaterOn
		if cmd.HeaterOn {
			status.HeaterTemp = cmd.HeaterTemp
		}
		status.LastUpdated = now.Format(time.RFC3339)
		lastHeaterCmdTime = now
		
		log.Printf("[执行] 加温棒: on=%v→%v temp=%.1f→%.1f (队列剩余: %d)", 
			oldOn, cmd.HeaterOn, oldTemp, cmd.HeaterTemp, len(commandQueue))
	}
}

func healthMonitor() {
	ticker := time.NewTicker(10 * time.Second)
	defer ticker.Stop()
	
	for range ticker.C {
		healthStatus.Lock()
		if healthStatus.errorCount > 5 {
			healthStatus.isHealthy = false
			log.Printf("[警告] 检测到异常，错误计数: %d", healthStatus.errorCount)
		} else if healthStatus.errorCount > 0 {
			healthStatus.errorCount--
		}
		healthStatus.Unlock()
	}
}

func getStatus(c *gin.Context) {
	mu.RLock()
	defer mu.RUnlock()
	
	c.JSON(http.StatusOK, gin.H{
		"status": status,
		"queueSize": len(commandQueue),
	})
}

func getHealth(c *gin.Context) {
	healthStatus.RLock()
	defer healthStatus.RUnlock()
	
	c.JSON(http.StatusOK, gin.H{
		"healthy": healthStatus.isHealthy,
		"errorCount": healthStatus.errorCount,
		"lastError": healthStatus.lastError,
		"uptime": "OK",
	})
}

func setPumpSpeed(c *gin.Context) {
	var req PumpRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		recordError()
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	
	cmd := Command{
		Type:      "PUMP",
		Speed:     req.Speed,
		Timestamp: time.Now(),
	}
	
	select {
	case commandQueue <- cmd:
		c.JSON(http.StatusOK, gin.H{
			"success":   true,
			"message":   fmt.Sprintf("水泵命令已入队: %d%%", req.Speed),
			"queueSize": len(commandQueue),
		})
	default:
		recordError()
		c.JSON(http.StatusServiceUnavailable, gin.H{
			"success": false,
			"message": "命令队列已满，请稍后重试",
		})
	}
}

func setHeater(c *gin.Context) {
	var req HeaterRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		recordError()
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	
	cmd := Command{
		Type:       "HEATER",
		HeaterOn:   req.On,
		HeaterTemp: req.TargetTemp,
		Timestamp:  time.Now(),
	}
	
	select {
	case commandQueue <- cmd:
		c.JSON(http.StatusOK, gin.H{
			"success":   true,
			"message":   fmt.Sprintf("加温命令已入队: on=%v, temp=%.1f", req.On, req.TargetTemp),
			"queueSize": len(commandQueue),
		})
	default:
		recordError()
		c.JSON(http.StatusServiceUnavailable, gin.H{
			"success": false,
			"message": "命令队列已满，请稍后重试",
		})
	}
}

func resetHardware(c *gin.Context) {
	mu.Lock()
	defer mu.Unlock()
	
	for len(commandQueue) > 0 {
		<-commandQueue
	}
	
	status.PumpSpeed = 30
	status.HeaterOn = false
	status.HeaterTemp = 26.0
	status.LastUpdated = time.Now().Format(time.RFC3339)
	
	healthStatus.Lock()
	healthStatus.isHealthy = true
	healthStatus.errorCount = 0
	healthStatus.Unlock()
	
	log.Println("[重置] 硬件状态已重置为默认值")
	
	c.JSON(http.StatusOK, gin.H{
		"success": true,
		"message": "硬件已重置",
		"status":  status,
	})
}

func simulateHardware() {
	ticker := time.NewTicker(1 * time.Second)
	defer ticker.Stop()

	for range ticker.C {
		mu.Lock()
		
		if status.HeaterOn {
			if status.CurrentTemp < status.HeaterTemp {
				status.CurrentTemp += 0.1
			} else if status.CurrentTemp > status.HeaterTemp {
				status.CurrentTemp -= 0.05
			}
		} else {
			if status.CurrentTemp > 24.0 {
				status.CurrentTemp -= 0.02
			}
		}
		
		status.LastUpdated = time.Now().Format(time.RFC3339)
		mu.Unlock()
	}
}

func recordError() {
	healthStatus.Lock()
	defer healthStatus.Unlock()
	healthStatus.errorCount++
	healthStatus.lastError = time.Now()
}

func abs(x float64) float64 {
	if x < 0 {
		return -x
	}
	return x
}
