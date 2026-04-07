import type { ReactNode } from 'react';
import { Trash2 } from 'lucide-react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import type { AppDispatch } from '../store/store';
import { deleteDeviceRecord } from '../store/deviceApiSlice';
import PageHeader from './PageHeader';

interface HeaderProps {
  title?: string;
  right?: ReactNode;
  deviceId?: string;
}

/**
 * Thin wrapper kept for backward compatibility with device pages.
 * Renders the shared PageHeader directly — no extra wrapper div
 * so the blue strip always spans full-width.
 */
export default function Header({ title = 'Device', right, deviceId }: HeaderProps) {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();

  const handleDecommission = () => {
    if (!deviceId) return;
    if (window.confirm(`Are you sure you want to decommission ${title}?`)) {
      dispatch(deleteDeviceRecord(deviceId));
      navigate('/home', { replace: true });
    }
  };

  const actualRight = right ?? (deviceId ? (
    <button 
      onClick={handleDecommission} 
      className="w-10 h-10 rounded-full flex items-center justify-center text-red-200 hover:text-red-100 hover:bg-black/10 active:bg-black/20 transition-colors"
      title="Decommission Device"
    >
      <Trash2 size={20} />
    </button>
  ) : undefined);

  return <PageHeader title={title} right={actualRight} />;
}
