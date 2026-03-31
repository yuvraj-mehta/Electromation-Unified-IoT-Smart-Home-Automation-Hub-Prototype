import { useState } from 'react';

export default function ProfileDetails() {
  const [name, setName] = useState('David');
  const [email, setEmail] = useState('david@example.com');
  const [phone, setPhone] = useState('+1 234 567 8900');
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div>
      <div className="bg-white rounded-[20px] shadow-sm px-6 py-6 flex flex-col gap-5">
        <h2 className="text-gray-900 font-bold text-[20px]">Personal Information</h2>

        {/* Full Name */}
        <div className="flex flex-col gap-1.5">
          <label className="text-gray-500 text-[14px] font-medium">Full Name</label>
          <input
            id="profile-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full bg-gray-50 border border-gray-200 rounded-[14px] px-4 py-3 text-gray-900 text-[15px] font-medium outline-none focus:border-[#2e5bf0] focus:bg-white transition-colors"
          />
        </div>

        {/* Primary Email */}
        <div className="flex flex-col gap-1.5">
          <label className="text-gray-500 text-[14px] font-medium">Primary Email</label>
          <input
            id="profile-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full bg-gray-50 border border-gray-200 rounded-[14px] px-4 py-3 text-gray-900 text-[15px] font-medium outline-none focus:border-[#2e5bf0] focus:bg-white transition-colors"
          />
        </div>

        {/* Phone Number */}
        <div className="flex flex-col gap-1.5">
          <label className="text-gray-500 text-[14px] font-medium">Phone Number</label>
          <input
            id="profile-phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full bg-gray-50 border border-gray-200 rounded-[14px] px-4 py-3 text-gray-900 text-[15px] font-medium outline-none focus:border-[#2e5bf0] focus:bg-white transition-colors"
          />
        </div>
      </div>

      {/* Save Button */}
      <button
        id="profile-save-btn"
        onClick={handleSave}
        className={`w-full mt-5 py-4 rounded-[16px] text-white text-[16px] font-bold shadow-lg transition-all duration-300 ${
          saved ? 'bg-emerald-500 scale-[0.98]' : 'bg-[#2e5bf0] hover:bg-[#2348d8] active:scale-[0.98]'
        }`}
      >
        {saved ? '✓ Saved!' : 'Save Changes'}
      </button>
    </div>
  );
}
