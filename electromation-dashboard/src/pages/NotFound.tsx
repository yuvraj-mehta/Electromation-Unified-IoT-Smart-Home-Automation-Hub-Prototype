import { useNavigate } from 'react-router-dom';
import { Home, AlertTriangle } from 'lucide-react';

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#EEF0F8] flex flex-col items-center justify-center px-6 text-center animate-in fade-in duration-300">
      <div className="app-icon-bubble bg-orange-100 text-orange-500 mx-auto mb-6" style={{ width: '5rem', height: '5rem' }}>
        <AlertTriangle size={28} strokeWidth={2} />
      </div>

      <h1 className="text-[2rem] font-bold text-gray-900 tracking-tight mb-2">404</h1>
      <h2 className="app-section-title mb-3">Page Not Found</h2>
      <p className="app-item-subtitle max-w-[280px] leading-relaxed mb-8">
        The page you're looking for doesn't exist or has been moved.
      </p>

      <button
        onClick={() => navigate('/', { replace: true })}
        className="flex items-center gap-2 bg-[#2e5bf0] text-white font-semibold px-6 py-3 rounded-full shadow-[0_8px_24px_rgba(46,91,240,0.3)] hover:bg-[#2348d8] transition-colors"
        style={{ fontSize: 'var(--fs-item-title)' }}
      >
        <Home size={18} />
        Go to Dashboard
      </button>
    </div>
  );
}
