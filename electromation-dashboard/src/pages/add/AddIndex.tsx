import { ChevronLeft, DoorOpen, Smartphone, ChevronRight } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

export default function AddIndex() {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col min-h-screen animate-in fade-in duration-300 bg-[#f8f9fc] pb-32">
      <div className="bg-[#2563eb] pt-12 rounded-b-[32px] px-6 pb-6 text-white relative shadow-md z-10 flex items-center justify-between">
        <button onClick={() => navigate(-1)} className="p-2 -ml-2 rounded-full bg-blue-700/50 hover:bg-blue-700 transition tap-highlight-transparent">
          <ChevronLeft size={24} />
        </button>
        <h1 className="text-xl font-medium tracking-tight text-center">Add New Room/Device</h1>
        <div className="w-10" />
      </div>

      <div className="px-6 pt-8 pb-4">
        <h2 className="text-[22px] font-semibold text-gray-900 tracking-tight leading-snug mb-2">
          What would you like to add?
        </h2>
        <p className="text-gray-500 text-[15px] font-medium">
          Choose an option to continue
        </p>
      </div>

      <div className="px-6 mt-4 space-y-4">
        <Link to="/add/room" className="block tap-highlight-transparent">
          <motion.div 
            whileHover={{ scale: 1.02, boxShadow: "0 12px 24px rgba(0,0,0,0.06)" }}
            whileTap={{ scale: 0.98 }}
            className="bg-white rounded-[24px] p-5 soft-shadow border border-gray-100 flex items-center gap-4 group transition-colors"
          >
            <div className="w-14 h-14 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 shrink-0">
               <DoorOpen size={28} strokeWidth={2.5} />
            </div>
            <div className="flex-1 pr-2">
              <h3 className="text-lg font-semibold text-gray-900 mb-1">Add New Room</h3>
              <p className="text-[13px] text-gray-500 font-medium leading-snug">Create a new room to organize your devices</p>
            </div>
            <div className="text-gray-300 group-hover:text-blue-500 transition-colors">
              <ChevronRight size={20} />
            </div>
          </motion.div>
        </Link>

        <Link to="/add/device" className="block tap-highlight-transparent">
          <motion.div 
            whileHover={{ scale: 1.02, boxShadow: "0 12px 24px rgba(0,0,0,0.06)" }}
            whileTap={{ scale: 0.98 }}
            className="bg-white rounded-[24px] p-5 soft-shadow border border-gray-100 flex items-center gap-4 group transition-colors"
          >
            <div className="w-14 h-14 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 shrink-0">
               <Smartphone size={28} strokeWidth={2.5} />
            </div>
            <div className="flex-1 pr-2">
              <h3 className="text-lg font-semibold text-gray-900 mb-1">Add New Device</h3>
              <p className="text-[13px] text-gray-500 font-medium leading-snug">Connect a smart device to your home</p>
            </div>
            <div className="text-gray-300 group-hover:text-blue-500 transition-colors">
              <ChevronRight size={20} />
            </div>
          </motion.div>
        </Link>
      </div>
    </div>
  );
}
