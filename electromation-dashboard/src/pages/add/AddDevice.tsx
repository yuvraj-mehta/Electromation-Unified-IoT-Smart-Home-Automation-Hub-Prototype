/**
 * AddDevice.tsx — Cluster-Driven Commissioning Flow (3 steps)
 *
 * BEFORE (4 steps):
 *   1. Choose pairing method
 *   2. Name + icon/type picker  ← manual type selection (REMOVED)
 *   3. Commission via pairing code
 *   4. Icon picker + room assign
 *
 * AFTER (3 steps):
 *   1. Name the device (name + nickname only)
 *   2. Commission via pairing code — server probes clusters → auto-detects type + features
 *   3. Detected features summary + room assignment → finalize
 *
 * The server now self-determines device.type and features from the Matter
 * cluster manifest. The client sends only: name, nickname, room_id, matter_node_id.
 */

import { useState } from "react";
import {
  Hash,
  ChevronRight,
  CheckCircle2,
  Loader2,
  AlertCircle,
  Lightbulb,
  Fan,
  Activity,
  Zap,
  Thermometer,
  Droplets,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { motion, AnimatePresence } from "framer-motion";
import { createDevice, updateDeviceRecord } from "../../store/deviceApiSlice";
import type { AppDispatch, RootState } from "../../store/store";
import type { DeviceFeature } from "../../api/types";
import { matterApi } from "../../api/matter.api";
import PageHeader from "../../components/PageHeader";

// ── Feature badge chip display ───────────────────────────────────────────────

const FEATURE_META: Record<
  string,
  { label: string; Icon: React.ElementType; color: string; bg: string }
> = {
  power:       { label: "Power",       Icon: Zap,         color: "text-blue-600",   bg: "bg-blue-50  border-blue-100"   },
  brightness:  { label: "Brightness",  Icon: Lightbulb,   color: "text-amber-600",  bg: "bg-amber-50 border-amber-100"  },
  speed:       { label: "Fan Speed",   Icon: Fan,         color: "text-cyan-600",   bg: "bg-cyan-50  border-cyan-100"   },
  color:       { label: "Color",       Icon: Lightbulb,   color: "text-purple-600", bg: "bg-purple-50 border-purple-100"},
  temperature: { label: "Temperature", Icon: Thermometer, color: "text-orange-600", bg: "bg-orange-50 border-orange-100"},
  humidity:    { label: "Humidity",    Icon: Droplets,    color: "text-sky-600",    bg: "bg-sky-50   border-sky-100"    },
  motion:      { label: "Motion",      Icon: Activity,    color: "text-indigo-600", bg: "bg-indigo-50 border-indigo-100"},
};

function DetectedFeaturesPanel({ features }: { features: DeviceFeature[] }) {
  if (!features || features.length === 0) return null;
  return (
    <div className="bg-white rounded-[24px] p-6 shadow-[0_4px_20px_rgba(0,0,0,0.04)] border border-gray-100 mb-5">
      <h3 className="text-gray-700 font-semibold text-[0.875rem] mb-3">
        Detected Capabilities
      </h3>
      <div className="flex flex-wrap gap-2">
        {features.map((f) => {
          const meta = FEATURE_META[f.type];
          if (!meta) return (
            <span
              key={f.id}
              className="text-[0.75rem] font-semibold border rounded-full px-3 py-1.5 bg-gray-50 border-gray-200 text-gray-600"
            >
              {f.name}
            </span>
          );
          const { label, Icon, color, bg } = meta;
          return (
            <span
              key={f.id}
              className={`inline-flex items-center gap-1.5 text-[0.75rem] font-semibold border rounded-full px-3 py-1.5 ${bg} ${color}`}
            >
              <Icon size={12} strokeWidth={2.5} />
              {label}
              {f.read_only === 1 && (
                <span className="text-[0.625rem] opacity-60 font-normal">(read-only)</span>
              )}
            </span>
          );
        })}
      </div>
      <p className="text-gray-400 text-[0.75rem] mt-3 leading-relaxed">
        Automatically detected from the device's Matter cluster manifest.
      </p>
    </div>
  );
}

// ── Types ─────────────────────────────────────────────────────────────────────

type CommissionState = "idle" | "commissioning" | "probing" | "success" | "error";

// ── Main component ────────────────────────────────────────────────────────────

export default function AddDevice() {
  const navigate   = useNavigate();
  const dispatch   = useDispatch<AppDispatch>();
  const rooms      = useSelector((s: RootState) => s.rooms.rooms);

  // ── Step state (1–3) ───────────────────────────────────────────────────────
  const [step, setStep] = useState(1);

  // Step 1 — name
  const [deviceName,     setDeviceName]     = useState("");
  const [deviceNickname, setDeviceNickname] = useState("");
  const [createdDeviceId, setCreatedDeviceId] = useState<string | null>(null);

  // Step 2 — commissioning
  const [pairingCode,       setPairingCode]       = useState("");
  const [commissionState,   setCommissionState]   = useState<CommissionState>("idle");
  const [commissionError,   setCommissionError]   = useState("");
  const [matterNodeId,      setMatterNodeId]       = useState<string | null>(null);

  // Step 3 — room + finalize (features come from the server after commission)
  const [selectedRoomId, setSelectedRoomId] = useState("");
  const [detectedFeatures, setDetectedFeatures] = useState<DeviceFeature[]>([]);
  const [saving,    setSaving]    = useState(false);
  const [saveError, setSaveError] = useState("");

  // ── Handlers ───────────────────────────────────────────────────────────────
  const handleNext = () => setStep((s) => Math.min(s + 1, 3));
  const handleBack = () => {
    if (step === 2) {
      setCommissionState("idle");
      setCommissionError("");
      setMatterNodeId(null);
      setPairingCode("");
    }
    if (step > 1) setStep((s) => s - 1);
    else navigate(-1);
  };

  const handlePairingCodeChange = (raw: string) => {
    const digits = raw.replace(/\D/g, "").slice(0, 11);
    setPairingCode(digits);
    if (commissionState === "error") {
      setCommissionState("idle");
      setCommissionError("");
    }
  };

  /** Commission the device. Server auto-infers type + features from clusters. */
  const handleCommission = async () => {
    if (pairingCode.length < 8) {
      setCommissionError("Pairing code must be at least 8 digits.");
      setCommissionState("error");
      return;
    }

    setCommissionState("commissioning");
    setCommissionError("");

    try {
      // We intentionally do NOT send 'type' — the server infers it.
      const result = await matterApi.commission({
        pairingCode,
        name: deviceName,
      });

      if (result.device?.id) {
        setCreatedDeviceId(result.device.id);
      }

      if (result.device?.matter_node_id || result.device?.nodeId) {
        setMatterNodeId(result.device.matter_node_id || result.device.nodeId);
        setCommissionState("probing");
        // Give the server 6 s to probe clusters (10×500 ms + buffer)
        setTimeout(() => {
          setCommissionState("success");
        }, 6000);
      } else {
        throw new Error(result.message ?? "Commissioning failed — device not found.");
      }
    } catch (e: any) {
      setCommissionState("error");
      setCommissionError(
        e.message?.includes("unreachable")
          ? "Matter server is offline. Ensure the hub is running."
          : (e.message ?? "Commissioning failed. Check the pairing code and try again.")
      );
    }
  };

  /**
   * Final step: create the device record.
   * type, icon, and features are self-determined by the server from the cluster probe.
   */
  const handleComplete = async () => {
    setSaving(true);
    setSaveError("");
    try {
      let result;
      if (createdDeviceId) {
        result = await dispatch(
          updateDeviceRecord({
            id: createdDeviceId,
            data: {
              nickname: deviceNickname || undefined,
              room_id: selectedRoomId || undefined,
            }
          })
        ).unwrap();
      } else {
        result = await dispatch(
          createDevice({
            name:           deviceName,
            nickname:       deviceNickname || undefined,
            room_id:        selectedRoomId || undefined,
            matter_node_id: matterNodeId  ?? undefined,
          }),
        ).unwrap();
      }

      // Cache the features for the panel (result comes from server after probe)
      if (result.features) setDetectedFeatures(result.features);

      navigate(`/device/${result.id}`, { replace: true });
    } catch (e: any) {
      setSaveError(e.message ?? "Failed to add device.");
      setSaving(false);
    }
  };

  const getHeaderTitle = () => {
    if (step === 1) return "Add New Device";
    if (step === 2) return "Commission Device";
    return "Almost Done";
  };

  // ── Progress dots (3 steps) ────────────────────────────────────────────────
  const ProgressDots = () => (
    <div className="flex gap-2 justify-center mb-2 mt-1">
      {[1, 2, 3].map((i) => (
        <div
          key={i}
          className={`h-1.5 rounded-full transition-all duration-300 ${
            i === step
              ? "w-6 bg-[#2e5bf0]"
              : i < step
                ? "w-3 bg-blue-300"
                : "w-3 bg-gray-200"
          }`}
        />
      ))}
    </div>
  );

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div className="flex flex-col min-h-screen animate-in fade-in duration-300 bg-[#EEF0F8] pb-32 md:pb-10 overflow-x-hidden">
      <PageHeader title={getHeaderTitle()} onBack={handleBack} />
      <ProgressDots />

      <AnimatePresence mode="wait">

        {/* ── STEP 1: Name the device ────────────────────────────────────── */}
        {step === 1 && (
          <motion.div
            key="step1"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            className="px-6 pt-4"
          >
            <div className="text-center mb-5">
              <h2 className="app-section-title mb-1">Name Your Device</h2>
              <p className="text-gray-500 text-sm">
                Give it a name before commissioning. The type is auto-detected.
              </p>
            </div>

            {/* Auto-detect notice */}
            <div className="flex items-start gap-3 bg-blue-50 border border-blue-200 rounded-[18px] px-4 py-3.5 mb-5">
              <Activity size={18} className="text-blue-500 mt-0.5 shrink-0" />
              <div>
                <p className="text-blue-700 font-semibold text-[0.875rem]">
                  Auto-detection enabled
                </p>
                <p className="text-blue-600 text-[0.8125rem] mt-0.5 leading-relaxed">
                  The device type, icon, and capabilities are automatically
                  detected from its Matter cluster manifest after commissioning.
                  No manual selection needed.
                </p>
              </div>
            </div>

            <div className="bg-white rounded-[24px] p-6 shadow-[0_4px_20px_rgba(0,0,0,0.04)] border border-gray-100">
              <div className="mb-5">
                <label className="block text-gray-600 font-medium text-[0.9375rem] mb-2 pl-1">
                  Device Name <span className="text-red-400">*</span>
                </label>
                <input
                  id="device-name-input"
                  type="text"
                  value={deviceName}
                  onChange={(e) => setDeviceName(e.target.value)}
                  placeholder="e.g., Ceiling Light"
                  className="w-full bg-transparent border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 rounded-xl px-4 py-3 text-[0.9375rem] text-gray-900 placeholder-gray-400 outline-none transition-all"
                />
              </div>
              <div>
                <label className="block text-gray-600 font-medium text-[0.9375rem] mb-2 pl-1">
                  Nickname{" "}
                  <span className="text-gray-400 text-sm">(optional)</span>
                </label>
                <input
                  type="text"
                  value={deviceNickname}
                  onChange={(e) => setDeviceNickname(e.target.value)}
                  placeholder="e.g., Cozy Corner"
                  className="w-full bg-transparent border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 rounded-xl px-4 py-3 text-[0.9375rem] text-gray-900 placeholder-gray-400 outline-none transition-all"
                />
              </div>
            </div>

            <button
              disabled={!deviceName.trim()}
              onClick={handleNext}
              className="mt-6 w-full bg-[#2e5bf0] disabled:bg-blue-300 text-white font-medium py-[15px] rounded-[18px] shadow-[0_8px_24px_rgba(46,91,240,0.3)] transition-all tap-highlight-transparent"
              style={{ fontSize: "var(--fs-item-title)" }}
            >
              Continue to Commissioning
            </button>
          </motion.div>
        )}

        {/* ── STEP 2: Matter commissioning ──────────────────────────────── */}
        {step === 2 && (
          <motion.div
            key="step2"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            className="px-6 pt-4"
          >
            {/* Success state */}
            {commissionState === "success" ? (
              <div className="flex flex-col items-center pt-10 text-center">
                <div className="w-24 h-24 rounded-full bg-emerald-100 flex items-center justify-center mb-6">
                  <CheckCircle2 size={48} className="text-emerald-500" strokeWidth={1.5} />
                </div>
                <h2 className="text-[1.5rem] font-bold text-gray-900 mb-2">
                  Device Commissioned!
                </h2>
                <p className="text-gray-500 text-[0.9375rem] mb-1">
                  Connected to Matter network — type &amp; features auto-detected
                </p>
                <p className="text-[0.8125rem] text-gray-400 mb-10">
                  Node ID:{" "}
                  <span className="font-mono font-semibold text-[#2e5bf0]">
                    {matterNodeId}
                  </span>
                </p>
                <button
                  onClick={handleNext}
                  className="w-full bg-[#2e5bf0] text-white font-medium py-[15px] rounded-[18px] shadow-[0_8px_24px_rgba(46,91,240,0.3)] tap-highlight-transparent flex items-center justify-center gap-2"
                  style={{ fontSize: "var(--fs-item-title)" }}
                >
                  <ChevronRight size={20} />
                  Continue to Room Assignment
                </button>
              </div>
            ) : (
              <>
                {/* Info banner */}
                <div className="flex items-start gap-3 bg-blue-50 border border-blue-200 rounded-[18px] px-4 py-3.5 mb-5">
                  <Hash size={18} className="text-blue-500 mt-0.5 shrink-0" />
                  <div>
                    <p className="text-blue-700 font-semibold text-[0.875rem]">
                      Where to find the pairing code
                    </p>
                    <p className="text-blue-600 text-[0.8125rem] mt-0.5 leading-relaxed">
                      Check the label on your device's box or the sticker on the
                      device itself. It's an 11-digit number (e.g.{" "}
                      <span className="font-mono font-bold">20202021070</span>).
                    </p>
                  </div>
                </div>

                <div className="bg-white rounded-[24px] p-6 shadow-[0_4px_20px_rgba(0,0,0,0.04)] border border-gray-100">
                  <h2 className="app-section-title mb-5">Enter Matter Pairing Code</h2>

                  <div className="mb-2">
                    <label className="block text-gray-600 font-medium text-[0.9375rem] mb-2 pl-1">
                      Pairing Code <span className="text-red-400">*</span>
                    </label>
                    <input
                      id="matter-pairing-code"
                      type="text"
                      inputMode="numeric"
                      value={pairingCode}
                      onChange={(e) => handlePairingCodeChange(e.target.value)}
                      placeholder="20202021070"
                      maxLength={11}
                      className={`w-full font-mono text-[1.125rem] tracking-[0.2em] text-center border-2 rounded-xl px-4 py-4 outline-none transition-all ${
                        commissionState === "error"
                          ? "border-red-400 bg-red-50 text-red-600"
                          : pairingCode.length === 11
                            ? "border-emerald-400 bg-emerald-50 text-emerald-700"
                            : "border-gray-200 bg-gray-50 text-gray-900 focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-200"
                      }`}
                    />
                    <p className="text-gray-400 text-[0.75rem] mt-1.5 pl-1">
                      {pairingCode.length}/11 digits
                    </p>
                  </div>

                  <AnimatePresence>
                    {commissionState === "error" && commissionError && (
                      <motion.div
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        className="flex items-start gap-2 bg-red-50 border border-red-200 rounded-xl px-4 py-3 mt-3"
                      >
                        <AlertCircle size={16} className="text-red-500 mt-0.5 shrink-0" />
                        <p className="text-red-600 text-[0.8125rem] font-medium">
                          {commissionError}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Device name summary */}
                <div className="mt-4 flex items-center gap-3 bg-white rounded-2xl px-4 py-3 shadow-[0_4px_20px_rgba(0,0,0,0.04)] border border-gray-100">
                  <Lightbulb size={18} className="text-[#2e5bf0] shrink-0" />
                  <div>
                    <p className="text-[0.8125rem] text-gray-400 font-medium">Commissioning as</p>
                    <p className="text-gray-900 font-semibold text-[0.9375rem]">{deviceName}</p>
                  </div>
                </div>

                {/* Commission button */}
                <button
                  id="commission-btn"
                  onClick={handleCommission}
                  disabled={
                    pairingCode.length < 8 ||
                    commissionState === "commissioning"
                  }
                  className="mt-6 w-full bg-[#2e5bf0] disabled:opacity-60 text-white font-medium py-[15px] rounded-[18px] shadow-[0_8px_24px_rgba(46,91,240,0.3)] transition-all tap-highlight-transparent flex items-center justify-center gap-2"
                  style={{ fontSize: "var(--fs-item-title)" }}
                >
                  {commissionState === "commissioning" ? (
                    <>
                      <Loader2 size={20} className="animate-spin" />
                      Commissioning...
                    </>
                  ) : commissionState === "probing" ? (
                    <>
                      <Loader2 size={20} className="animate-spin" />
                      Detecting capabilities...
                    </>
                  ) : (
                    "Commission Device"
                  )}
                </button>

                {commissionState === "commissioning" && (
                  <p className="text-center text-gray-400 text-xs mt-3 leading-relaxed">
                    Negotiating with Matter network via hub.
                    <br />
                    This can take 15–30 seconds…
                  </p>
                )}
                {commissionState === "probing" && (
                  <p className="text-center text-[#2e5bf0] text-xs mt-3 font-medium animate-pulse">
                    Success! Reading cluster manifest to auto-detect capabilities…
                  </p>
                )}
              </>
            )}
          </motion.div>
        )}

        {/* ── STEP 3: Detected features + room assignment ───────────────── */}
        {step === 3 && (
          <motion.div
            key="step3"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            className="px-6 pt-4 pb-20"
          >
            <div className="text-center mb-5">
              <h2 className="app-section-title mb-1">Almost Done</h2>
              <p className="text-gray-500 text-sm">
                Assign to a room and complete setup
              </p>
            </div>

            {/* Commissioned badge */}
            {matterNodeId && (
              <div className="flex items-center gap-2.5 bg-emerald-50 border border-emerald-200 rounded-2xl px-4 py-3 mb-5">
                <CheckCircle2 size={16} className="text-emerald-500 shrink-0" />
                <div>
                  <p className="text-emerald-700 font-semibold text-[0.875rem]">
                    Matter Commissioned ✓
                  </p>
                  <p className="text-emerald-600 text-[0.75rem] font-mono">
                    Node ID: {matterNodeId}
                  </p>
                </div>
              </div>
            )}

            {/* Auto-type notice */}
            <div className="flex items-start gap-3 bg-blue-50 border border-blue-200 rounded-[18px] px-4 py-3.5 mb-5">
              <Activity size={18} className="text-blue-500 mt-0.5 shrink-0" />
              <p className="text-blue-600 text-[0.8125rem] leading-relaxed">
                The device type, icon, and capabilities will be auto-assigned
                when you complete setup below.
              </p>
            </div>

            {/* Detected features panel (if we already have them from a prior attempt) */}
            {detectedFeatures.length > 0 && (
              <DetectedFeaturesPanel features={detectedFeatures} />
            )}

            {/* Room Assignment */}
            <div className="bg-white rounded-[24px] p-6 shadow-[0_4px_20px_rgba(0,0,0,0.04)] border border-gray-100">
              <h3 className="app-section-title mb-4">Assign to Room</h3>
              {rooms.length === 0 ? (
                <p className="text-gray-400 text-sm text-center py-4">
                  No rooms yet — you can assign one later in device settings.
                </p>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  {rooms.map((room) => (
                    <button
                      key={room.id}
                      onClick={() => setSelectedRoomId(room.id)}
                      className={`py-3 px-2 rounded-[14px] text-sm font-medium border transition-all ${
                        selectedRoomId === room.id
                          ? "border-[#2e5bf0] bg-blue-50 text-[#2e5bf0]"
                          : "border-gray-200 text-gray-700 hover:bg-gray-50"
                      }`}
                    >
                      {room.name}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {saveError && (
              <div className="flex items-center gap-2 mt-4 text-red-500 text-[0.8125rem] font-medium">
                <AlertCircle size={15} /> {saveError}
              </div>
            )}

            <button
              id="complete-device-btn"
              onClick={handleComplete}
              disabled={saving}
              className="mt-8 w-full bg-[#2e5bf0] disabled:opacity-70 text-white font-medium flex items-center justify-center gap-2 py-[15px] rounded-[18px] shadow-[0_8px_24px_rgba(46,91,240,0.3)] transition-all tap-highlight-transparent"
              style={{ fontSize: "var(--fs-item-title)" }}
            >
              {saving ? (
                <Loader2 size={20} className="animate-spin" />
              ) : (
                <CheckCircle2 size={20} />
              )}
              {saving ? "Adding Device..." : "Complete Setup"}
            </button>
          </motion.div>
        )}

      </AnimatePresence>
    </div>
  );
}
