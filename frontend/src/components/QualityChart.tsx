import { useMemo } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts';
import { WaterQualityData } from '../types';
import { formatTime } from '../utils/mockData';
interface QualityChartProps {
  data: WaterQualityData[];
}
export const QualityChart: React.FC<QualityChartProps> = ({ data }) => {
  const chartData = useMemo(() => {
    return data.map((item) => ({
      ...item,
      time: formatTime(item.timestamp),
    }));
  }, [data]);
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-ocean-800/90 backdrop-blur-sm border border-white/10 rounded-lg p-3 text-sm">
          <p className="text-white/80 mb-2">{label}</p>
          {payload.map((entry: any, index: number) => (
            <div key={index} className="flex items-center gap-2">
              <span
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: entry.color }}
              />
              <span className="text-white/60">{entry.name}:</span>
              <span className="text-white font-mono">{entry.value.toFixed(2)}</span>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };
  return (
    <div className="glass-card p-6">
      <h3 className="text-lg font-semibold mb-4 text-white/90">水质趋势</h3>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="tempGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#00ccaa" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#00ccaa" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="phGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#0099e6" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#0099e6" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="turbGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#ff9500" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#ff9500" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
            <XAxis
              dataKey="time"
              stroke="rgba(255,255,255,0.5)"
              tick={{ fill: 'rgba(255,255,255,0.6)', fontSize: 12 }}
              axisLine={{ stroke: 'rgba(255,255,255,0.2)' }}
            />
            <YAxis
              stroke="rgba(255,255,255,0.5)"
              tick={{ fill: 'rgba(255,255,255,0.6)', fontSize: 12 }}
              axisLine={{ stroke: 'rgba(255,255,255,0.2)' }}
            />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="temperature"
              name="温度"
              stroke="#00ccaa"
              fill="url(#tempGradient)"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 6, fill: '#00ccaa' }}
            />
            <Line
              type="monotone"
              dataKey="ph"
              name="pH值"
              stroke="#0099e6"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 6, fill: '#0099e6' }}
            />
            <Line
              type="monotone"
              dataKey="turbidity"
              name="浊度"
              stroke="#ff9500"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 6, fill: '#ff9500' }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <div className="flex justify-center gap-6 mt-4">
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-aqua-500" />
          <span className="text-sm text-white/70">温度 (°C)</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-0.5 bg-ocean-500" />
          <span className="text-sm text-white/70">pH值</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-0.5 bg-alert-500" />
          <span className="text-sm text-white/70">浊度 (NTU)</span>
        </div>
      </div>
    </div>
  );
};
