import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { AnimatePresence } from 'framer-motion';
import { Plus, Clock } from 'lucide-react';
import type { AppDispatch, RootState } from '../../store/store';
import { createScheduleThunk, updateScheduleThunk, toggleScheduleThunk, deleteScheduleThunk } from '../../store/automationSlice';
import type { Schedule } from '../../api/types';
import ScheduleCard from './ScheduleCard';
import NewScheduleDrawer from './NewScheduleDrawer';

export default function DeviceAutomationsCard({ deviceId }: { deviceId: string }) {
  const dispatch = useDispatch<AppDispatch>();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [scheduleToEdit, setScheduleToEdit] = useState<Schedule | undefined>(undefined);

  const schedules = useSelector((s: RootState) =>
    s.automation.schedules.filter(sched => sched.device_id === deviceId)
  );

  async function handleSave(payload: Parameters<typeof createScheduleThunk>[0]) {
    setSaving(true);
    try {
      if (scheduleToEdit) {
        await dispatch(updateScheduleThunk({ id: scheduleToEdit.id, payload })).unwrap();
      } else {
        await dispatch(createScheduleThunk(payload)).unwrap();
      }
      setDrawerOpen(false);
      setScheduleToEdit(undefined);
    } catch (err) {
      console.error('[DeviceAutomations] Save failed:', err);
    } finally {
      setSaving(false);
    }
  }

  function openDrawer(schedule?: Schedule) {
    setScheduleToEdit(schedule);
    setDrawerOpen(true);
  }

  function handleToggle(id: string, is_enabled: boolean) {
    dispatch(toggleScheduleThunk({ id, is_enabled }));
  }

  function handleDelete(id: string) {
    dispatch(deleteScheduleThunk(id));
  }

  return (
    <div className="bg-white rounded-[24px] shadow-[0_4px_20px_rgba(0,0,0,0.04)] p-6 mt-6 md:mt-0">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-gray-900 font-semibold text-[0.9375rem] flex items-center gap-2">
          <Clock size={18} className="text-[#2e5bf0]" />
          Automations
        </h3>
        <button
          onClick={() => openDrawer()}
          className="w-8 h-8 flex items-center justify-center rounded-xl bg-blue-50 text-[#2e5bf0] hover:bg-[#2e5bf0] hover:text-white transition-all active:scale-95"
          aria-label="Add Automation"
        >
          <Plus size={16} strokeWidth={2.5} />
        </button>
      </div>

      <div className="flex flex-col gap-3">
        {schedules.length === 0 ? (
          <div className="py-6 flex flex-col items-center justify-center text-center bg-gray-50 rounded-2xl border border-gray-100 border-dashed">
            <Clock size={24} className="text-gray-300 mb-2" />
            <p className="text-sm font-semibold text-gray-700">No schedules set</p>
            <p className="text-xs text-gray-400 mt-1 max-w-[200px]">
              Tap the plus button to automate this device at a specific time.
            </p>
          </div>
        ) : (
          schedules.map(schedule => (
            <ScheduleCard
              key={schedule.id}
              schedule={schedule}
              onToggle={handleToggle}
              onEdit={(s) => openDrawer(s)}
              onDelete={handleDelete}
            />
          ))
        )}
      </div>

      <AnimatePresence>
        {drawerOpen && (
          <NewScheduleDrawer
            onClose={() => {
              setDrawerOpen(false);
              setScheduleToEdit(undefined);
            }}
            onSave={handleSave}
            saving={saving}
            initialDeviceId={deviceId}
            scheduleToEdit={scheduleToEdit}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
