import { WaterQualityData, ThresholdConfig, AlertLevel, CleaningLevel } from '../types';

export const generateMockData = (): WaterQualityData => {
  const now = new Date();
  return {
    id: Date.now(),
    ph: parseFloat((6.8 + Math.random() * 1.2).toFixed(2)),
    temperature: parseFloat((25 + Math.random() * 3).toFixed(2)),
    turbidity: parseFloat((20 + Math.random() * 70).toFixed(2)),
    timestamp: now.toISOString(),
  };
};

export const generateHistoryData = (count: number = 60): WaterQualityData[] => {
  const data: WaterQualityData[] = [];
  const now = Date.now();
  for (let i = count - 1; i >= 0; i--) {
    const timestamp = new Date(now - i * 1000);
    data.push({
      id: now - i,
      ph: parseFloat((6.8 + Math.sin(i / 10) * 0.3 + Math.random() * 0.2).toFixed(2)),
      temperature: parseFloat((25.5 + Math.sin(i / 15) * 0.5 + Math.random() * 0.3).toFixed(2)),
      turbidity: parseFloat((25 + Math.sin(i / 8) * 30 + Math.random() * 10).toFixed(2)),
      timestamp: timestamp.toISOString(),
    });
  }
  return data;
};

export const getStatusLevel = (
  value: number,
  min: number,
  max: number
): AlertLevel => {
  const range = max - min;
  const warningThreshold = range * 0.2;
  if (value < min + warningThreshold || value > max - warningThreshold) {
    return 'warning';
  }
  if (value < min || value > max) {
    return 'danger';
  }
  return 'normal';
};

export const getTurbidityStatus = (
  turbidity: number,
  thresholds: ThresholdConfig
): { level: AlertLevel; cleaningLevel: CleaningLevel; description: string } => {
  if (turbidity >= thresholds.turbidityMax) {
    return {
      level: 'critical',
      cleaningLevel: 'MAXIMUM',
      description: '全速抽水 - 鱼苗危险！请立即手动换水',
    };
  }
  if (turbidity >= thresholds.turbidityCritical) {
    return {
      level: 'danger',
      cleaningLevel: 'URGENCY',
      description: '加急模式 - 强力过滤中',
    };
  }
  if (turbidity >= thresholds.turbidityHeavy) {
    return {
      level: 'danger',
      cleaningLevel: 'STRONG',
      description: '强力模式 - 加强过滤',
    };
  }
  if (turbidity >= thresholds.turbidityModerate) {
    return {
      level: 'warning',
      cleaningLevel: 'MODERATE',
      description: '标准模式 - 正常过滤',
    };
  }
  if (turbidity >= thresholds.turbiditySlight) {
    return {
      level: 'warning',
      cleaningLevel: 'BREEZE',
      description: '微风模式 - 轻微过滤',
    };
  }
  return {
    level: 'normal',
    cleaningLevel: 'NORMAL',
    description: '正常运行',
  };
};

export const getPumpSpeedForLevel = (level: CleaningLevel): number => {
  const speeds: Record<CleaningLevel, number> = {
    NORMAL: 30,
    BREEZE: 40,
    MODERATE: 55,
    STRONG: 70,
    URGENCY: 85,
    MAXIMUM: 100,
  };
  return speeds[level];
};

export const formatTime = (isoString: string): string => {
  const date = new Date(isoString);
  return date.toLocaleTimeString('zh-CN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
};
