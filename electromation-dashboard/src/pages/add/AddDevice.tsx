import { useState } from "react";
import {
  Bluetooth,
  Wifi,
  Network,
  QrCode,
  Keyboard,
  Lightbulb,
  Fan,
  Thermometer,
  Camera,
  Lock,
  Plug,
  Tv,
  Speaker,
  Activity,
  ChevronRight,
  CheckCircle2,
  Loader2,
  AlertCircle,
  Hash,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { motion, AnimatePresence } from "framer-motion";
import { createDevice } from "../../store/deviceApiSlice";
import type { AppDispatch, RootState } from "../../store/store";
import type { DeviceType } from "../../api/types";
import { matterApi } from "../../api/matter.api";
import PageHeader from "../../components/PageHeader";

// Map UI icon IDs to server device types
const iconToType: Record<string, DeviceType> = {
  light: "light",
  fan: "fan",
  thermostat: "light",
  camera: "cctv",
  lock: "lock",
  plug: "switches",
  tv: "tv",
  speaker: "tv",
  motion_sensor: "sensor",
};

type CommissionState =
  | "idle"
  | "commissioning"
  | "probing"
  | "success"
  | "error";

export default function AddDevice() {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const rooms = useSelector((s: RootState) => s.rooms.rooms);

  // ── Step state ─────────────────────────────────────────────────────────────
  const [step, setStep] = useState(1);
  const [deviceName, setDeviceName] = useState("");
  const [deviceNickname, setDeviceNickname] = useState("");
  const [selectedIcon, setSelectedIcon] = useState("light");
  const [selectedRoomId, setSelectedRoomId] = useState("");

  // ── Step 3 — commissioning ─────────────────────────────────────────────────
  const [pairingCode, setPairingCode] = useState("");
  const [commissionState, setCommissionState] =
    useState<CommissionState>("idle");
  const [commissionError, setCommissionError] = useState("");
  const [matterNodeId, setMatterNodeId] = useState<string | null>(null);

  // ── Step 4 — final create ──────────────────────────────────────────────────
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  // ── Data ───────────────────────────────────────────────────────────────────
  const pairingOptions = [
    {
      id: "bluetooth",
      title: "Bluetooth",
      subtitle: "Pair nearby devices via Bluetooth",
      icon: Bluetooth,
    },
    {
      id: "wifi",
      title: "Wi-Fi",
      subtitle: "Connect via Wi-Fi network",
      icon: Wifi,
    },
    {
      id: "lan",
      title: "LAN (Ethernet)",
      subtitle: "Connect via local network",
      icon: Network,
    },
    {
      id: "qr",
      title: "QR Code Scan",
      subtitle: "Scan device QR code",
      icon: QrCode,
    },
    {
      id: "manual",
      title: "Manual Entry",
      subtitle: "Enter device code manually",
      icon: Keyboard,
    },
  ];

  const deviceIcons = [
    { id: "light", label: "Light", icon: Lightbulb },
    { id: "fan", label: "Fan", icon: Fan },
    { id: "thermostat", label: "Thermostat", icon: Thermometer },
    { id: "camera", label: "Camera", icon: Camera },
    { id: "lock", label: "Lock", icon: Lock },
    { id: "plug", label: "Plug", icon: Plug },
    { id: "tv", label: "TV", icon: Tv },
    { id: "speaker", label: "Speaker", icon: Speaker },
    { id: "motion_sensor", label: "PIR Sensor", icon: Activity },
  ];

  // ── Handlers ───────────────────────────────────────────────────────────────
  const handleNext = () => setStep((s) => Math.min(s + 1, 4));
  const handleBack = () => {
    if (step === 3) {
      // Reset commissioning state when going back
      setCommissionState("idle");
      setCommissionError("");
      setMatterNodeId(null);
      setPairingCode("");
    }
    if (step > 1) setStep((s) => s - 1);
    else navigate(-1);
  };

  /** Format pairing code as user types — only digits, max 11 */
  const handlePairingCodeChange = (raw: string) => {
    const digits = raw.replace(/\D/g, "").slice(0, 11);
    setPairingCode(digits);
    if (commissionState === "error") {
      setCommissionState("idle");
      setCommissionError("");
    }
  };

  /** Call POST /matter/commission */
  const handleCommission = async () => {
    if (pairingCode.length < 8) {
      setCommissionError("Pairing code must be at least 8 digits.");
      setCommissionState("error");
      return;
    }

    setCommissionState("commissioning");
    setCommissionError("");

    try {
      const result = await matterApi.commission({
        pairingCode,
        name: deviceName,
        type: iconToType[selectedIcon] ?? "light",
      });

      if (result.device?.nodeId) {
        setMatterNodeId(result.device.nodeId);
        setCommissionState("probing");
        // Give the server 6 seconds to probe clusters before showing success
        // This matches the backend retry loop (10 x 500ms + buffer)
        setTimeout(() => {
          setCommissionState("success");
        }, 6000);
      } else {
        throw new Error(
          result.message ?? "Commissioning failed — device not found.",
        );
      }
    } catch (e: any) {
      setCommissionState("error");
      setCommissionError(
        e.message?.includes("unreachable")
          ? "Matter server is offline. Ensure the hub (matter-server) is running."
          : (e.message ??
              "Commissioning failed. Check the pairing code and try again."),
      );
    }
  };

  /** Final step: create device record with matter_node_id */
  const handleComplete = async () => {
    setSaving(true);
    setSaveError("");
    try {
      const result = await dispatch(
        createDevice({
          name: deviceName,
          type: iconToType[selectedIcon] ?? "light",
          nickname: deviceNickname || undefined,
          room_id: selectedRoomId || undefined,
          matter_node_id: matterNodeId ?? undefined,
          icon: selectedIcon,
        }),
      ).unwrap();
      navigate(`/device/${result.id}`, { replace: true });
    } catch (e: any) {
      setSaveError(e.message ?? "Failed to add device.");
      setSaving(false);
    }
  };

  const getHeaderTitle = () => {
    if (step === 1) return "Add New Device";
    if (step === 2) return "Device Name";
    if (step === 3) return "Commission Device";
    return "Configure Device";
  };

  // ── Progress indicator ─────────────────────────────────────────────────────
  const ProgressDots = () => (
    <div className="flex gap-2 justify-center mb-2 mt-1">
      {[1, 2, 3, 4].map((i) => (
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
        {/* ── STEP 1: Choose pairing method ────────────────────────────────── */}
        {step === 1 && (
          <motion.div
            key="step1"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            className="px-6 pt-4"
          >
            <div className="text-center mb-5">
              <h2 className="app-section-title mb-1">Add New Device</h2>
              <p className="text-gray-500 text-sm">
                How would you like to add your device?
              </p>
            </div>

            {/* ── Primary: Matter Pairing Code ─────────────────────────────── */}
            <button
              id="pairing-code-option"
              onClick={() => handleNext()}
              className="w-full mb-4 bg-[#2e5bf0] rounded-[20px] p-5 soft-shadow flex items-center gap-4 tap-highlight-transparent text-left transition-transform active:scale-[0.98]"
            >
              <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center flex-shrink-0">
                <Hash size={26} strokeWidth={2} className="text-white" />
              </div>
              <div className="flex-1">
                <h3 className="text-white font-bold text-[1.0625rem] mb-0.5">
                  Matter Pairing Code
                </h3>
                <p className="text-blue-100 text-[0.8125rem] leading-snug">
                  Enter the 11-digit code from your device's box or label
                </p>
              </div>
              <div className="flex-col items-end gap-1 hidden sm:flex">
                <span className="text-[0.65rem] font-bold bg-white/25 text-white px-2 py-0.5 rounded-full uppercase tracking-wide">
                  Recommended
                </span>
              </div>
              <ChevronRight size={20} className="text-white/70 flex-shrink-0" />
            </button>

            <div className="flex items-center gap-3 mb-3">
              <div className="flex-1 h-px bg-gray-200" />
              <span className="text-gray-400 text-[0.75rem] font-medium">
                or other methods
              </span>
              <div className="flex-1 h-px bg-gray-200" />
            </div>

            {/* ── Secondary methods ──────────────────────────────────────────── */}
            <div className="space-y-2.5">
              {pairingOptions
                .filter((o) => o.id !== "manual")
                .map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => handleNext()}
                    className="w-full bg-white rounded-2xl px-4 py-3.5 soft-shadow border border-gray-100 flex items-center gap-4 hover:border-blue-200 transition-colors tap-highlight-transparent text-left"
                  >
                    <div className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center flex-shrink-0 text-gray-500">
                      <opt.icon size={20} strokeWidth={2} />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-[0.9375rem] font-semibold text-gray-800">
                        {opt.title}
                      </h3>
                      <p className="text-[0.8125rem] text-gray-400 leading-snug">
                        {opt.subtitle}
                      </p>
                    </div>
                    <ChevronRight
                      size={18}
                      className="text-gray-300 flex-shrink-0"
                    />
                  </button>
                ))}
            </div>

            <p className="text-center text-gray-400 text-[0.75rem] mt-5">
              All methods require the Matter pairing code in the next step
            </p>
          </motion.div>
        )}

        {/* ── STEP 2: Name the device ──────────────────────────────────────── */}
        {step === 2 && (
          <motion.div
            key="step2"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            className="px-6 pt-4"
          >
            <div className="text-center mb-5">
              <h2 className="app-section-title mb-1">Name Your Device</h2>
              <p className="text-gray-500 text-sm">
                Give it a memorable name before commissioning
              </p>
            </div>
            <div className="bg-white rounded-[24px] p-6 soft-shadow border border-gray-100">
              <div className="mb-5">
                <label className="block text-gray-600 font-medium text-[0.9375rem] mb-2 pl-1">
                  Device Name <span className="text-red-400">*</span>
                </label>
                <input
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
              disabled={!deviceName}
              onClick={handleNext}
              className="mt-6 w-full bg-[#2e5bf0] disabled:bg-blue-300 text-white font-medium py-[15px] rounded-[18px] shadow-[0_8px_24px_rgba(46,91,240,0.3)] transition-all tap-highlight-transparent"
              style={{ fontSize: "var(--fs-item-title)" }}
            >
              Continue to Commissioning
            </button>
          </motion.div>
        )}

        {/* ── STEP 3: Matter commissioning ─────────────────────────────────── */}
        {step === 3 && (
          <motion.div
            key="step3"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            className="px-6 pt-4"
          >
            {/* ── Commissioning success state ── */}
            {commissionState === "success" ? (
              <div className="flex flex-col items-center pt-10 text-center">
                <div className="w-24 h-24 rounded-full bg-emerald-100 flex items-center justify-center mb-6">
                  <CheckCircle2
                    size={48}
                    className="text-emerald-500"
                    strokeWidth={1.5}
                  />
                </div>
                <h2 className="text-[1.5rem] font-bold text-gray-900 mb-2">
                  Device Commissioned!
                </h2>
                <p className="text-gray-500 text-[0.9375rem] mb-1">
                  Successfully connected to Matter network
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
                  Continue to Configuration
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
                      Check the label on your light's box or the sticker on the
                      device itself. It's an 11-digit number (e.g.{" "}
                      <span className="font-mono font-bold">20202021070</span>).
                    </p>
                  </div>
                </div>

                <div className="bg-white rounded-[24px] p-6 soft-shadow border border-gray-100">
                  <h2 className="app-section-title mb-5">
                    Enter Matter Pairing Code
                  </h2>

                  {/* Pairing code input */}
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

                  {/* Error message */}
                  <AnimatePresence>
                    {commissionState === "error" && commissionError && (
                      <motion.div
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        className="flex items-start gap-2 bg-red-50 border border-red-200 rounded-xl px-4 py-3 mt-3"
                      >
                        <AlertCircle
                          size={16}
                          className="text-red-500 mt-0.5 shrink-0"
                        />
                        <p className="text-red-600 text-[0.8125rem] font-medium">
                          {commissionError}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Device name summary */}
                <div className="mt-4 flex items-center gap-3 bg-white rounded-2xl px-4 py-3 soft-shadow border border-gray-100">
                  <Lightbulb size={18} className="text-[#2e5bf0] shrink-0" />
                  <div>
                    <p className="text-[0.8125rem] text-gray-400 font-medium">
                      Commissioning as
                    </p>
                    <p className="text-gray-900 font-semibold text-[0.9375rem]">
                      {deviceName}
                    </p>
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
                      Probing clusters...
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
                    Success! Identifying device features…
                  </p>
                )}
              </>
            )}
          </motion.div>
        )}

        {/* ── STEP 4: Icon + room ──────────────────────────────────────────── */}
        {step === 4 && (
          <motion.div
            key="step4"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            className="px-6 pt-4 pb-20"
          >
            <div className="text-center mb-5">
              <h2 className="app-section-title mb-1">Configure Device</h2>
              <p className="text-gray-500 text-sm">
                Choose an icon and assign to a room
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

            {/* Device Icon */}
            <div className="bg-white rounded-[24px] p-6 soft-shadow border border-gray-100 mb-5">
              <h3 className="app-section-title mb-4">Device Icon</h3>
              <div className="grid grid-cols-4 gap-3">
                {deviceIcons.map((icon) => (
                  <button
                    key={icon.id}
                    onClick={() => setSelectedIcon(icon.id)}
                    className={`flex flex-col items-center justify-center p-3 rounded-2xl border transition-all ${
                      selectedIcon === icon.id
                        ? "border-[#2e5bf0] bg-blue-50 text-[#2e5bf0] shadow-sm"
                        : "border-gray-200 text-gray-600 hover:bg-gray-50"
                    }`}
                  >
                    <icon.icon
                      size={26}
                      strokeWidth={selectedIcon === icon.id ? 2.5 : 2}
                      className="mb-2"
                    />
                    <span className="text-[0.75rem] font-medium">
                      {icon.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Assign to Room */}
            <div className="bg-white rounded-[24px] p-6 soft-shadow border border-gray-100">
              <h3 className="app-section-title mb-4">Assign to Room</h3>
              {rooms.length === 0 ? (
                <p className="text-gray-400 text-sm text-center py-4">
                  No rooms yet — create one first.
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
