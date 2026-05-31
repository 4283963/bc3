import { useEffect, useCallback, useMemo } from 'react';
import { Droplets, Thermometer, Activity, Fish, AlertTriangle } from 'lucide-react';
import { DataCard } from '../components/DataCard';
import { QualityChart } from '../components/QualityChart';
import { DevicePanel } from '../components/DevicePanel';
import { UrgentCleaningModal } from '../components/UrgentCleaningModal';
import { useDashboardStore } from '../store';
import { generateMockData, generateHistoryData, getStatusLevel, getTurbidityStatus, getPumpSpeedForLevel } from '../utils/mockData';

const Home: React.FC = () => {
  const {
    waterQuality,
    historyData,
    deviceStatus,
    thresholds,
    isUrgentMode,
    isCriticalMode,
    criticalAlert,
    setWaterQuality,
    setHistoryData,
    addHistoryData,
    setDeviceStatus,
    setIsUrgentMode,
    setIsCriticalMode,
    setCriticalAlert,
    setCleaningLevel,
    dismissUrgent,
    dismissCritical,
  } = useDashboardStore();

  useEffect(() => {
    const initialData = generateHistoryData(30);
    setHistoryData(initialData);
    setWaterQuality(initialData[initialData.length - 1]);
  }, [setHistoryData, setWaterQuality]);

  const turbidityInfo = useMemo(() => {
    if (!waterQuality) {
      return { level: 'normal' as const, cleaningLevel: 'NORMAL' as const, description: '正常运行' };
    }
    return getTurbidityStatus(waterQuality.turbidity, thresholds);
  }, [waterQuality, thresholds]);

  useEffect(() => {
    const interval = setInterval(() => {
      const newData = generateMockData();
      setWaterQuality(newData);
      addHistoryData(newData);

      const status = getTurbidityStatus(newData.turbidity, thresholds);
      setCleaningLevel(status.cleaningLevel);

      const targetPumpSpeed = getPumpSpeedForLevel(status.cleaningLevel);
      if (deviceStatus.pumpSpeed !== targetPumpSpeed) {
        setDeviceStatus({
          ...deviceStatus,
          pumpSpeed: targetPumpSpeed,
        });
      }

      if (status.level === 'critical' && !isCriticalMode) {
        setIsCriticalMode(true);
        setCriticalAlert({
          message: '⚠️ 浊度爆表！鱼苗有被吸走危险，请立即手动换水！',
          turbidity: newData.turbidity,
          level: 'CRITICAL',
          timestamp: new Date().toISOString(),
        });
        setIsUrgentMode(true);
      } else if (status.level !== 'critical' && isCriticalMode) {
        setIsCriticalMode(false);
        setCriticalAlert(null);
        setIsUrgentMode(false);
      }
    }, 2000);

    return () => clearInterval(interval);
  }, [
    setWaterQuality,
    addHistoryData,
    setIsUrgentMode,
    setIsCriticalMode,
    setCriticalAlert,
    setDeviceStatus,
    setCleaningLevel,
    deviceStatus,
    thresholds,
    isCriticalMode,
  ]);

  const handlePumpChange = useCallback((speed: number) => {
    setDeviceStatus({ ...deviceStatus, pumpSpeed: speed });
  }, [deviceStatus, setDeviceStatus]);

  const handleHeaterChange = useCallback((on: boolean, temp: number) => {
    setDeviceStatus({ ...deviceStatus, heaterOn: on, heaterTemp: temp });
  }, [deviceStatus, setDeviceStatus]);

  const phStatus = waterQuality
    ? getStatusLevel(waterQuality.ph, thresholds.phMin, thresholds.phMax)
    : 'normal';

  const tempStatus = waterQuality
    ? getStatusLevel(
        waterQuality.temperature,
        thresholds.tempMin,
        thresholds.tempMax
      )
    : 'normal';

  return (
    <div className={`min-h-screen p-6 transition-all duration-500 ${
      isCriticalMode ? 'bg-gradient-to-b from-red-950/50 via-ocean-900 to-ocean-950' : ''
    }`}>
      <div className="water-bg" />
      
      {isCriticalMode && (
        <div className="fixed inset-0 pointer-events-none z-0">
          <div className="absolute inset-0 bg-red-900/10 animate-pulse" />
        </div>
      )}

      <div className="max-w-7xl mx-auto relative z-10">
        {isCriticalMode && (
          <div className="mb-6 p-4 bg-red-900/80 border-2 border-red-500 rounded-xl animate-pulse">
            <div className="flex items-center gap-3">
              <AlertTriangle className="w-8 h-8 text-red-400 flex-shrink-0" />
              <div>
                <p className="text-red-200 font-bold text-lg">
                  ⚠️ 紧急警告：水质严重超标！
                </p>
                <p className="text-red-300 text-sm">
                  当前浊度 {waterQuality?.turbidity.toFixed(1)} NTU - 刚出生的小鱼苗有被水泵吸走的危险，请立即手动换水！
                </p>
              </div>
              <Fish className="w-8 h-8 text-red-400 ml-auto animate-bounce" />
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <DataCard
            title="酸碱度 (pH)"
            value={waterQuality?.ph || 7.0}
            unit="pH"
            icon={<Activity className="w-6 h-6" />}
            status={phStatus}
            min={thresholds.phMin}
            max={thresholds.phMax}
          />
          <DataCard
            title="水温"
            value={waterQuality?.temperature || 25}
            unit="°C"
            icon={<Thermometer className="w-6 h-6" />}
            status={tempStatus}
            min={thresholds.tempMin}
            max={thresholds.tempMax}
          />
          <DataCard
            title="浊度"
            value={waterQuality?.turbidity || 0}
            unit="NTU"
            icon={<Droplets className="w-6 h-6" />}
            status={turbidityInfo.level}
            max={thresholds.turbidityMax}
            cleaningMode={turbidityInfo.description}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <QualityChart data={historyData} />
          </div>
          <div>
            <DevicePanel
              status={deviceStatus}
              onPumpChange={handlePumpChange}
              onHeaterChange={handleHeaterChange}
            />
          </div>
        </div>

        <div className="mt-6 glass-card p-6">
          <h3 className="text-lg font-semibold mb-4 text-white/90">
            🐠 智能水质调理系统 - 五档温和模式
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            {[
              { level: 'NORMAL', speed: 30, desc: '正常过滤', color: 'aqua' },
              { level: 'BREEZE', speed: 40, desc: '微风模式', color: 'ocean' },
              { level: 'MODERATE', speed: 55, desc: '标准模式', color: 'ocean' },
              { level: 'STRONG', speed: 70, desc: '强力模式', color: 'alert' },
              { level: 'MAXIMUM', speed: 100, desc: '全速抽水', color: 'red' },
            ].map((mode) => (
              <div
                key={mode.level}
                className={`p-3 rounded-lg text-center transition-all ${
                  turbidityInfo.cleaningLevel === mode.level
                    ? `bg-${mode.color}-500/30 border border-${mode.color}-500/50`
                    : 'bg-white/5'
                }`}
              >
                <p className={`font-bold ${
                  turbidityInfo.cleaningLevel === mode.level
                    ? `text-${mode.color}-400`
                    : 'text-white/60'
                }`}>
                  {mode.speed}%
                </p>
                <p className="text-xs text-white/50 mt-1">{mode.desc}</p>
              </div>
            ))}
          </div>
          <p className="text-sm text-white/50 mt-4">
            💡 提示：系统会根据浊度自动调节水泵速度，保护小鱼苗不被吸走。只有当浊度超过 {thresholds.turbidityMax} NTU 时才会全速抽水（危险状态）。
          </p>
        </div>
      </div>

      <UrgentCleaningModal
        isOpen={isUrgentMode}
        onClose={() => {
          dismissUrgent();
          dismissCritical();
        }}
        message={isCriticalMode 
          ? "水质严重超标！滤水泵已启动全速运行。为保护鱼苗安全，请立即进行手动换水！"
          : "检测到水质浊度超标，正在执行智能清理。"
        }
      />
    </div>
  );
};

export default Home;
