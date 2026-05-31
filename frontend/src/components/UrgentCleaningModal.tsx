import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, AlertTriangle } from 'lucide-react';

interface Bubble {
  id: number;
  x: number;
  size: number;
  delay: number;
  duration: number;
}

interface UrgentCleaningModalProps {
  isOpen: boolean;
  onClose: () => void;
  message?: string;
}

export const UrgentCleaningModal: React.FC<UrgentCleaningModalProps> = ({
  isOpen,
  onClose,
  message = '浊度超标！正在执行加急清理',
}) => {
  const [bubbles, setBubbles] = useState<Bubble[]>([]);

  useEffect(() => {
    if (isOpen) {
      const newBubbles: Bubble[] = Array.from({ length: 15 }, (_, i) => ({
        id: i,
        x: 10 + Math.random() * 80,
        size: 8 + Math.random() * 20,
        delay: Math.random() * 2,
        duration: 3 + Math.random() * 2,
      }));
      setBubbles(newBubbles);
    } else {
      setBubbles([]);
    }
  }, [isOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center"
        >
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
          <motion.div
            initial={{ scale: 0.8, opacity: 0, y: 50 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.8, opacity: 0, y: 50 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="relative glass-card p-8 max-w-lg w-full mx-4 overflow-hidden border-2 border-alert-500/50 shadow-2xl shadow-alert-500/20"
          >
            <div className="absolute inset-0 bg-gradient-to-b from-alert-500/10 via-transparent to-ocean-500/10" />
            <div className="absolute bottom-0 left-0 right-0 h-32 overflow-hidden pointer-events-none">
              {bubbles.map((bubble) => (
                <motion.div
                  key={bubble.id}
                  className="absolute rounded-full bg-aqua-400/30 border border-aqua-400/50"
                  style={{
                    width: bubble.size,
                    height: bubble.size,
                    left: `${bubble.x}%`,
                    bottom: -bubble.size,
                  }}
                  animate={{
                    y: [-10, -300],
                    opacity: [0.8, 0],
                    scale: [1, 0.5],
                  }}
                  transition={{
                    duration: bubble.duration,
                    delay: bubble.delay,
                    repeat: Infinity,
                    ease: 'easeOut',
                  }}
                />
              ))}
            </div>
            <button
              onClick={onClose}
              className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors z-10"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="relative z-10">
              <div className="flex items-center gap-3 mb-6">
                <motion.div
                  animate={{
                    scale: [1, 1.1, 1],
                    rotate: [0, -5, 5, 0],
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                  className="p-3 rounded-xl bg-alert-500/20"
                >
                  <AlertTriangle className="w-8 h-8 text-alert-400" />
                </motion.div>
                <div>
                  <h2 className="text-2xl font-bold text-alert-400">加急清理中</h2>
                  <p className="text-sm text-white/60">URGENT CLEANING MODE</p>
                </div>
              </div>
              <div className="mb-6">
                <p className="text-white/80 text-lg mb-2">{message}</p>
                <p className="text-white/50 text-sm">
                  滤水泵已启动全速运行，请耐心等待水质恢复正常
                </p>
              </div>
              <div className="relative h-32 mb-6">
                <motion.div
                  animate={{
                    x: [0, 30, 0],
                    rotate: [0, 5, -5, 0],
                  }}
                  transition={{
                    duration: 3,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                  className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
                >
                  <svg width="80" height="60" viewBox="0 0 80 60" className="drop-shadow-lg">
                    <ellipse
                      cx="40"
                      cy="30"
                      rx="25"
                      ry="18"
                      fill="url(#fishGradient)"
                      className="drop-shadow-lg"
                    />
                    <polygon
                      points="15,30 5,18 5,42"
                      fill="#ff9500"
                    />
                    <polygon
                      points="60,25 70,15 75,25 68,32"
                      fill="#ff9500"
                    />
                    <polygon
                      points="60,35 70,45 75,35 68,28"
                      fill="#ff9500"
                    />
                    <circle cx="48" cy="26" r="4" fill="white" />
                    <circle cx="49" cy="26" r="2" fill="#001a26" />
                    <defs>
                      <linearGradient id="fishGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#ffb347" />
                        <stop offset="50%" stopColor="#ff9500" />
                        <stop offset="100%" stopColor="#cc7700" />
                      </linearGradient>
                    </defs>
                  </svg>
                  <motion.div
                    className="absolute -right-2 top-6 w-3 h-3 rounded-full bg-aqua-400/60"
                    animate={{
                      x: [0, 20],
                      y: [0, -15],
                      opacity: [1, 0],
                      scale: [1, 0.3],
                    }}
                    transition={{
                      duration: 1.5,
                      repeat: Infinity,
                      ease: 'easeOut',
                    }}
                  />
                  <motion.div
                    className="absolute -right-6 top-4 w-2 h-2 rounded-full bg-aqua-400/40"
                    animate={{
                      x: [0, 25],
                      y: [0, -20],
                      opacity: [1, 0],
                      scale: [1, 0.2],
                    }}
                    transition={{
                      duration: 1.8,
                      delay: 0.3,
                      repeat: Infinity,
                      ease: 'easeOut',
                    }}
                  />
                </motion.div>
              </div>
              <div className="bg-white/5 rounded-xl p-4 border border-white/10">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-white/60">清理进度</span>
                  <span className="text-aqua-400 font-mono">进行中...</span>
                </div>
                <div className="w-full bg-white/10 rounded-full h-2 overflow-hidden">
                  <motion.div
                    className="h-full rounded-full bg-gradient-to-r from-aqua-500 via-ocean-500 to-aqua-500"
                    initial={{ width: '0%' }}
                    animate={{ width: '100%' }}
                    transition={{
                      duration: 10,
                      repeat: Infinity,
                      ease: 'linear',
                    }}
                  />
                </div>
              </div>
              <button
                onClick={onClose}
                className="w-full mt-6 py-3 px-6 rounded-xl bg-gradient-to-r from-alert-500 to-alert-600 text-white font-semibold hover:from-alert-600 hover:to-alert-700 transition-all duration-300 shadow-lg shadow-alert-500/30"
              >
                我知道了
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
