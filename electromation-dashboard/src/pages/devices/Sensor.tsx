import { useSelector } from "react-redux";
import type { RootState } from "../../store/store";
import { getFeature } from "../../api/types";
import Header from "../../components/Header";
import DeviceAutomationsCard from "../../components/automations/DeviceAutomationsCard";
import DeviceSettingsCard from "../../components/DeviceSettingsCard";
import { Activity, ShieldAlert, Wifi } from "lucide-react";

interface SensorProps {
  deviceId: string;
}

export default function Sensor({ deviceId }: SensorProps) {
  const device = useSelector((s: RootState) => s.deviceApi.devices[deviceId]);
  const motionFeature = device ? getFeature(device, "motion") : undefined;

  const isOccupied = motionFeature?.current_value === "ON";
  const statusLabel = isOccupied ? "Occupied" : "Clear";
  const statusTone = isOccupied
    ? "border-blue-500 bg-blue-50 text-blue-700"
    : "border-gray-100 bg-white text-gray-900";

  return (
    <div className="flex flex-col min-h-screen animate-in fade-in slide-in-from-bottom-2 duration-300 pb-32 md:pb-10">
      <Header title={device?.name ?? "PIR Sensor"} deviceId={deviceId} />

      <div className="flex-1 max-w-4xl md:mx-auto md:w-full px-6 md:px-10 mt-6 space-y-6">
        <div
          className={`rounded-[24px] shadow-[0_4px_20px_rgba(0,0,0,0.04)] p-6 md:p-8 border ${statusTone}`}
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[0.75rem] font-semibold uppercase tracking-[0.24em] text-blue-500">
                PIR Occupancy
              </p>
              <h2 className="mt-2 text-3xl md:text-4xl font-bold text-gray-900">
                {statusLabel}
              </h2>
              <p className="mt-2 text-sm text-gray-500 max-w-md leading-relaxed">
                Passive infrared occupancy sensing updates live from the Matter{" "}
                <span className="font-semibold text-gray-700">
                  OccupancySensing
                </span>{" "}
                cluster.
              </p>
            </div>

            <div
              className={`w-16 h-16 md:w-20 md:h-20 rounded-full flex items-center justify-center shrink-0 ${isOccupied ? "bg-blue-500 text-white" : "bg-gray-100 text-gray-500"}`}
            >
              <Activity size={34} strokeWidth={2.2} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 mt-6">
            <div className="rounded-2xl bg-white/70 border border-white/60 px-4 py-3">
              <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.22em] text-gray-400">
                Live State
              </p>
              <p className="mt-1 text-[0.95rem] font-bold text-gray-900">
                {isOccupied ? "Motion detected" : "No motion"}
              </p>
            </div>
            <div className="rounded-2xl bg-white/70 border border-white/60 px-4 py-3">
              <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.22em] text-gray-400">
                Transport
              </p>
              <p className="mt-1 text-[0.95rem] font-bold text-gray-900 flex items-center gap-2">
                <Wifi size={16} className="text-blue-500" /> Matter live
              </p>
            </div>
          </div>
        </div>

        {motionFeature && (
          <div className="bg-white border border-gray-100 rounded-[24px] shadow-[0_4px_20px_rgba(0,0,0,0.04)] p-6 flex items-center gap-4">
            <div
              className={`w-12 h-12 rounded-2xl flex items-center justify-center ${isOccupied ? "bg-blue-50 text-blue-600" : "bg-gray-50 text-gray-500"}`}
            >
              <ShieldAlert size={24} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-gray-900">
                Matter attribute
              </p>
              <p className="text-sm text-gray-500">
                OccupancySensing.Occupancy
              </p>
            </div>
            <div
              className={`text-xs font-bold uppercase tracking-[0.24em] px-3 py-1.5 rounded-full border ${isOccupied ? "bg-blue-50 border-blue-100 text-blue-600" : "bg-gray-50 border-gray-100 text-gray-500"}`}
            >
              {statusLabel}
            </div>
          </div>
        )}

        <DeviceSettingsCard deviceId={deviceId} />

        <DeviceAutomationsCard deviceId={deviceId} />
      </div>
    </div>
  );
}
