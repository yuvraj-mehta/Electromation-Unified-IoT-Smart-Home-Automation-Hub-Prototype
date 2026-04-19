import { useState } from 'react';
import { X, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useDispatch } from 'react-redux';
import { createRoom } from '../../store/roomSlice';
import type { AppDispatch } from '../../store/store';
import PageHeader from '../../components/PageHeader';

export default function AddRoom() {
  const navigate  = useNavigate();
  const dispatch  = useDispatch<AppDispatch>();
  const [roomName, setRoomName]   = useState('');
  const [roomType, setRoomType]   = useState('Bedroom');
  const [saving,   setSaving]     = useState(false);
  const [error,    setError]      = useState('');

  const roomTypes = [
    'Bedroom', 'Kitchen', 'Study Room', 'Home Office',
    "Children's Room", 'Dining Room', 'Drawing Room', 'Bathroom', 'Other',
  ];

  const handleCreate = async () => {
    const name = roomName.trim() || roomType;
    setSaving(true);
    setError('');
    try {
      await dispatch(createRoom({ name })).unwrap();
      navigate('/add/room', { replace: true });
    } catch (e: any) {
      setError(e.message ?? 'Failed to create room.');
      setSaving(false);
    }
  };

  const CloseBtn = (
    <button onClick={() => navigate(-1)} className="app-header-icon-btn" aria-label="Cancel">
      <X size={20} />
    </button>
  );

  return (
    <div className="flex flex-col min-h-screen animate-in fade-in duration-300 bg-[#EEF0F8] pb-32 md:pb-10 overflow-x-hidden">
      <PageHeader title="Add New Room" right={CloseBtn} />

      <div className="px-6 pt-6 gap-4 flex flex-col max-w-3xl md:mx-auto md:w-full">
        {/* Room Details */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="bg-white rounded-[24px] p-6 shadow-[0_4px_20px_rgba(0,0,0,0.04)] border border-gray-100"
        >
          <h2 className="app-section-title mb-4">Room Details</h2>
          <label className="block app-item-subtitle mb-2 pl-1">
            Room Name <span className="text-gray-400">*</span>
          </label>
          <input
            type="text"
            value={roomName}
            onChange={e => { setRoomName(e.target.value); setError(''); }}
            placeholder="e.g., Master Bedroom"
            className="w-full bg-transparent border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 rounded-[14px] px-4 py-3 text-gray-900 placeholder-gray-400 outline-none transition-all"
            style={{ fontSize: 'var(--fs-item-title)' }}
          />
          {error && <p className="text-red-500 text-[0.8125rem] mt-2">{error}</p>}
        </motion.div>

        {/* Room Type */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          className="bg-white rounded-[24px] p-6 shadow-[0_4px_20px_rgba(0,0,0,0.04)] border border-gray-100 flex flex-col"
        >
          <h2 className="app-section-title mb-6">Room Type</h2>

          <div className="grid grid-cols-2 gap-3 mb-8">
            {roomTypes.map(type => (
              <button
                key={type}
                onClick={() => setRoomType(type)}
                className={`py-[14px] px-2 rounded-[14px] font-medium border transition-all tap-highlight-transparent ${
                  roomType === type
                    ? 'border-[#2e5bf0] bg-white text-[#2e5bf0] shadow-[0_2px_8px_rgba(46,91,240,0.1)]'
                    : 'border-gray-200 text-gray-600 hover:bg-gray-50/50'
                }`}
                style={{ fontSize: 'var(--fs-item-sub)' }}
              >
                {type}
              </button>
            ))}
          </div>

          <button
            disabled={!roomName || saving}
            onClick={handleCreate}
            className="w-full mt-auto text-white font-medium py-[15px] rounded-[18px] transition-all tap-highlight-transparent flex items-center justify-center gap-2 disabled:opacity-60"
            style={{
              fontSize: 'var(--fs-item-title)',
              backgroundColor: roomName && !saving ? '#2e5bf0' : '#a5b4fc',
            }}
          >
            {saving && <Loader2 size={18} className="animate-spin" />}
            {saving ? 'Creating...' : 'Create Room'}
          </button>
        </motion.div>
      </div>
    </div>
  );
}
