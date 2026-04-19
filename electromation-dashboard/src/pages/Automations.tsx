/**
 * pages/Automations.tsx
 *
 * Time-Based Automation Schedules — Phase 3 (Multi-Action).
 *
 * Shows all schedules across all devices. Uses extracted shared components.
 */

import { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import { Clock, Plus, Zap, ChevronRight } from 'lucide-react';
import type { AppDispatch, RootState } from '../store/store';
import {
  createScheduleThunk,
  updateScheduleThunk,
  toggleScheduleThunk,
  deleteScheduleThunk,
} from '../store/automationSlice';
import type { Schedule } from '../api/types';

import ScheduleCard from '../components/automations/ScheduleCard';
import NewScheduleDrawer from '../components/automations/NewScheduleDrawer';
import PageHeader from '../components/PageHeader';

export default function Automations() {
  const dispatch  = useDispatch<AppDispatch>();
  const schedules = useSelector((s: RootState) => s.automation.schedules);
  const loading   = useSelector((s: RootState) => s.automation.loading);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [saving,     setSaving]     = useState(false);
  const [scheduleToEdit, setScheduleToEdit] = useState<Schedule | undefined>(undefined);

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
      console.error('[Automations] Save failed:', err);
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

  const AddButton = () => (
    <button
      onClick={() => openDrawer()}
      className="w-10 h-10 rounded-full flex items-center justify-center text-blue-100 hover:text-white hover:bg-black/10 active:bg-black/20 transition-colors bg-black/5"
      aria-label="Create Automation"
    >
      <Plus size={22} strokeWidth={2.5} />
    </button>
  );

  return (
    <div className="min-h-screen bg-[#EEF0F8] flex flex-col pb-32 md:pb-10">
      <PageHeader title="Automations" right={<AddButton />}>
        <div className="flex items-center gap-1.5 mt-1">
          <span className="w-2 h-2 rounded-full bg-green-400 inline-block" />
          <p className="text-blue-100 font-medium text-[0.8125rem]">
            {schedules.length} schedule{schedules.length !== 1 ? 's' : ''} configured
          </p>
        </div>
      </PageHeader>

      {/* ─── Content ───────────────────────────────────────────────── */}
      <div className="flex-1 px-5 md:px-10 pt-6 pb-4 max-w-3xl md:mx-auto md:w-full">

        {/* Loading */}
        {loading && (
          <div className="flex justify-center py-16">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
              className="w-8 h-8 rounded-full border-2 border-[#2e5bf0] border-t-transparent"
            />
          </div>
        )}

        {/* Empty state */}
        {!loading && schedules.length === 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center py-20 text-center"
          >
            <div className="w-20 h-20 rounded-[24px] bg-blue-50 flex items-center justify-center mb-5 shadow-[0_4px_20px_rgba(0,0,0,0.04)]">
              <Clock size={36} className="text-[#2e5bf0]/50" />
            </div>
            <h2 className="text-lg font-bold text-gray-800 mb-2">No schedules yet</h2>
            <p className="text-sm text-gray-400 max-w-xs mb-6">
              Create a schedule to automatically set any device attributes at a fixed time — every day or on specific days.
            </p>
            <button
              onClick={() => openDrawer()}
              className="flex items-center gap-2 px-5 py-3 bg-[#2e5bf0] text-white text-sm font-semibold rounded-2xl shadow-[0_4px_14px_rgba(46,91,240,0.35)] hover:bg-[#2550d4] transition-all"
            >
              <Plus size={16} />
              Create Your First Schedule
            </button>
          </motion.div>
        )}

        {/* How it works hint — shown when there are schedules */}
        {!loading && schedules.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-blue-50 border border-blue-100 rounded-2xl px-4 py-3 flex items-center gap-3 mb-5"
          >
            <Zap size={16} className="text-[#2e5bf0] flex-shrink-0" />
            <p className="text-xs text-blue-700 font-medium">
              Schedules run automatically on the Hub. Toggle to pause without deleting.
            </p>
            <ChevronRight size={14} className="text-blue-300 flex-shrink-0 ml-auto" />
          </motion.div>
        )}

        {/* Schedule list */}
        <div className="flex flex-col gap-3">
          <AnimatePresence mode="popLayout">
            {schedules.map(schedule => (
              <ScheduleCard
                key={schedule.id}
                schedule={schedule}
                onToggle={handleToggle}
                onEdit={(s) => openDrawer(s)}
                onDelete={handleDelete}
              />
            ))}
          </AnimatePresence>
        </div>
      </div>

      {/* ─── New Schedule Drawer ────────────────────────────────────── */}
      <AnimatePresence>
        {drawerOpen && (
          <NewScheduleDrawer
            onClose={() => {
              setDrawerOpen(false);
              setScheduleToEdit(undefined);
            }}
            onSave={handleSave}
            saving={saving}
            scheduleToEdit={scheduleToEdit}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
