import { useCallback } from 'react';
import { motion } from 'framer-motion';
import { Droplets, ThermometerSun, Power, Gauge, Loader2 } from 'lucide-react';
import { DeviceStatus } from '../types';
import { useLock } from '../hooks/useDebounce';

interface DevicePanelProps {
  status: DeviceStatus;
  isPumpLocked?: boolean;
  isHeaterLocked?: boolean;
  onPumpChange?: (speed: number) => void;
  onHeaterChange?: (on: boolean, temp: number) => void;
}

export const DevicePanel: React.FC<DevicePanelProps> = ({
  status,
  isPumpLocked = false,
  isHeaterLocked = false,
  onPumpChange,
  onHeaterChange,
}) => {
  const pumpLock = useLock(800);
  const heaterLock = useLock(800);

  const handlePumpChange = useCallback(
    (speed: number) => {
      if (pumpLock.isLocked() || isPumpLocked) {
        console.log('水泵操作被锁定，跳过请求');
        return;
      }
      pumpLock.lock();
      onPumpChange?.(speed);
    },
    [onPumpChange, pumpLock, isPumpLocked]
  );

  const handleHeaterChange = useCallback(
    (on: boolean, temp: number) => {
      if (heaterLock.isLocked() || isHeaterLocked) {
        console.log('加温操作被锁定，跳过请求');
        return;
      }
      heaterLock.lock();
      onHeaterChange?.(on, temp);
    },
    [onHeaterChange, heaterLock, isHeaterLocked]
  );

  return (
    <div className="glass-card p-6">
      <h3 className="text-lg font-semibold mb-6 text-white/90">
        <Gauge className="inline-block w-5 h-5 mr-2" />
        设备状态
      </h3>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-white/10">
              <Droplets className="w-6 h-6 text-ocean-400" />
            </div>
            <div>
              <p className="text-white/90 font-medium">滤水泵</p>
              <p className="text-xs text-white/50">抽水速度</p>
            </div>
          </div>
          <div className="text-right flex items-center gap-2">
            {(isPumpLocked || pumpLock.isLocked()) && (
              <Loader2 className="w-4 h-4 text-ocean-400 animate-spin" />
            )}
            <motion.span
              key={status.pumpSpeed}
              initial={{ scale: 1.1 }}
              animate={{ scale: 1 }}
              className="text-2xl font-bold data-value text-ocean-400"
            >
              {status.pumpSpeed}%
            </motion.span>
            {status.pumpSpeed >= 80 && (
              <p className="text-xs text-alert-400">全速运行</p>
            )}
          </div>
        </div>
        <div className="w-full bg-white/10 rounded-full h-2">
          <motion.div
            className="h-2 rounded-full bg-gradient-to-r from-ocean-500 to-aqua-500"
            initial={false}
            animate={{ width: status.pumpSpeed + "%" }}
            transition={{ type: "spring", stiffness: 100 }}
          />
        </div>
        <div className="flex gap-2">
          {[30, 60, 100].map((speed) => (
            <button
              key={speed}
              onClick={() => handlePumpChange(speed)}
              disabled={isPumpLocked || pumpLock.isLocked()}
              className={
                "flex-1 py-2 rounded-lg text-sm transition-all " +
                (status.pumpSpeed === speed
                  ? "bg-ocean-500/30 text-ocean-400 border border-ocean-500/50"
                  : "bg-white/5 text-white/60 hover:bg-white/10") +
                ((isPumpLocked || pumpLock.isLocked()) ? " opacity-50 cursor-not-allowed" : "")
              }
            >
              {speed}%
            </button>
          ))}
        </div>
        <div className="flex items-center justify-between pt-4 border-t border-white/10">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-white/10">
              <ThermometerSun className="w-6 h-6 text-alert-400" />
            </div>
            <div>
              <p className="text-white/90 font-medium">加温棒</p>
              <p className="text-xs text-white/50">
                {status.heaterOn ? "加热中" : "已关闭"}
              </p>
            </div>
          </div>
          <div className="text-right flex items-center gap-2">
            {(isHeaterLocked || heaterLock.isLocked()) && (
              <Loader2 className="w-4 h-4 text-alert-400 animate-spin" />
            )}
            <span className="text-2xl font-bold data-value text-alert-400">
              {status.heaterTemp.toFixed(1)}°C
            </span>
          </div>
        </div>
        <button
          onClick={() => handleHeaterChange(!status.heaterOn, status.heaterTemp)}
          disabled={isHeaterLocked || heaterLock.isLocked()}
          className={
            "flex items-center justify-center gap-2 w-full py-3 rounded-xl transition-all duration-300 border " +
            (status.heaterOn
              ? "bg-alert-500/20 text-alert-400 border-alert-500/30"
              : "bg-white/5 text-white/60 border-white/10 hover:bg-white/10") +
            ((isHeaterLocked || heaterLock.isLocked()) ? " opacity-50 cursor-not-allowed" : "")
          }
        >
          <Power className="w-4 h-4" />
          {status.heaterOn ? "关闭加温" : "开启加温"}
        </button>
        <div className="flex gap-2">
          {[24, 26, 28].map((temp) => (
            <button
              key={temp}
              onClick={() => handleHeaterChange(true, temp)}
              disabled={isHeaterLocked || heaterLock.isLocked()}
              className={
                "flex-1 py-2 rounded-lg text-sm transition-all " +
                (Math.abs(status.heaterTemp - temp) < 0.5
                  ? "bg-alert-500/30 text-alert-400 border border-alert-500/50"
                  : "bg-white/5 text-white/60 hover:bg-white/10") +
                ((isHeaterLocked || heaterLock.isLocked()) ? " opacity-50 cursor-not-allowed" : "")
              }
            >
              {temp}°C
            </button>
          ))}
        </div>
      </div>
      <div className="mt-4 pt-4 border-t border-white/10">
        <div className="flex items-center justify-between text-sm">
          <span className="text-white/50">连接状态</span>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-aqua-500 animate-pulse" />
            <span className="text-aqua-400">在线</span>
          </div>
        </div>
      </div>
    </div>
  );
};
