import { motion } from 'framer-motion';
import { AlertTriangle } from 'lucide-react';
import { AlertLevel } from '../types';

interface DataCardProps {
  title: string;
  value: number;
  unit: string;
  icon: React.ReactNode;
  status: AlertLevel;
  min?: number;
  max?: number;
  cleaningMode?: string;
}

const statusColors = {
  normal: 'border-aqua-500 shadow-aqua-500/20',
  warning: 'border-alert-500 shadow-alert-500/20',
  danger: 'border-red-500 shadow-red-500/20',
  critical: 'border-red-600 shadow-red-600/40',
};

const statusTextColors = {
  normal: 'text-aqua-400',
  warning: 'text-alert-400',
  danger: 'text-red-400',
  critical: 'text-red-500',
};

const statusDotColors = {
  normal: 'bg-aqua-500',
  warning: 'bg-alert-500',
  danger: 'bg-red-500',
  critical: 'bg-red-600',
};

const statusBgColors = {
  normal: '',
  warning: '',
  danger: '',
  critical: 'bg-red-900/30',
};

export const DataCard: React.FC<DataCardProps> = ({
  title,
  value,
  unit,
  icon,
  status,
  min,
  max,
  cleaningMode,
}) => {
  const isCritical = status === 'critical';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className={`
        glass-card p-6 border-l-4 ${statusColors[status]} shadow-lg
        ${statusBgColors[status]}
        ${isCritical ? 'relative overflow-hidden' : ''}
      `}
    >
      {isCritical && (
        <>
          <motion.div
            className="absolute inset-0 bg-red-600/20"
            animate={{
              opacity: [0, 0.4, 0],
            }}
            transition={{
              duration: 1,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-red-500 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-red-500 to-transparent" />
        </>
      )}

      <div className="relative z-10">
        <div className="flex items-center justify-between mb-4">
          <div className={`p-3 rounded-xl bg-white/10 ${statusTextColors[status]}`}>
            {isCritical ? (
              <motion.div
                animate={{
                  scale: [1, 1.1, 1],
                  rotate: [0, -5, 5, 0],
                }}
                transition={{
                  duration: 0.5,
                  repeat: Infinity,
                  repeatType: 'reverse',
                }}
              >
                <AlertTriangle className="w-6 h-6" />
              </motion.div>
            ) : (
              icon
            )}
          </div>
          <div className="flex items-center gap-2">
            <span
              className={`w-2 h-2 rounded-full ${statusDotColors[status]} ${
                status !== 'normal' ? 'animate-pulse' : ''
              }`}
            />
            <span className="text-xs text-white/60 capitalize">
              {isCritical ? '危险' : status}
            </span>
          </div>
        </div>

        <h3 className="text-sm text-white/60 mb-2">{title}</h3>
        
        <div className="flex items-baseline gap-2">
          <motion.span
            key={value}
            initial={{ scale: 1.1, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className={`text-4xl font-bold data-value ${statusTextColors[status]} ${
              isCritical ? 'animate-pulse' : 'glow-text'
            }`}
          >
            {value.toFixed(2)}
          </motion.span>
          <span className="text-lg text-white/60">{unit}</span>
        </div>

        {cleaningMode && (
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            className={`mt-2 text-sm ${
              isCritical ? 'text-red-400 font-bold' : 'text-alert-400'
            }`}
          >
            {isCritical && '⚠️ '}
            {cleaningMode}
          </motion.div>
        )}

        {(min !== undefined || max !== undefined) && (
          <div className={`mt-4 text-xs ${isCritical ? 'text-red-400/70' : 'text-white/50'}`}>
            正常范围: {min?.toFixed(1)} - {max?.toFixed(1)} {unit}
          </div>
        )}

        {isCritical && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 p-3 bg-red-900/50 rounded-lg border border-red-500/50"
          >
            <p className="text-red-300 text-sm font-medium flex items-center gap-2">
              <AlertTriangle className="w-4 h-4" />
              鱼苗危险！请立即手动换水
            </p>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
};
