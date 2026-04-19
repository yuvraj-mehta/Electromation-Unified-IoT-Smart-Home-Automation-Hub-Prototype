import { Outlet } from 'react-router-dom';
import PageHeader from '../../components/PageHeader';

const AvatarRight = () => (
  <div className="relative">
    <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-white/30">
      <img src="https://ui-avatars.com/api/?name=Yuvraj&background=4a6cf7&color=fff&size=96" alt="Avatar" className="w-full h-full object-cover" />
    </div>
    <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-400 rounded-full border-2 border-[#2e5bf0]" />
  </div>
);

export default function SettingsLayout() {
  return (
    <div className="min-h-screen bg-[#EEF0F8] flex flex-col pb-32 md:pb-10">
      <PageHeader title="Settings" right={<AvatarRight />} />
      <div className="flex-1 px-5 md:px-10 pt-6 pb-4 max-w-3xl md:mx-auto md:w-full">
        <Outlet />
      </div>
    </div>
  );
}
