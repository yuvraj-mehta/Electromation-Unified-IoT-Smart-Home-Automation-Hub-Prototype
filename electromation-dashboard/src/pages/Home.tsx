import {
  Search,
  Lightbulb,
  Tv,
  Settings2,
  Lock,
  Navigation2,
  Camera,
  PowerSquare,
  Fan as FanIcon,
  Wifi,
  X,
  Plus,
  Loader2,
  Activity,
} from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useSelector, useDispatch } from "react-redux";
import type { AppDispatch, RootState } from "../store/store";
import { setFeatureValue } from "../store/deviceApiSlice";
import type { Device } from "../api/types";
import { getFeature, isPowerOn } from "../api/types";
import { userApi } from "../api/user.api";
import { useEffect, useState, useMemo } from "react";

const typeIconMap: Record<string, React.ElementType> = {
  light: Lightbulb,
  fan: FanIcon,
  tv: Tv,
  router: Wifi,
  curtains: Settings2,
  lock: Lock,
  sprinkler: Navigation2,
  cctv: Camera,
  switches: PowerSquare,
  sensor: Activity,
};

export default function Home() {
  const dispatch = useDispatch<AppDispatch>();
  const location = useLocation();
  const targetRoom = location.state?.targetRoom as string | undefined;

  // ── Server-wired data ──────────────────────────────────────────────
  const user = useSelector((s: RootState) => s.auth.user);
  const devicesMap = useSelector((s: RootState) => s.deviceApi.devices);
  const devices = useMemo(() => Object.values(devicesMap), [devicesMap]);
  const rooms = useSelector((s: RootState) => s.rooms.rooms);
  const apiLoading = useSelector((s: RootState) => s.deviceApi.loading);

  // ── Tab state ──────────────────────────────────────────────────────
  const [activeTab, setActiveTab] = useState(
    targetRoom || "All",
  );
  const [searchQuery, setSearchQuery] = useState("");
  const profilePictureKey = user?.profile_picture ?? null;
  const [profilePicture, setProfilePicture] = useState<{ key: string; url: string | null } | null>(null);
  const [pendingToggles, setPendingToggles] = useState<Record<string, boolean>>({});

  useEffect(() => {
    let active = true;
    let objectUrl: string | null = null;

    if (!profilePictureKey) return undefined;

    userApi.getPictureObjectUrl()
      .then((url) => {
        if (!active) {
          if (url) URL.revokeObjectURL(url);
          return;
        }
        objectUrl = url;
        setProfilePicture({ key: profilePictureKey, url });
      })
      .catch(() => {
        if (active) setProfilePicture({ key: profilePictureKey, url: null });
      });

    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [profilePictureKey]);

  // Update active tab when rooms load
  const currentTab = activeTab || "All";
  const hasUnassignedDevices = devices.some((d) => !d.room_id);

  const runningCount = devices.filter((d) => isPowerOn(d)).length;

  const q = searchQuery.trim().toLowerCase();
  const displayedDevices = q
    ? devices.filter(
        (d) =>
          d.name.toLowerCase().includes(q) ||
          (d.brand ?? "").toLowerCase().includes(q) ||
          d.type.toLowerCase().includes(q),
      )
    : currentTab === "All"
      ? devices
      : currentTab === "Unassigned"
        ? devices.filter((d) => !d.room_id)
        : devices.filter((d) => {
            const room = rooms.find((r) => r.id === d.room_id);
            return room?.name === currentTab;
          });

  const isSearching = q.length > 0;

  // ── Power toggle via server ────────────────────────────────────────
  const handlePowerToggle = async (e: React.MouseEvent, dev: Device) => {
    e.preventDefault();
    e.stopPropagation();

    if (pendingToggles[dev.id]) return;

    const powerFeature = getFeature(dev, "power");
    if (!powerFeature) return;

    const newValue = powerFeature.current_value === "ON" ? "OFF" : "ON";
    
    setPendingToggles((prev) => ({ ...prev, [dev.id]: true }));
    try {
      await dispatch(
        setFeatureValue({
          deviceId: dev.id,
          featureId: powerFeature.id,
          value: newValue,
        }),
      ).unwrap();
    } catch (err: any) {
      console.error("Failed to toggle device:", err);
      // Optional: add a toast notification here if desired
    } finally {
      setPendingToggles((prev) => ({ ...prev, [dev.id]: false }));
    }
  };

  // ── Avatar initials ────────────────────────────────────────────────
  const initials = user
    ? ((user.firstname?.[0] || "") + (user.lastname?.[0] || "")).toUpperCase() || "?"
    : "?";
  const displayName = user?.firstname || "there";
  const profilePictureUrl = profilePicture?.key === profilePictureKey ? profilePicture.url : null;

  return (
    <div className="flex flex-col min-h-screen animate-in fade-in duration-300 pb-32 md:pb-8">
      {/* ── Header ─────────────────────────────────────────────────────── */}
      <div className="bg-[#2e5bf0] pt-14 md:pt-8 rounded-b-[24px] px-6 md:px-10 pb-8 text-white relative shadow-md z-10">
        <div className="flex justify-between items-start mb-6 max-w-4xl md:mx-auto">
          <div>
            <p className="text-blue-100 text-[0.8125rem] font-medium mb-1">
              {new Date().toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              })}
            </p>
            <h1 className="text-[1.75rem] md:text-[2rem] font-bold tracking-tight leading-tight">
              Hi, {displayName} 👋
            </h1>
            <div className="flex items-center gap-2 mt-1">
              <div className="w-2 h-2 bg-green-400 rounded-full" />
              <span className="text-blue-50 text-[0.8125rem] font-medium">
                {runningCount} devices running
              </span>
            </div>
          </div>
          <Link to="/profile">
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="w-12 h-12 bg-white rounded-full overflow-hidden border-2 border-white/20 relative cursor-pointer"
            >
              {profilePictureUrl ? (
                <img
                  src={profilePictureUrl}
                  alt="Profile"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-[#93c5fd] flex items-center justify-center text-blue-800 font-bold text-sm">
                  {initials}
                </div>
              )}
              <div className="absolute top-0 right-0 w-3.5 h-3.5 bg-green-400 border-2 border-[#2e5bf0] rounded-full" />
            </motion.div>
          </Link>
        </div>

        {/* Search bar */}
        <div className="bg-white rounded-xl px-4 py-3 flex items-center gap-3 shadow-[0_4px_16px_rgba(0,0,0,0.1)] max-w-4xl md:mx-auto">
          <Search size={20} className="text-gray-400 stroke-2 flex-shrink-0" />
          <input
            id="home-search"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search device, room, type..."
            className="flex-1 bg-transparent border-none focus:outline-none text-gray-900 placeholder-gray-400 text-[0.9375rem] font-medium"
          />
          <AnimatePresence>
            {isSearching && (
              <motion.button
                initial={{ opacity: 0, scale: 0.7 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.7 }}
                onClick={() => setSearchQuery("")}
                className="p-1 rounded-full bg-gray-100 hover:bg-gray-200 transition-colors flex-shrink-0"
              >
                <X size={14} className="text-gray-500" />
              </motion.button>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* ── Room Tabs — hidden while searching ──────────────────────────── */}
      <AnimatePresence>
        {!isSearching && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="flex overflow-x-auto hide-scrollbar px-6 md:px-10 pt-6 pb-2 gap-6 items-center border-b border-gray-200 max-w-4xl md:mx-auto md:w-full">
              {[
                { id: "all", name: "All" },
                ...rooms,
                ...(hasUnassignedDevices ? [{ id: "unassigned", name: "Unassigned" }] : []),
              ].map((room) => (
                <button
                  key={room.id}
                  onClick={() => setActiveTab(room.name)}
                  className={`whitespace-nowrap pb-3 text-[0.9375rem] font-semibold tracking-wide relative transition-colors ${room.name === currentTab ? "text-blue-600" : "text-gray-500 hover:text-gray-800"}`}
                >
                  {room.name}
                  {room.name === currentTab && (
                    <motion.div
                      layoutId="tab-indicator"
                      className="absolute bottom-0 left-0 w-full h-[3px] bg-blue-600 rounded-t-lg"
                    />
                  )}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Search context label ─────────────────────────────────────────── */}
      {isSearching && (
        <div className="px-6 md:px-10 pt-5 pb-1 max-w-4xl md:mx-auto md:w-full">
          <p className="text-[0.8125rem] font-medium text-gray-500">
            {displayedDevices.length === 0
              ? "No results"
              : `${displayedDevices.length} result${displayedDevices.length !== 1 ? "s" : ""}`}{" "}
            for{" "}
            <span className="text-[#2e5bf0] font-semibold">
              "{searchQuery}"
            </span>
          </p>
        </div>
      )}

      {/* ── Loading state ─────────────────────────────────────────────── */}
      {apiLoading && (
        <div className="flex justify-center pt-20">
          <Loader2 size={32} className="animate-spin text-[#2e5bf0]" />
        </div>
      )}

      {/* ── Device Grid ──────────────────────────────────────────────────── */}
      {!apiLoading && (
        <div className="px-6 md:px-10 pt-4 flex-1 max-w-4xl md:mx-auto md:w-full">
          {displayedDevices.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-gray-400">
              <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-4">
                <Search size={24} className="text-gray-300" />
              </div>
              <p className="text-[0.9375rem] font-semibold text-gray-500">
                {isSearching
                  ? `No devices match "${searchQuery}"`
                  : "No devices in this room"}
              </p>
              <p className="text-[0.8125rem] mt-1 text-gray-400">
                {isSearching
                  ? "Try searching by name, brand, or type"
                  : "Tap + to add your first device"}
              </p>
              {!isSearching && (
                <Link
                  to="/add/device"
                  className="mt-5 flex items-center gap-2 px-5 py-2.5 bg-[#2e5bf0] text-white rounded-full text-sm font-medium shadow hover:bg-blue-700 transition-colors"
                >
                  <Plus size={16} /> Add Device
                </Link>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              <AnimatePresence mode="popLayout">
                {displayedDevices.map((dev, i) => {
                  const Icon = typeIconMap[dev.type] ?? Lightbulb;
                  const isOn = dev.is_online ? isPowerOn(dev) : false;
                  const room = rooms.find((r) => r.id === dev.room_id);

                  return (
                    <motion.div
                      key={dev.id}
                      layout
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      transition={{
                        delay: isSearching ? 0 : i * 0.05,
                        duration: 0.25,
                      }}
                    >
                      <Link
                        to={`/device/${dev.id}`}
                        className="block outline-none"
                      >
                        <motion.div
                          whileHover={{
                            scale: 1.04,
                            boxShadow: isOn
                              ? "0 12px 28px rgba(46,91,240,0.35)"
                              : "0 8px 24px rgba(0,0,0,0.06)",
                          }}
                          whileTap={{ scale: 0.96 }}
                          className={`rounded-[24px] p-5 border shadow-[0_4px_20px_rgba(0,0,0,0.04)] hover:-translate-y-0.5 hover:shadow-[0_8px_30px_rgba(0,0,0,0.08)] flex flex-col justify-between aspect-[4/5] transition-all duration-300 ${isOn ? "bg-[#2e5bf0] border-[#2e5bf0] text-white shadow-[0_8px_24px_rgba(46,91,240,0.4)]" : "bg-white border-white text-gray-900"}`}
                        >
                          <div className="flex justify-between items-start">
                            <Icon
                              size={26}
                              strokeWidth={2}
                              className={isOn ? "text-white" : "text-gray-600"}
                            />
                            {dev.is_online === 0 ? null : (getFeature(dev, "temperature") || getFeature(dev, "motion") || getFeature(dev, "humidity")) ? (
                              <div className="flex flex-col items-end gap-0.5">
                                {getFeature(dev, "temperature") && (
                                  <span className="text-sm font-bold block leading-tight">
                                    {getFeature(dev, "temperature")?.current_value}°C
                                  </span>
                                )}
                                {getFeature(dev, "humidity") && (
                                  <span className="text-xs font-semibold block leading-tight opacity-80">
                                    {getFeature(dev, "humidity")?.current_value}%
                                  </span>
                                )}
                                {getFeature(dev, "motion") && (
                                  <span className="text-xs font-semibold block text-blue-300 uppercase tracking-wider">
                                    {getFeature(dev, "motion")?.current_value === "ON"
                                      ? "Occupied"
                                      : "Clear"}
                                  </span>
                                )}
                              </div>
                            ) : getFeature(dev, "power") ? (
                              <motion.button
                                onClick={(e) => handlePowerToggle(e, dev)}
                                whileTap={pendingToggles[dev.id] ? undefined : { scale: 0.9 }}
                                className={`w-11 h-6 rounded-full p-1 flex items-center transition-colors ${pendingToggles[dev.id] ? "bg-gray-300 cursor-wait opacity-70" : isOn ? "bg-blue-400/50" : "bg-gray-200 shadow-inner"}`}
                                disabled={pendingToggles[dev.id]}
                              >
                                <motion.div
                                  layout
                                  initial={false}
                                  animate={{ x: isOn && !pendingToggles[dev.id] ? 20 : 0 }}
                                  transition={{
                                    type: "spring",
                                    stiffness: 500,
                                    damping: 30,
                                  }}
                                  className="w-4 h-4 rounded-full bg-white shadow-sm flex items-center justify-center"
                                >
                                  {pendingToggles[dev.id] && (
                                    <Loader2 className="w-3 h-3 text-gray-500 animate-spin" />
                                  )}
                                </motion.div>
                              </motion.button>
                            ) : null}
                          </div>
                          <div className="mt-8">
                            <h3
                              className={`font-semibold text-base mb-0.5 ${isOn ? "text-white" : "text-gray-900"}`}
                            >
                              {dev.name}
                            </h3>
                            <p
                              className={`text-[0.75rem] font-medium ${isOn ? "text-blue-100" : "text-gray-400"}`}
                            >
                              {dev.brand}
                            </p>
                            <div className="flex items-center gap-1.5 mt-2">
                              <span className={`w-1.5 h-1.5 rounded-full ${dev.is_online ? (isOn ? 'bg-blue-200' : 'bg-green-400') : 'bg-red-500'}`} />
                              <span className={`text-[0.625rem] font-bold uppercase tracking-wider ${isOn ? "text-blue-100" : (dev.is_online ? "text-green-500" : "text-red-500")}`}>
                                {dev.is_online ? "Online" : "Offline"}
                              </span>
                            </div>
                            {/* Room badge when searching */}
                            {isSearching && (
                              <span className={`inline-block mt-2 text-[0.625rem] font-semibold px-2 py-0.5 rounded-full ${isOn ? "bg-white/20 text-white/85" : "bg-gray-100 text-gray-500 border border-gray-200"}`}>
                                {room ? room.name : "Unassigned"}
                              </span>
                            )}
                          </div>
                        </motion.div>
                      </Link>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
