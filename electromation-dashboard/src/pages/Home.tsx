import { Search, Lightbulb, Tv, Settings2, Lock, Navigation2, Camera, PowerSquare, Fan as FanIcon, Wifi, X } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useSelector, useDispatch } from 'react-redux';
import { togglePower } from '../store/deviceSlice';
import type { RootState } from '../store/store';
import type { DeviceData } from '../store/deviceSlice';
import { useState } from 'react';

const typeIconMap: Record<DeviceData['type'], React.ElementType> = {
  light: Lightbulb, fan: FanIcon, tv: Tv, router: Wifi,
  curtains: Settings2, lock: Lock, sprinkler: Navigation2,
  cctv: Camera, switches: PowerSquare,
};

const ROOMS = ['Living Room', 'Kitchen', 'Drawing Room', 'Dining Room'];

export default function Home() {
  const dispatch  = useDispatch();
  const location  = useLocation();
  const storeDevices = useSelector((state: RootState) => state.app.devices);
  const targetRoom   = location.state?.targetRoom as string | undefined;

  const [activeTab,    setActiveTab]    = useState(targetRoom || 'Living Room');
  const [searchQuery,  setSearchQuery]  = useState('');

  const allDevices   = Object.values(storeDevices);
  const runningCount = allDevices.filter(d => d.isOn).length;

  const q = searchQuery.trim().toLowerCase();

  // When searching: match across ALL rooms on name, brand, type, or room
  // When idle:      show active tab's devices only
  const displayedDevices = q
    ? allDevices.filter(d =>
        d.name.toLowerCase().includes(q)  ||
        d.brand.toLowerCase().includes(q) ||
        d.type.toLowerCase().includes(q)  ||
        d.room.toLowerCase().includes(q)
      )
    : allDevices.filter(d => d.room === activeTab);

  const isSearching = q.length > 0;

  return (
    <div className="flex flex-col min-h-screen animate-in fade-in duration-300 pb-32 md:pb-8">

      {/* ── Header ─────────────────────────────────────────────────────── */}
      <div className="bg-[#2e5bf0] pt-14 md:pt-8 rounded-b-[32px] px-6 md:px-10 pb-8 text-white relative shadow-md z-10">
        <div className="flex justify-between items-start mb-6 max-w-4xl md:mx-auto">
          <div>
            <p className="text-blue-100 text-[0.8125rem] font-medium mb-1">
              {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
            </p>
            <h1 className="text-[1.75rem] md:text-[2rem] font-bold tracking-tight leading-tight">Hi, David 👋</h1>
            <div className="flex items-center gap-2 mt-1">
              <div className="w-2 h-2 bg-green-400 rounded-full" />
              <span className="text-blue-50 text-[0.8125rem] font-medium">{runningCount} devices running</span>
            </div>
          </div>
          <Link to="/profile">
            <motion.div
              whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
              className="w-12 h-12 bg-white rounded-full overflow-hidden border-2 border-white/20 relative cursor-pointer tap-highlight-transparent"
            >
              <div className="w-full h-full bg-[#93c5fd] flex items-center justify-center text-blue-800 font-bold">D</div>
              <div className="absolute top-0 right-0 w-3.5 h-3.5 bg-green-400 border-2 border-[#2e5bf0] rounded-full" />
            </motion.div>
          </Link>
        </div>

        {/* Search bar */}
        <div className="bg-white rounded-xl px-4 py-3 flex items-center gap-3 shadow-[0_4px_16px_rgba(0,0,0,0.1)] max-w-4xl md:mx-auto">
          <Search size={20} className="text-gray-400 stroke-2 flex-shrink-0" />
          <input
            id="home-search"
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search device, room, type..."
            className="flex-1 bg-transparent border-none focus:outline-none text-gray-900 placeholder-gray-400 text-[0.9375rem] font-medium"
          />
          <AnimatePresence>
            {isSearching && (
              <motion.button
                initial={{ opacity: 0, scale: 0.7 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.7 }}
                onClick={() => setSearchQuery('')}
                className="p-1 rounded-full bg-gray-100 hover:bg-gray-200 transition-colors flex-shrink-0"
              >
                <X size={14} className="text-gray-500" />
              </motion.button>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* ── Room Tabs — hidden while searching ──────────────────────────── */}
      <AnimatePresence>
        {!isSearching && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="flex overflow-x-auto hide-scrollbar px-6 md:px-10 pt-6 pb-2 gap-6 items-center border-b border-gray-200 max-w-4xl md:mx-auto md:w-full">
              {ROOMS.map(tab => (
                <button
                  key={tab} onClick={() => setActiveTab(tab)}
                  className={`whitespace-nowrap pb-3 text-[0.9375rem] font-semibold tracking-wide relative transition-colors tap-highlight-transparent ${
                    tab === activeTab ? 'text-blue-600' : 'text-gray-500 hover:text-gray-800'
                  }`}
                >
                  {tab}
                  {tab === activeTab && (
                    <motion.div layoutId="tab-indicator" className="absolute bottom-0 left-0 w-full h-[3px] bg-blue-600 rounded-t-lg" />
                  )}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Search context label ─────────────────────────────────────────── */}
      {isSearching && (
        <div className="px-6 md:px-10 pt-5 pb-1 max-w-4xl md:mx-auto md:w-full">
          <p className="text-[0.8125rem] font-medium text-gray-500">
            {displayedDevices.length === 0
              ? 'No results'
              : `${displayedDevices.length} result${displayedDevices.length !== 1 ? 's' : ''}`}{' '}
            for <span className="text-[#2e5bf0] font-semibold">"{searchQuery}"</span>
          </p>
        </div>
      )}

      {/* ── Device Grid ──────────────────────────────────────────────────── */}
      <div className="px-6 md:px-10 pt-4 flex-1 max-w-4xl md:mx-auto md:w-full">
        {displayedDevices.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-gray-400">
            <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-4">
              <Search size={24} className="text-gray-300" />
            </div>
            <p className="text-[0.9375rem] font-semibold text-gray-500">
              {isSearching ? `No devices match "${searchQuery}"` : 'No devices in this room'}
            </p>
            <p className="text-[0.8125rem] mt-1 text-gray-400">
              {isSearching ? 'Try searching by name, brand, or type' : 'Add a device to get started'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            <AnimatePresence mode="popLayout">
              {displayedDevices.map((dev, i) => {
                const Icon = typeIconMap[dev.type] ?? Lightbulb;
                return (
                  <motion.div
                    key={dev.id}
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ delay: isSearching ? 0 : i * 0.05, duration: 0.25 }}
                  >
                    <Link to={`/device/${dev.id}`} className="block tap-highlight-transparent outline-none">
                      <motion.div
                        whileHover={{ scale: 1.04, boxShadow: dev.isOn ? '0 12px 28px rgba(46,91,240,0.35)' : '0 8px 24px rgba(0,0,0,0.06)' }}
                        whileTap={{ scale: 0.96 }}
                        className={`rounded-3xl p-5 border soft-shadow flex flex-col justify-between aspect-[4/5] transition-colors duration-300 ${
                          dev.isOn ? 'bg-[#2e5bf0] border-[#2e5bf0] text-white shadow-[0_8px_24px_rgba(46,91,240,0.4)]' : 'bg-white border-white text-gray-900'
                        }`}
                      >
                        <div className="flex justify-between items-start">
                          <Icon size={26} strokeWidth={2} className={dev.isOn ? 'text-white' : 'text-gray-600'} />
                          <motion.button
                            onClick={e => { e.preventDefault(); e.stopPropagation(); dispatch(togglePower(dev.id)); }}
                            whileTap={{ scale: 0.9 }}
                            className={`w-11 h-6 rounded-full p-1 flex items-center transition-colors ${dev.isOn ? 'bg-blue-400/50' : 'bg-gray-200 shadow-inner'}`}
                          >
                            <motion.div
                              layout initial={false} animate={{ x: dev.isOn ? 20 : 0 }}
                              transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                              className="w-4 h-4 rounded-full bg-white shadow-sm"
                            />
                          </motion.button>
                        </div>
                        <div className="mt-8">
                          <h3 className={`font-semibold text-base mb-0.5 ${dev.isOn ? 'text-white' : 'text-gray-900'}`}>{dev.name}</h3>
                          <p className={`text-[0.75rem] font-medium ${dev.isOn ? 'text-blue-100' : 'text-gray-400'}`}>{dev.brand}</p>
                          {/* Show room badge only when searching */}
                          {isSearching && (
                            <span className="inline-block mt-2 text-[0.625rem] font-semibold px-2 py-0.5 rounded-full bg-white/20 text-white/80">
                              {dev.room}
                            </span>
                          )}
                        </div>
                      </motion.div>
                    </Link>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}
