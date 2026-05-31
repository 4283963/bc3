import { create } from 'zustand';
import { WaterQualityData, DeviceStatus, ThresholdConfig, UrgentCommand, CriticalAlert, CleaningLevel } from '../types';

interface DashboardState {
  waterQuality: WaterQualityData | null;
  historyData: WaterQualityData[];
  deviceStatus: DeviceStatus;
  thresholds: ThresholdConfig;
  urgentCommand: UrgentCommand | null;
  criticalAlert: CriticalAlert | null;
  isUrgentMode: boolean;
  isCriticalMode: boolean;
  isConnected: boolean;
  isPumpLocked: boolean;
  isHeaterLocked: boolean;
  pendingPumpSpeed: number | null;
  pendingHeaterState: { on: boolean; temp: number } | null;
  currentCleaningLevel: CleaningLevel;
}

interface DashboardActions {
  setWaterQuality: (data: WaterQualityData) => void;
  setHistoryData: (data: WaterQualityData[]) => void;
  addHistoryData: (data: WaterQualityData) => void;
  setDeviceStatus: (status: DeviceStatus) => void;
  setThresholds: (config: ThresholdConfig) => void;
  setUrgentCommand: (command: UrgentCommand | null) => void;
  setCriticalAlert: (alert: CriticalAlert | null) => void;
  setIsUrgentMode: (isUrgent: boolean) => void;
  setIsCriticalMode: (isCritical: boolean) => void;
  setConnected: (connected: boolean) => void;
  dismissUrgent: () => void;
  dismissCritical: () => void;
  setPumpLocked: (locked: boolean) => void;
  setHeaterLocked: (locked: boolean) => void;
  setPendingPumpSpeed: (speed: number | null) => void;
  setPendingHeaterState: (state: { on: boolean; temp: number } | null) => void;
  setCleaningLevel: (level: CleaningLevel) => void;
}

const initialState: DashboardState = {
  waterQuality: null,
  historyData: [],
  deviceStatus: {
    pumpSpeed: 30,
    heaterTemp: 26,
    heaterOn: false,
  },
  thresholds: {
    turbiditySlight: 35,
    turbidityModerate: 45,
    turbidityHeavy: 55,
    turbidityCritical: 70,
    turbidityMax: 80,
    tempMin: 24,
    tempMax: 28,
    phMin: 6.5,
    phMax: 7.5,
  },
  urgentCommand: null,
  criticalAlert: null,
  isUrgentMode: false,
  isCriticalMode: false,
  isConnected: false,
  isPumpLocked: false,
  isHeaterLocked: false,
  pendingPumpSpeed: null,
  pendingHeaterState: null,
  currentCleaningLevel: 'NORMAL',
};

export const useDashboardStore = create<DashboardState & DashboardActions>((set) => ({
  ...initialState,
  setWaterQuality: (data) => set({ waterQuality: data }),
  setHistoryData: (data) => set({ historyData: data }),
  addHistoryData: (data) =>
    set((state) => ({
      historyData: [...state.historyData.slice(-59), data],
    })),
  setDeviceStatus: (status) => set({ deviceStatus: status }),
  setThresholds: (config) => set({ thresholds: config }),
  setUrgentCommand: (command) => set({ urgentCommand: command }),
  setCriticalAlert: (alert) => set({ criticalAlert: alert }),
  setIsUrgentMode: (isUrgent) => set({ isUrgentMode: isUrgent }),
  setIsCriticalMode: (isCritical) => set({ isCriticalMode: isCritical }),
  setConnected: (connected) => set({ isConnected: connected }),
  dismissUrgent: () => set({ urgentCommand: null, isUrgentMode: false }),
  dismissCritical: () => set({ criticalAlert: null, isCriticalMode: false }),
  setPumpLocked: (locked) => set({ isPumpLocked: locked }),
  setHeaterLocked: (locked) => set({ isHeaterLocked: locked }),
  setPendingPumpSpeed: (speed) => set({ pendingPumpSpeed: speed }),
  setPendingHeaterState: (state) => set({ pendingHeaterState: state }),
  setCleaningLevel: (level) => set({ currentCleaningLevel: level }),
}));
