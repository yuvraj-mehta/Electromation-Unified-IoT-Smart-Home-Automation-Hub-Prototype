import { ChevronRight, Plus, Sofa, ChefHat, Bed, Bath, Monitor } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import PageHeader from '../../components/PageHeader';

export default function RoomManager() {
  const navigate = useNavigate();

  const rooms = [
    { id: 'living',   name: 'Living Room',  count: 4, icon: Sofa,    bg: 'from-amber-50 to-orange-100',   color: 'text-orange-600' },
    { id: 'kitchen',  name: 'Kitchen',       count: 3, icon: ChefHat, bg: 'from-emerald-50 to-green-100',  color: 'text-emerald-600' },
    { id: 'bedroom',  name: 'Bedroom',       count: 2, icon: Bed,     bg: 'from-blue-50 to-indigo-100',    color: 'text-indigo-600' },
    { id: 'bathroom', name: 'Bathroom',      count: 1, icon: Bath,    bg: 'from-cyan-50 to-sky-100',       color: 'text-sky-600' },
    { id: 'office',   name: 'Home Office',   count: 3, icon: Monitor, bg: 'from-purple-50 to-fuchsia-100', color: 'text-purple-600' },
  ];

  return (
    <div className="flex flex-col min-h-screen animate-in fade-in duration-300 bg-[#EEF0F8] pb-32 md:pb-10">
      <PageHeader title="Manage Rooms" onBack={() => navigate(-1)} />

      <div className="px-6 pt-8 grid grid-cols-2 gap-4 max-w-3xl md:mx-auto md:w-full">
        {rooms.map((room, i) => (
          <motion.button
            key={room.id}
            onClick={() => navigate('/', { state: { targetRoom: room.name } })}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05, duration: 0.3 }}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            className="flex flex-col bg-white rounded-3xl overflow-hidden soft-shadow border border-gray-100 text-left outline-none tap-highlight-transparent h-[160px]"
          >
            <div className={`w-full h-[110px] bg-gradient-to-br ${room.bg} p-4 relative overflow-hidden flex flex-col justify-between`}>
              <h3 className="font-semibold text-gray-900 z-10" style={{ fontSize: 'var(--fs-item-title)' }}>{room.name}</h3>
              <room.icon size={48} strokeWidth={1.5} className={`absolute -bottom-2 -right-2 opacity-30 ${room.color}`} />
              <div className="w-8 h-8 rounded-full bg-white/40 backdrop-blur-sm self-end flex items-center justify-center z-10 shadow-sm border border-white/50">
                <room.icon size={16} className={room.color} />
              </div>
            </div>
            <div className="bg-white flex-1 w-full px-4 py-3 border-t border-gray-100 flex items-center justify-between">
              <span className="font-medium text-gray-600" style={{ fontSize: 'var(--fs-badge)' }}>{room.count} Devices On</span>
              <ChevronRight size={14} className="text-gray-400" />
            </div>
          </motion.button>
        ))}

        <motion.button
          onClick={() => navigate('/add/room-new')}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: rooms.length * 0.05, duration: 0.3 }}
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          className="flex flex-col rounded-3xl overflow-hidden soft-shadow bg-[#eaedf5] text-left outline-none tap-highlight-transparent h-[160px] border border-blue-200"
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
