import { User, Cloud, CreditCard, Activity, Bell, LogOut } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { setAuthentication } from '../store/deviceSlice';
import PageHeader from '../components/PageHeader';

const settingsOptions = [
  { id: 'account',      icon: User,       title: 'Account & Profile',    subtitle: 'Manage your profile settings',  iconBg: 'bg-blue-100',    iconColor: 'text-blue-500' },
  { id: 'cloud',        icon: Cloud,      title: 'Cloud Setting',        subtitle: 'Cloud credentials & security',  iconBg: 'bg-purple-100',  iconColor: 'text-purple-500' },
  { id: 'subscription', icon: CreditCard, title: 'Subscription & Plan',  subtitle: 'Manage your subscription',      iconBg: 'bg-emerald-100', iconColor: 'text-emerald-500' },
  { id: 'device',       icon: Activity,   title: 'Device & System',      subtitle: 'Device management & access',    iconBg: 'bg-orange-100',  iconColor: 'text-orange-500' },
  { id: 'notifications',icon: Bell,       title: 'Notification & Health',subtitle: 'Alerts and device status',      iconBg: 'bg-yellow-100',  iconColor: 'text-yellow-600' },
];

const AvatarRight = () => (
  <div className="relative">
    <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-white/30">
      <img src="https://ui-avatars.com/api/?name=David&background=4a6cf7&color=fff&size=96" alt="Avatar" className="w-full h-full object-cover" />
    </div>
    <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-400 rounded-full border-2 border-[#2e5bf0]" />
  </div>
);

export default function Settings() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  return (
    <div className="min-h-screen bg-[#EEF0F8] flex flex-col pb-32 md:pb-10">
      <PageHeader title="Settings" right={<AvatarRight />} />

      {/* Menu grid */}
      <div className="flex-1 px-5 md:px-10 pt-6 pb-4 max-w-3xl md:mx-auto md:w-full">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          {settingsOptions.map((opt) => (
            <Link key={opt.id} to={`/settings/${opt.id}`}
              className="bg-white rounded-[20px] px-5 py-4 flex items-center gap-4 shadow-sm hover:shadow-md transition-shadow group"
            >
              <div className={`app-icon-bubble ${opt.iconBg} ${opt.iconColor}`}>
                <opt.icon size={22} strokeWidth={2} />
              </div>
              <div className="flex-1">
                <p className="app-item-title">{opt.title}</p>
                <p className="app-item-subtitle">{opt.subtitle}</p>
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
          <div className="app-icon-bubble bg-red-100 text-red-500">
            <LogOut size={22} strokeWidth={2} />
          </div>
          <div className="flex-1 text-left">
            <p className="text-red-500 font-semibold" style={{ fontSize: 'var(--fs-item-title)' }}>Logout</p>
            <p className="text-red-400 font-medium" style={{ fontSize: 'var(--fs-item-sub)' }}>Sign out from your account</p>
          </div>
          <svg className="text-red-300 flex-shrink-0" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 18l6-6-6-6" />
          </svg>
        </button>
      </div>
    </div>
  );
}
