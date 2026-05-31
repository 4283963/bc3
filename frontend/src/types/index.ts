export interface WaterQualityData {
  id: number;
  ph: number;
  temperature: number;
  turbidity: number;
  timestamp: string;
}

export interface DeviceStatus {
  pumpSpeed: number;
  heaterTemp: number;
  heaterOn: boolean;
}

export interface ThresholdConfig {
  turbiditySlight: number;
  turbidityModerate: number;
  turbidityHeavy: number;
  turbidityCritical: number;
  turbidityMax: number;
  tempMin: number;
  tempMax: number;
  phMin: number;
  phMax: number;
}

export interface UrgentCommand {
  type: 'CLEANING' | 'HEATING';
  level: 'NORMAL' | 'URGENT';
  timestamp: string;
  message?: string;
}

export interface CriticalAlert {
  message: string;
  turbidity: number;
  level: 'CRITICAL';
  timestamp: string;
}

export type AlertLevel = 'normal' | 'warning' | 'danger' | 'critical';

export type CleaningLevel = 
  | 'NORMAL'
  | 'BREEZE'
  | 'MODERATE'
  | 'STRONG'
  | 'URGENCY'
  | 'MAXIMUM';
