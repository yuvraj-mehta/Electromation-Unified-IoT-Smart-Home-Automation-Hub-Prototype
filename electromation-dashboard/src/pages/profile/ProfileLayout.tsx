import { Outlet } from 'react-router-dom';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store/store';
import PageHeader from '../../components/PageHeader';

const AvatarRight = () => (
  <div className="relative">
    <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-white/40 shadow-lg">
      <img src="https://ui-avatars.com/api/?name=Yuvraj&background=4a6cf7&color=fff&size=96" alt="Yuvraj" className="w-full h-full object-cover" />
    </div>
    <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-400 rounded-full border-2 border-[#2e5bf0]" />
  </div>
);

export default function ProfileLayout() {
  const devices = useSelector((state: RootState) => state.app.devices);
  const runningCount = Object.values(devices).filter(d => d.isOn).length;

  return (
    <div className="min-h-screen bg-[#EEF0F8] flex flex-col pb-32 md:pb-10">
      <PageHeader title="Profile" right={<AvatarRight />}>
        {/* Greeting strip inside the blue header */}
        <div className="flex items-center justify-between mt-1">
          <div>
            <h2 className="text-white font-bold leading-tight" style={{ fontSize: 'var(--fs-section)' }}>
              Hi, Yuvraj 👋
            </h2>
            <div className="flex items-center gap-1.5 mt-1">
              <span className="w-2 h-2 rounded-full bg-green-400 inline-block" />
              <p className="text-blue-100 font-medium" style={{ fontSize: 'var(--fs-item-sub)' }}>
                {runningCount} device{runningCount !== 1 ? 's' : ''} running
              </p>
            </div>
          </div>
        </div>
      </PageHeader>

      {/* Sub-page content */}
      <div className="flex-1 px-5 md:px-10 pt-5 pb-6 max-w-3xl md:mx-auto md:w-full">
        <Outlet />
      </div>
    </div>
  );
}
