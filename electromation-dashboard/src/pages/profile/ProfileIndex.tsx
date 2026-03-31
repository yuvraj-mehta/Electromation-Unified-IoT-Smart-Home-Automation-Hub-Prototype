import { User, Mail, Lock, Shield, LogOut } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { setAuthentication } from '../../store/deviceSlice';

const profileOptions = [
  {
    path: '/profile/details',
    icon: User,
    title: 'Profile Details',
    subtitle: 'View and update your info',
    iconBg: 'bg-blue-100',
    iconColor: 'text-blue-500',
  },
  {
    path: '/profile/emails',
    icon: Mail,
    title: 'Secondary Emails',
    subtitle: 'Manage backup emails',
    iconBg: 'bg-blue-100',
    iconColor: 'text-blue-500',
  },
  {
    path: '/profile/password',
    icon: Lock,
    title: 'Change Password',
    subtitle: 'Update your password',
    iconBg: 'bg-blue-100',
    iconColor: 'text-blue-500',
  },
  {
    path: '/profile/security',
    icon: Shield,
    title: 'Security Settings',
    subtitle: '2FA & biometric login',
    iconBg: 'bg-blue-100',
    iconColor: 'text-blue-500',
  },
];

export default function ProfileIndex() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
      {profileOptions.map((opt) => (
        <Link
          key={opt.path}
          to={opt.path}
          className="bg-white rounded-[20px] px-5 py-4 flex items-center gap-4 shadow-sm hover:shadow-md transition-shadow group"
        >
          <div className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 ${opt.iconBg} ${opt.iconColor}`}>
            <opt.icon size={22} strokeWidth={2} />
          </div>
          <div className="flex-1">
            <p className="text-gray-900 font-semibold text-[15px] leading-tight">{opt.title}</p>
            <p className="text-gray-400 text-[13px] mt-0.5 font-medium">{opt.subtitle}</p>
          </div>
          <svg className="text-gray-300 group-hover:text-[#2e5bf0] transition-colors" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 18l6-6-6-6" />
          </svg>
        </Link>
      ))}

      {/* Logout */}
      <button
        onClick={() => {
          dispatch(setAuthentication(false));
          navigate('/login');
        }}
        className="bg-red-50 border border-red-100 rounded-[20px] px-5 py-4 flex items-center gap-4 shadow-sm hover:bg-red-100/60 transition-colors group"
      >
        <div className="w-12 h-12 rounded-full flex items-center justify-center shrink-0 bg-red-100 text-red-500">
          <LogOut size={22} strokeWidth={2} />
        </div>
        <div className="flex-1 text-left">
          <p className="text-red-500 font-semibold text-[15px] leading-tight">Logout</p>
          <p className="text-red-400 text-[13px] mt-0.5 font-medium">Sign out of your account</p>
        </div>
        <svg className="text-red-300" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M9 18l6-6-6-6" />
        </svg>
      </button>
    </div>
  );
}
