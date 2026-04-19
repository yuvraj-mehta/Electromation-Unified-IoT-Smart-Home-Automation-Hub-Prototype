import { DoorOpen, Smartphone, ChevronRight } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import PageHeader from '../../components/PageHeader';

export default function AddIndex() {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col min-h-screen animate-in fade-in duration-300 bg-[#EEF0F8] pb-32 md:pb-10">
      <PageHeader title="Add New" onBack={() => navigate(-1)} />

      <div className="px-6 pt-8 pb-4 max-w-3xl md:mx-auto md:w-full">
        <h2 className="app-section-title mb-1">What would you like to add?</h2>
        <p className="app-item-subtitle">Choose an option to continue</p>
      </div>

      <div className="px-6 mt-2 space-y-4 max-w-3xl md:mx-auto md:w-full">
        <Link to="/add/room" className="block tap-highlight-transparent">
          <motion.div
            whileHover={{ scale: 1.02, boxShadow: "0 12px 24px rgba(0,0,0,0.06)" }}
            whileTap={{ scale: 0.98 }}
            className="bg-white rounded-[24px] p-5 shadow-[0_4px_20px_rgba(0,0,0,0.04)] border border-gray-100 flex items-center gap-4 group transition-colors"
          >
            <div className="app-icon-bubble bg-blue-50 text-blue-600">
              <DoorOpen size={24} strokeWidth={2.5} />
            </div>
            <div className="flex-1 pr-2">
              <h3 className="app-item-title mb-0.5">Add New Room</h3>
              <p className="app-item-subtitle">Create a new room to organize your devices</p>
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
            className="bg-white rounded-[24px] p-5 shadow-[0_4px_20px_rgba(0,0,0,0.04)] border border-gray-100 flex items-center gap-4 group transition-colors"
          >
            <div className="app-icon-bubble bg-blue-50 text-blue-600">
              <Smartphone size={24} strokeWidth={2.5} />
            </div>
            <div className="flex-1 pr-2">
              <h3 className="app-item-title mb-0.5">Add New Device</h3>
              <p className="app-item-subtitle">Connect a smart device to your home</p>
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
