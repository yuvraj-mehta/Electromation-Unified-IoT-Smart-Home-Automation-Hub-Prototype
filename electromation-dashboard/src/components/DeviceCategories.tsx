import { Lightbulb, Fan, Settings2, Lock, Navigation2, Camera, PowerSquare, BarChart2 } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';

export default function DeviceCategories() {
  const location = useLocation();
  const currentPath = location.pathname;

  const categories = [
    { id: 'light', name: 'Light', icon: Lightbulb, path: '/device/light' },
    { id: 'fan', name: 'Fan', icon: Fan, path: '/device/fan' },
    { id: 'curtains', name: 'Curtains', icon: Settings2, path: '/device/curtains' },
    { id: 'lock', name: 'Lock', icon: Lock, path: '/device/lock' },
    { id: 'sprinkler', name: 'Sprinkler', icon: Navigation2, path: '/device/sprinkler' },
    { id: 'cctv', name: 'CCTV', icon: Camera, path: '/device/cctv' },
    { id: 'switches', name: 'Switches', icon: PowerSquare, path: '/device/switches' },
    { id: 'statistics', name: 'Stats', icon: BarChart2, path: '/device/statistics' },
  ];

  return (
    <div className="flex px-6 overflow-x-auto gap-4 hide-scrollbar pb-6 pt-6">
      {categories.map((cat) => {
        const isActive = currentPath.startsWith(cat.path);
        
        return (
          <Link key={cat.id} to={cat.path} className="flex flex-col items-center gap-3 tap-highlight-transparent outline-none">
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className={`w-[72px] h-[72px] rounded-3xl flex items-center justify-center transition-colors duration-300 ${
                isActive
                  ? 'bg-blue-600 shadow-[0_8px_24px_rgba(37,99,235,0.4)] text-white'
                  : 'bg-white soft-shadow text-gray-900 border border-gray-100'
              }`}
            >
              <cat.icon size={28} strokeWidth={isActive ? 2.5 : 2} />
            </motion.div>
            <span
              className={`text-[0.8125rem] font-medium transition-colors ${
                isActive ? 'text-blue-600' : 'text-gray-500'
              }`}
            >
              {cat.name}
            </span>
          </Link>
        );
      })}
    </div>
  );
}
