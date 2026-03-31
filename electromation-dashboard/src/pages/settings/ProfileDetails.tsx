import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function ProfileDetails() {
  const navigate = useNavigate();
  const [name, setName] = useState('David');
  const [email, setEmail] = useState('david@example.com');
  const [phone, setPhone] = useState('+1 234 567 8900');
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = () => {
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      navigate('/settings'); // Simulated save navigating back
    }, 800);
  };

  return (
    <div className="flex flex-col h-full animate-in fade-in slide-in-from-bottom-2 duration-300">
      
      {/* Personal Information Card */}
      <div className="bg-white rounded-[24px] p-6 shadow-[0_4px_20px_rgba(0,0,0,0.04)]">
        <h2 className="text-[18px] font-semibold text-gray-900 mb-6">Personal Information</h2>
        
        <div className="space-y-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-[14px] font-medium text-gray-500 ml-1">Full Name</label>
            <input 
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-white border border-gray-200 rounded-[14px] px-4 py-3.5 text-gray-900 text-[15px] focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all font-medium"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[14px] font-medium text-gray-500 ml-1">Primary Email</label>
            <input 
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-white border border-gray-200 rounded-[14px] px-4 py-3.5 text-gray-900 text-[15px] focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all font-medium"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[14px] font-medium text-gray-500 ml-1">Phone Number</label>
            <input 
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full bg-white border border-gray-200 rounded-[14px] px-4 py-3.5 text-gray-900 text-[15px] focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all font-medium"
            />
          </div>
        </div>
      </div>

      {/* Save Button */}
      <div className="mt-8 mb-4">
        <button 
          onClick={handleSave}
          disabled={isSaving}
          className="w-full bg-[#2e5bf0] hover:bg-blue-700 text-white font-semibold py-4 rounded-[16px] shadow-sm transition-all flex items-center justify-center"
        >
          {isSaving ? (
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            'Save Changes'
          )}
        </button>
      </div>
      
    </div>
  );
}
