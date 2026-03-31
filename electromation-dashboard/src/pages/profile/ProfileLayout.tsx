import { Outlet, useNavigate } from 'react-router-dom';

export default function ProfileLayout() {
  const navigate = useNavigate();
  const today = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  return (
    <div className="min-h-screen bg-[#EEF0F8] flex flex-col pb-32 md:pb-10">
      {/* Blue hero header */}
      <div className="bg-[#2e5bf0] pt-12 md:pt-8 pb-7 px-6 md:px-10 rounded-b-[32px] shadow-lg">
        <div className="flex items-center justify-between max-w-3xl md:mx-auto">
          <div>
            <p className="text-blue-200 text-[0.8125rem] font-medium mb-0.5">{today}</p>
            <h1 className="text-white text-[1.75rem] md:text-[2rem] font-bold leading-tight">Hi, David</h1>
            <div className="flex items-center gap-1.5 mt-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-green-400 inline-block" />
              <p className="text-blue-100 text-sm font-medium">20 devices running</p>
            </div>
          </div>
          <div className="relative">
            <div className="w-14 h-14 rounded-full overflow-hidden border-2 border-white/40 shadow-lg">
              <img src="https://ui-avatars.com/api/?name=David&background=4a6cf7&color=fff&size=112" alt="David" className="w-full h-full object-cover" />
            </div>
            <div className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-green-400 rounded-full border-2 border-[#2e5bf0]" />
          </div>
        </div>
      </div>

      {/* Back pill */}
      <div className="px-5 md:px-10 mt-4 max-w-3xl md:mx-auto md:w-full">
        <button onClick={() => navigate(-1)} className="w-full py-3 bg-[#2e5bf0] rounded-full flex items-center justify-center hover:bg-[#2348d8] transition-colors">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>
      </div>

      {/* Sub-page content — max-w-3xl centered */}
      <div className="flex-1 px-5 md:px-10 pt-5 pb-6 max-w-3xl md:mx-auto md:w-full">
        <Outlet />
      </div>
    </div>
  );
}
