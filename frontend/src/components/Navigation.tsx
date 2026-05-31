import { NavLink } from 'react-router-dom';
import { Gauge, Settings, Cpu, Fish } from 'lucide-react';

export const Navigation: React.FC = () => {
  const links = [
    { to: '/', label: '仪表盘', icon: Gauge },
    { to: '/devices', label: '设备控制', icon: Cpu },
    { to: '/settings', label: '阈值设置', icon: Settings },
  ];

  return (
    <nav className="glass-card mb-8">
      <div className="flex items-center justify-between px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-gradient-to-br from-ocean-500 to-aqua-500">
            <Fish className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold glow-text text-aqua-400">孔雀鱼智能生态缸</h1>
            <p className="text-xs text-white/50">Smart Aquarium System</p>
          </div>
        </div>
        <div className="flex gap-2">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `flex items-center gap-2 px-4 py-2 rounded-xl transition-all duration-300
                ${isActive
                  ? 'bg-gradient-to-r from-ocean-500/30 to-aqua-500/30 text-aqua-400 border border-aqua-500/30'
                  : 'text-white/60 hover:text-white hover:bg-white/10'
                }`
              }
            >
              <link.icon className="w-4 h-4" />
              <span className="text-sm font-medium">{link.label}</span>
            </NavLink>
          ))}
        </div>
      </div>
    </nav>
  );
};
