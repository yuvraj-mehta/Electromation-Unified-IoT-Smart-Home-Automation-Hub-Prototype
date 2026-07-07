import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Settings, Check, Loader2 } from 'lucide-react';
import type { AppDispatch, RootState } from '../store/store';
import { updateDeviceRecord } from '../store/deviceApiSlice';
import type { Device } from '../api/types';

interface DeviceSettingsCardProps {
  deviceId: string;
}

export default function DeviceSettingsCard({ deviceId }: DeviceSettingsCardProps) {
  const dispatch = useDispatch<AppDispatch>();
  const device = useSelector((s: RootState) => s.deviceApi.devices[deviceId]);
  const rooms = useSelector((s: RootState) => s.rooms.rooms);

  const [name, setName] = useState('');
  const [nickname, setNickname] = useState('');
  const [roomId, setRoomId] = useState('');
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (device) {
      setName(device.name || '');
      setNickname(device.nickname || '');
      setRoomId(device.room_id || '');
    }
  }, [device]);

  if (!device) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Device name cannot be empty');
      return;
    }
    setSaving(true);
    setError('');
    setSuccess(false);

    try {
      await dispatch(
        updateDeviceRecord({
          id: deviceId,
          data: {
            name: name.trim(),
            nickname: nickname.trim() || null,
            room_id: roomId || null,
          } as Partial<Device>,
        })
      ).unwrap();
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err: any) {
      setError(err?.message ?? 'Failed to update settings');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-white rounded-[24px] shadow-[0_4px_20px_rgba(0,0,0,0.04)] p-6">
      <div className="flex items-center gap-2.5 mb-4">
        <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-500 flex items-center justify-center">
          <Settings size={18} />
        </div>
        <h3 className="text-gray-900 font-semibold text-[0.9375rem]">Device Settings</h3>
      </div>

      <form onSubmit={handleSave} className="flex flex-col gap-4">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-1">
            Device Name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-2.5 text-sm font-medium text-gray-900 focus:outline-none focus:border-blue-500/50 transition-colors"
            placeholder="e.g. Smart Plug"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-1">
            Nickname
          </label>
          <input
            type="text"
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-2.5 text-sm font-medium text-gray-900 focus:outline-none focus:border-blue-500/50 transition-colors"
            placeholder="Optional nickname"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-1">
            Room Assignment
          </label>
          <div className="relative">
            <select
              value={roomId}
              onChange={(e) => setRoomId(e.target.value)}
              className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-2.5 text-sm font-medium text-gray-900 focus:outline-none focus:border-blue-500/50 transition-colors cursor-pointer"
            >
              <option value="">Unassigned</option>
              {rooms.map((room) => (
                <option key={room.id} value={room.id}>
                  {room.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {error && <p className="text-xs font-semibold text-red-500">{error}</p>}

        <button
          type="submit"
          disabled={saving}
          className={`w-full py-3 rounded-xl font-bold text-sm tracking-wide transition-all active:scale-95 flex items-center justify-center gap-2 ${
            success
              ? 'bg-green-500 text-white'
              : 'bg-[#2e5bf0] hover:bg-blue-600 text-white disabled:opacity-50'
          }`}
        >
          {saving ? (
            <Loader2 size={16} className="animate-spin" />
          ) : success ? (
            <>
              <Check size={16} /> Saved
            </>
          ) : (
            'Save Settings'
          )}
        </button>
      </form>
    </div>
  );
}
