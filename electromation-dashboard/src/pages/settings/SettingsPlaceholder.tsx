import { ChevronLeft } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

export default function SettingsPlaceholder() {
  const location = useLocation();
  const title = location.pathname.split('/').pop()?.replace('-', ' ') || 'Settings';
  
  return (
    <div className="flex flex-col min-h-screen animate-in fade-in duration-300 pb-32 bg-[#f6f7fa]">
      <div className="bg-[#2563eb] pt-12 rounded-b-[32px] px-6 pb-6 text-white relative shadow-md z-10 flex items-center gap-4">
        <Link to="/settings" className="p-2 -ml-2 rounded-full bg-blue-700/50 hover:bg-blue-700 transition">
          <ChevronLeft size={24} />
        </Link>
        <h1 className="text-xl font-medium tracking-tight capitalize">{title}</h1>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
        <div className="w-20 h-20 bg-blue-50 text-blue-500 rounded-full flex items-center justify-center mb-4">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
        </div>
        <h2 className="text-xl font-semibold text-gray-900 mb-2 capitalize">{title}</h2>
        <p className="text-gray-500 max-w-[260px] leading-relaxed">
          This sub-menu is currently under construction and will be fully integrated in the upcoming deployment phase.
        </p>
      </div>
    </div>
  );
}
