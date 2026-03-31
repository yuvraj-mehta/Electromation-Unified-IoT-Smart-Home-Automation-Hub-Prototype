import { User, Cloud, CreditCard, Activity, Bell, LogOut } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { setAuthentication } from '../store/deviceSlice';

const settingsOptions = [
  { id: 'account',      icon: User,       title: 'Account & Profile',      subtitle: 'Manage your profile settings',   iconBg: 'bg-blue-100',    iconColor: 'text-blue-500' },
  { id: 'cloud',        icon: Cloud,      title: 'Cloud Setting',           subtitle: 'Cloud credentials & security',   iconBg: 'bg-purple-100',  iconColor: 'text-purple-500' },
  { id: 'subscription', icon: CreditCard, title: 'Subscription & Plan',     subtitle: 'Manage your subscription',       iconBg: 'bg-emerald-100', iconColor: 'text-emerald-500' },
  { id: 'device',       icon: Activity,   title: 'Device & System',         subtitle: 'Device management & access',     iconBg: 'bg-orange-100',  iconColor: 'text-orange-500' },
  { id: 'notifications',icon: Bell,       title: 'Notification & Health',   subtitle: 'Alerts and device status',       iconBg: 'bg-yellow-100',  iconColor: 'text-yellow-600' },
];

export default function Settings() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  return (
    <div className="min-h-screen bg-[#EEF0F8] flex flex-col pb-32 md:pb-10">
      {/* Header */}
      <div className="bg-[#2e5bf0] pt-14 md:pt-8 pb-8 px-6 md:px-10 rounded-b-[32px] shadow-lg">
        <div className="flex items-center justify-between max-w-3xl md:mx-auto">
          <button onClick={() => navigate(-1)} className="w-10 h-10 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center transition-colors">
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

      {/* Menu grid — single col on mobile, 2-col on lg */}
      <div className="flex-1 px-5 md:px-10 pt-6 pb-4 max-w-3xl md:mx-auto md:w-full">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          {settingsOptions.map((opt) => (
            <Link key={opt.id} to={`/settings/${opt.id}`}
              className="bg-white rounded-[20px] px-5 py-4 flex items-center gap-4 shadow-sm hover:shadow-md transition-shadow group"
            >
              <div className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 ${opt.iconBg} ${opt.iconColor}`}>
                <opt.icon size={22} strokeWidth={2} />
              </div>
              <div className="flex-1">
                <p className="text-gray-900 font-semibold text-[15px] leading-tight">{opt.title}</p>
                <p className="text-gray-400 text-[13px] mt-0.5 font-medium">{opt.subtitle}</p>
              </div>
              <svg className="text-gray-300 group-hover:text-[#2e5bf0] transition-colors flex-shrink-0" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 18l6-6-6-6" />
              </svg>
            </Link>
          ))}
        </div>

        {/* Logout */}
        <button onClick={() => { dispatch(setAuthentication(false)); navigate('/login'); }}
          className="w-full mt-3 bg-red-50 border border-red-100 rounded-[20px] px-5 py-4 flex items-center gap-4 shadow-sm hover:bg-red-100/60 transition-colors group"
        >
          <div className="w-12 h-12 rounded-full flex items-center justify-center shrink-0 bg-red-100 text-red-500">
            <LogOut size={22} strokeWidth={2} />
          </div>
          <div className="flex-1 text-left">
            <p className="text-red-500 font-semibold text-[15px] leading-tight">Logout</p>
            <p className="text-red-400 text-[13px] mt-0.5 font-medium">Sign out from your account</p>
          </div>
          <svg className="text-red-300 flex-shrink-0" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 18l6-6-6-6" />
          </svg>
        </button>
      </div>
    </div>
  );
}
