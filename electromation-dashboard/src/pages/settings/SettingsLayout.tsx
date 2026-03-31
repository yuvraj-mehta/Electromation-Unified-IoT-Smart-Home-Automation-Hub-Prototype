import { Outlet, useNavigate } from 'react-router-dom';

export default function SettingsSubLayout() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#EEF0F8] flex flex-col pb-32 md:pb-10">
      {/* Blue header */}
      <div className="bg-[#2e5bf0] pt-14 md:pt-8 pb-8 px-6 md:px-10 rounded-b-[32px] shadow-lg">
        <div className="flex items-center justify-between max-w-3xl md:mx-auto">
          <button onClick={() => navigate('/settings')} className="w-10 h-10 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center transition-colors">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>
          <h1 className="text-white text-[20px] md:text-[22px] font-semibold tracking-wide">Settings</h1>
          <div className="relative">
            <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-white/30">
              <img src="https://ui-avatars.com/api/?name=David&background=4a6cf7&color=fff&size=96" alt="Avatar" className="w-full h-full object-cover" />
            </div>
            <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-400 rounded-full border-2 border-[#2e5bf0]" />
          </div>
        </div>
      </div>

      {/* Sub-page content — max-w-3xl centered */}
      <div className="flex-1 px-5 md:px-10 pt-6 pb-6 max-w-3xl md:mx-auto md:w-full">
        <Outlet />
      </div>
    </div>
  );
}
