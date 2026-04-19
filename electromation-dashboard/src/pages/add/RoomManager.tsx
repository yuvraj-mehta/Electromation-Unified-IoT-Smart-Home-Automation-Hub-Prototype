import { ChevronRight, Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store/store';
import PageHeader from '../../components/PageHeader';

// Icon map for common room types
const roomIconMap: Record<string, string> = {
  'Living Room': '🛋️', 'Kitchen': '🍳', 'Bedroom': '🛏️', 'Bathroom': '🚿',
  'Home Office': '💻', 'Dining Room': '🍽️', 'Drawing Room': '🖼️',
  "Children's Room": '🧸', 'Study Room': '📚', 'Other': '🏠',
};

// BG gradient map
const bgMap = [
  'from-amber-50 to-orange-100',
  'from-emerald-50 to-green-100',
  'from-blue-50 to-indigo-100',
  'from-cyan-50 to-sky-100',
  'from-purple-50 to-fuchsia-100',
  'from-rose-50 to-pink-100',
];

export default function RoomManager() {
  const navigate   = useNavigate();
  const rooms      = useSelector((s: RootState) => s.rooms.rooms);
  const devices    = useSelector((s: RootState) => Object.values(s.deviceApi.devices));

  // Count devices per room
  const countFor = (roomId: string) => devices.filter(d => d.room_id === roomId).length;

  return (
    <div className="flex flex-col min-h-screen animate-in fade-in duration-300 bg-[#EEF0F8] pb-32 md:pb-10">
      <PageHeader title="Manage Rooms" onBack={() => navigate(-1)} />

      <div className="px-6 pt-8 grid grid-cols-2 gap-4 max-w-3xl md:mx-auto md:w-full">
        {rooms.map((room, i) => {
          const emoji = roomIconMap[room.name] ?? '🏠';
          const bg    = bgMap[i % bgMap.length];
          const count = countFor(room.id);

          return (
            <motion.button
              key={room.id}
              onClick={() => navigate('/', { state: { targetRoom: room.name } })}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05, duration: 0.3 }}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className="flex flex-col bg-white rounded-[24px] overflow-hidden shadow-[0_4px_20px_rgba(0,0,0,0.04)] border border-gray-100 text-left outline-none tap-highlight-transparent h-[160px]"
            >
              <div className={`w-full h-[110px] bg-gradient-to-br ${bg} p-4 relative overflow-hidden flex flex-col justify-between`}>
                <h3 className="font-semibold text-gray-900 z-10 leading-tight" style={{ fontSize: 'var(--fs-item-title)' }}>
                  {room.name}
                </h3>
                <span className="text-3xl opacity-25 absolute -bottom-1 -right-1 select-none">{emoji}</span>
                <div className="w-8 h-8 rounded-full bg-white/40 backdrop-blur-sm self-end flex items-center justify-center z-10 shadow-sm border border-white/50">
                  <span className="text-base leading-none">{emoji}</span>
                </div>
              </div>
              <div className="bg-white flex-1 w-full px-4 py-3 border-t border-gray-100 flex items-center justify-between">
                <span className="font-medium text-gray-600" style={{ fontSize: 'var(--fs-badge)' }}>
                  {count} device{count !== 1 ? 's' : ''}
                </span>
                <ChevronRight size={14} className="text-gray-400" />
              </div>
            </motion.button>
          );
        })}

        {/* Add New Room */}
        <motion.button
          onClick={() => navigate('/add/room-new')}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: rooms.length * 0.05, duration: 0.3 }}
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          className="flex flex-col rounded-[24px] overflow-hidden shadow-[0_4px_20px_rgba(0,0,0,0.04)] bg-[#eaedf5] text-left outline-none tap-highlight-transparent h-[160px] border border-blue-200"
        >
          <div className="w-full h-[110px] p-4 flex flex-col items-center justify-center gap-2 relative">
            <h3 className="font-semibold tracking-tight text-gray-900 absolute top-4 left-4" style={{ fontSize: 'var(--fs-item-title)' }}>New Room</h3>
            <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm text-gray-600 border border-gray-100 mt-4">
              <Plus size={24} strokeWidth={2.5} />
            </div>
          </div>
          <div className="bg-white flex-1 w-full px-4 py-3 border-t border-gray-100 flex items-center justify-start">
            <span className="font-semibold text-gray-900" style={{ fontSize: 'var(--fs-item-sub)' }}>Add Room</span>
          </div>
        </motion.button>
      </div>
    </div>
  );
}
