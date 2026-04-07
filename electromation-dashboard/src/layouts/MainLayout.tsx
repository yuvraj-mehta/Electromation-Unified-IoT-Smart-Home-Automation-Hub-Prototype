import { Outlet } from 'react-router-dom';
import BottomNav from '../components/BottomNav';
import Sidebar from '../components/Sidebar';

export default function MainLayout() {
  return (
    <div className="flex min-h-screen bg-[#EEF0F8]">
      {/* Desktop sidebar — hidden on mobile */}
      <Sidebar />

      {/* Page content — offset from sidebar on desktop */}
      <main className="flex-1 md:ml-64 min-h-screen relative">
        <Outlet />
      </main>

      {/* Mobile bottom nav — hidden on desktop */}
      <div className="md:hidden">
        <BottomNav />
      </div>
    </div>
  );
}
