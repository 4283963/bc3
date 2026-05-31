import { useState } from 'react';
import { motion } from 'framer-motion';
import { Settings, AlertTriangle, Droplets, Thermometer, Activity, Save } from 'lucide-react';
import { useDashboardStore } from '../store';
import { ThresholdConfig } from '../types';

const SettingsPage: React.FC = () => {
  const { thresholds, setThresholds } = useDashboardStore();
  const [localThresholds, setLocalThresholds] = useState<ThresholdConfig>(thresholds);
  const [saved, setSaved] = useState(false);

  const handleChange = (key: keyof ThresholdConfig, value: number) => {
    setLocalThresholds((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = () => {
    setThresholds(localThresholds);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const thresholdItems = [
    {
      key: 'turbidityMax' as const,
      label: '浊度上限',
      unit: 'NTU',
      icon: Droplets,
      color: 'alert',
      min: 30,
      max: 100,
      step: 5,
      description: '超过此值将触发加急清理',
    },
    {
      key: 'tempMin' as const,
      label: '温度下限',
      unit: '°C',
      icon: Thermometer,
      color: 'ocean',
      min: 20,
      max: 26,
      step: 0.5,
      description: '低于此值将启动加温',
    },
    {
      key: 'tempMax' as const,
      label: '温度上限',
      unit: '°C',
      icon: Thermometer,
      color: 'alert',
      min: 26,
      max: 32,
      step: 0.5,
      description: '高于此值将停止加温',
    },
    {
      key: 'phMin' as const,
      label: 'pH 下限',
      unit: 'pH',
      icon: Activity,
      color: 'ocean',
      min: 6.0,
      max: 7.0,
      step: 0.1,
      description: '水质过酸警告',
    },
    {
      key: 'phMax' as const,
      label: 'pH 上限',
      unit: 'pH',
      icon: Activity,
      color: 'alert',
      min: 7.0,
      max: 8.5,
      step: 0.1,
      description: '水质过碱警告',
    },
  ];

  return (
    <div className="min-h-screen p-6">
      <div className="water-bg" />
      <div className="max-w-3xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-8 mb-6"
        >
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-aqua-500/20">
                <Settings className="w-6 h-6 text-aqua-400" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-white">阈值设置</h2>
                <p className="text-white/60 text-sm">配置水质参数告警阈值</p>
              </div>
            </div>
            <motion.button
              onClick={handleSave}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all ${
                saved
                  ? 'bg-aqua-500 text-white'
                  : 'bg-gradient-to-r from-ocean-500 to-aqua-500 text-white hover:from-ocean-600 hover:to-aqua-600'
              }`}
            >
              <Save className="w-4 h-4" />
              {saved ? '已保存' : '保存设置'}
            </motion.button>
          </div>
          <div className="flex items-start gap-3 p-4 bg-alert-500/10 rounded-xl border border-alert-500/20 mb-6">
            <AlertTriangle className="w-5 h-5 text-alert-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-alert-400 font-medium">温馨提示</p>
              <p className="text-white/60 text-sm mt-1">
                孔雀鱼最适宜的水质条件：温度 24-28°C，pH 值 6.5-7.5，浊度低于 50 NTU
              </p>
            </div>
          </div>
          <div className="space-y-6">
            {thresholdItems.map((item, index) => {
              const Icon = item.icon;
              const colorClass = item.color === 'alert' ? 'alert' : 'ocean';
              return (
                <motion.div
                  key={item.key}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-white/5 rounded-xl p-6 border border-white/10"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg bg-${colorClass}-500/20`}>
                        <Icon className={`w-5 h-5 text-${colorClass}-400`} />
                      </div>
                      <div>
                        <p className="text-white font-medium">{item.label}</p>
                        <p className="text-white/50 text-sm">{item.description}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className={`text-2xl font-bold text-${colorClass}-400 data-value`}>
                        {localThresholds[item.key].toFixed(
                          item.step < 1 ? 1 : 0
                        )}
                      </span>
                      <span className="text-white/60 ml-1">{item.unit}</span>
                    </div>
                  </div>
                  <input
                    type="range"
                    min={item.min}
                    max={item.max}
                    step={item.step}
                    value={localThresholds[item.key]}
                    onChange={(e) => handleChange(item.key, Number(e.target.value))}
                    className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer"
                  />
                  <div className="flex justify-between text-xs text-white/50 mt-2">
                    <span>
                      {item.min} {item.unit}
                    </span>
                    <span>
                      {item.max} {item.unit}
                    </span>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="glass-card p-6"
        >
          <h3 className="text-lg font-semibold mb-4 text-white">当前配置概览</h3>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div className="text-center p-4 bg-white/5 rounded-xl">
              <p className="text-2xl font-bold text-alert-400 data-value">
                {localThresholds.turbidityMax}
              </p>
              <p className="text-xs text-white/50 mt-1">浊度上限 (NTU)</p>
            </div>
            <div className="text-center p-4 bg-white/5 rounded-xl">
              <p className="text-2xl font-bold text-ocean-400 data-value">
                {localThresholds.tempMin}°C
              </p>
              <p className="text-xs text-white/50 mt-1">温度下限</p>
            </div>
            <div className="text-center p-4 bg-white/5 rounded-xl">
              <p className="text-2xl font-bold text-alert-400 data-value">
                {localThresholds.tempMax}°C
              </p>
              <p className="text-xs text-white/50 mt-1">温度上限</p>
            </div>
            <div className="text-center p-4 bg-white/5 rounded-xl">
              <p className="text-2xl font-bold text-ocean-400 data-value">
                {localThresholds.phMin}
              </p>
              <p className="text-xs text-white/50 mt-1">pH 下限</p>
            </div>
            <div className="text-center p-4 bg-white/5 rounded-xl">
              <p className="text-2xl font-bold text-alert-400 data-value">
                {localThresholds.phMax}
              </p>
              <p className="text-xs text-white/50 mt-1">pH 上限</p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default SettingsPage;
