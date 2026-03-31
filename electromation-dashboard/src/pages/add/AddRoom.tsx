import { useState } from 'react';
import { X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

export default function AddRoom() {
  const navigate = useNavigate();
  const [roomName, setRoomName] = useState('');
  const [roomType, setRoomType] = useState('Bedroom');

  const roomTypes = [
    'Bedroom', 'Kitchen', 'Study Room', 'Home Office',
    'Children\'s Room', 'Dining Room', 'Drawing Room', 'Bathroom', 'Other'
  ];

  const handleCreate = () => {
    // Navigate home and inject the newly mapped room
    navigate('/', { state: { targetRoom: roomName || roomType } });
  };

  return (
    <div className="flex flex-col min-h-screen animate-in fade-in duration-300 bg-[#f8f9fc] pb-32 overflow-x-hidden">
      <div className="bg-[#2563eb] pt-12 rounded-b-[32px] px-6 pb-6 text-white relative shadow-md z-10 flex items-center justify-between">
        <button onClick={() => navigate(-1)} className="p-2 -ml-2 rounded-full bg-blue-700/50 hover:bg-blue-700 transition tap-highlight-transparent flex items-center justify-center">
          <X size={22} className="text-white" />
        </button>
        <h1 className="text-[20px] font-medium tracking-tight text-center flex-1 pr-6">Add New Room</h1>
      </div>

      <div className="px-6 pt-6 gap-4 flex flex-col">
        {/* Room Details block */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="bg-white rounded-[24px] p-6 soft-shadow border border-gray-100"
        >
          <h2 className="text-[18px] font-medium text-gray-900 tracking-tight mb-4">Room Details</h2>
          
          <label className="block text-gray-500 font-medium text-[13px] mb-2 pl-1">Room Name <span className="text-gray-400">*</span></label>
          <input 
            type="text" 
            value={roomName}
            onChange={(e) => setRoomName(e.target.value)}
            placeholder="e.g., Master Bedroom"
            className="w-full bg-transparent border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 rounded-[14px] px-4 py-3 text-[15px] text-gray-900 placeholder-gray-400 outline-none transition-all" 
          />
        </motion.div>

        {/* Room Type Block */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          className="bg-white rounded-[24px] p-6 soft-shadow border border-gray-100 flex flex-col"
        >
          <h2 className="text-[18px] font-medium text-gray-900 tracking-tight mb-6">Main Activity / Room Type</h2>
          
          <div className="grid grid-cols-2 gap-3 mb-8">
            {roomTypes.map(type => (
              <button 
                key={type}
                onClick={() => setRoomType(type)}
                className={`py-[14px] px-2 rounded-[14px] text-[14px] font-medium border transition-all tap-highlight-transparent ${
                  roomType === type 
                    ? 'border-blue-600 bg-white text-blue-600 shadow-[0_2px_8px_rgba(37,99,235,0.1)]' 
                    : 'border-gray-200 text-gray-600 hover:bg-gray-50/50'
                }`}
              >
                {type}
              </button>
            ))}
          </div>

          <button 
            disabled={!roomName}
            onClick={handleCreate} 
            className="w-full mt-auto bg-blue-400/80 disabled:bg-[#a5b4fc]/50 text-white font-medium py-[15px] rounded-[18px] text-[16px] transition-all tap-highlight-transparent"
            style={{ backgroundColor: roomName ? '#8b9dfe' : '#b1bdfb' }}
          >
            Create Room
          </button>
        </motion.div>
      </div>
    </div>
  );
}
