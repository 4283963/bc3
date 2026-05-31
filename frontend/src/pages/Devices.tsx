import { useState } from 'react';
import { motion } from 'framer-motion';
import { Droplets, ThermometerSun, Power, Gauge, Zap, Clock } from 'lucide-react';
import { useDashboardStore } from '../store';

const Devices: React.FC = () => {
  const { deviceStatus, setDeviceStatus } = useDashboardStore();
  const [pumpSpeed, setPumpSpeed] = useState(deviceStatus.pumpSpeed);
  const [heaterTemp, setHeaterTemp] = useState(deviceStatus.heaterTemp);
  const [heaterOn, setHeaterOn] = useState(deviceStatus.heaterOn);

  const handlePumpSave = () => {
    setDeviceStatus({ ...deviceStatus, pumpSpeed });
  };

  const handleHeaterSave = () => {
    setDeviceStatus({ ...deviceStatus, heaterOn, heaterTemp });
  };

  return (
    <div className="min-h-screen p-6">
      <div className="water-bg" />
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-8 mb-6"
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 rounded-xl bg-ocean-500/20">
              <Zap className="w-6 h-6 text-ocean-400" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">设备控制中心</h2>
              <p className="text-white/60 text-sm">手动控制鱼缸硬件设备</p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <Droplets className="w-5 h-5 text-ocean-400" />
                <h3 className="text-lg font-semibold text-white">滤水泵控制</h3>
              </div>
              <div className="bg-white/5 rounded-xl p-6 border border-white/10">
                <div className="text-center mb-6">
                  <motion.div
                    key={pumpSpeed}
                    initial={{ scale: 1.1 }}
                    animate={{ scale: 1 }}
                    className="text-5xl font-bold text-ocean-400 data-value mb-2"
                  >
                    {pumpSpeed}%
                  </motion.div>
                  <p className="text-white/60 text-sm">当前抽水速度</p>
                </div>
                <div className="mb-6">
                  <label className="block text-white/70 text-sm mb-3">
                    调节速度
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={pumpSpeed}
                    onChange={(e) => setPumpSpeed(Number(e.target.value))}
                    className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer slider"
                  />
                  <div className="flex justify-between text-xs text-white/50 mt-2">
                    <span>0%</span>
                    <span>50%</span>
                    <span>100%</span>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2 mb-4">
                  {[30, 60, 100].map((speed) => (
                    <button
                      key={speed}
                      onClick={() => setPumpSpeed(speed)}
                      className={`py-2 px-3 rounded-lg text-sm transition-all ${
                        pumpSpeed === speed
                          ? 'bg-ocean-500 text-white'
                          : 'bg-white/10 text-white/70 hover:bg-white/20'
                      }`}
                    >
                      {speed}%
                    </button>
                  ))}
                </div>
                <button
                  onClick={handlePumpSave}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-ocean-500 to-aqua-500 text-white font-semibold hover:from-ocean-600 hover:to-aqua-600 transition-all"
                >
                  应用设置
                </button>
              </div>
            </div>
            <div>
              <div className="flex items-center gap-3 mb-4">
                <ThermometerSun className="w-5 h-5 text-alert-400" />
                <h3 className="text-lg font-semibold text-white">加温棒控制</h3>
              </div>
              <div className="bg-white/5 rounded-xl p-6 border border-white/10">
                <div className="flex items-center justify-between mb-6">
                  <span className="text-white/70">电源状态</span>
                  <button
                    onClick={() => setHeaterOn(!heaterOn)}
                    className={`relative w-14 h-8 rounded-full transition-all duration-300 ${
                      heaterOn ? 'bg-alert-500' : 'bg-white/20'
                    }`}
                  >
                    <motion.div
                      animate={{ x: heaterOn ? 28 : 4 }}
                      className="absolute top-1 w-6 h-6 bg-white rounded-full shadow-lg"
                    />
                  </button>
                </div>
                <div className={`text-center mb-6 ${heaterOn ? '' : 'opacity-50'}`}>
                  <motion.div
                    key={heaterTemp}
                    initial={{ scale: 1.1 }}
                    animate={{ scale: 1 }}
                    className="text-5xl font-bold text-alert-400 data-value mb-2"
                  >
                    {heaterTemp.toFixed(1)}°C
                  </motion.div>
                  <p className="text-white/60 text-sm">目标水温</p>
                </div>
                <div className={`mb-6 ${heaterOn ? '' : 'opacity-50'}`}>
                  <label className="block text-white/70 text-sm mb-3">
                    调节温度
                  </label>
                  <input
                    type="range"
                    min="20"
                    max="32"
                    step="0.5"
                    value={heaterTemp}
                    onChange={(e) => setHeaterTemp(Number(e.target.value))}
                    disabled={!heaterOn}
                    className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer"
                  />
                  <div className="flex justify-between text-xs text-white/50 mt-2">
                    <span>20°C</span>
                    <span>26°C</span>
                    <span>32°C</span>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2 mb-4">
                  {[24, 26, 28].map((temp) => (
                    <button
                      key={temp}
                      onClick={() => {
                        setHeaterOn(true);
                        setHeaterTemp(temp);
                      }}
                      disabled={!heaterOn}
                      className={`py-2 px-3 rounded-lg text-sm transition-all ${
                        Math.abs(heaterTemp - temp) < 0.1
                          ? 'bg-alert-500 text-white'
                          : 'bg-white/10 text-white/70 hover:bg-white/20'
                      } disabled:cursor-not-allowed`}
                    >
                      {temp}°C
                    </button>
                  ))}
                </div>
                <button
                  onClick={handleHeaterSave}
                  disabled={!heaterOn}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-alert-500 to-alert-600 text-white font-semibold hover:from-alert-600 hover:to-alert-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  应用设置
                </button>
              </div>
            </div>
          </div>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass-card p-6"
        >
          <h3 className="text-lg font-semibold mb-4 text-white flex items-center gap-2">
            <Clock className="w-5 h-5" />
            运行记录
          </h3>
          <div className="space-y-3">
            {[
              { time: '10:30:00', device: '滤水泵', action: '速度调整为 60%', type: 'info' },
              { time: '10:15:00', device: '加温棒', action: '开启，目标温度 26°C', type: 'success' },
              { time: '09:45:00', device: '滤水泵', action: '加急清理模式启动', type: 'warning' },
              { time: '09:00:00', device: '系统', action: '设备自检完成', type: 'success' },
            ].map((log, index) => (
              <div
                key={index}
                className="flex items-center gap-4 p-3 bg-white/5 rounded-lg hover:bg-white/10 transition-colors"
              >
                <span className="text-white/50 text-sm font-mono w-20">
                  {log.time}
                </span>
                <span
                  className={`px-2 py-1 rounded text-xs ${
                    log.type === 'warning'
                      ? 'bg-alert-500/20 text-alert-400'
                      : log.type === 'success'
                      ? 'bg-aqua-500/20 text-aqua-400'
                      : 'bg-ocean-500/20 text-ocean-400'
                  }`}
                >
                  {log.device}
                </span>
                <span className="text-white/70 text-sm">{log.action}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Devices;
