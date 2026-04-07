import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";

export interface NotificationItem {
  id: string;
  title: string;
  desc: string;
  time: string;
  icon:
    | "camera"
    | "lock"
    | "download"
    | "zap"
    | "wifi"
    | "fan"
    | "lightbulb"
    | "droplets";
  color: string;
  bg: string;
  isRead: boolean;
  category: "security" | "device" | "system" | "energy";
}

export interface DeviceData {
  id: string;
  type:
    | "light"
    | "fan"
    | "tv"
    | "router"
    | "curtains"
    | "lock"
    | "sprinkler"
    | "cctv"
    | "switches";
  name: string;
  room: string;
  brand: string;
  isOn: boolean;
  value: number;
  isAuto?: boolean;
  isLocked?: boolean;
  activeTab?: "live" | "recordings";
  isRecording?: boolean;
  isManual?: boolean;
  children?: {
    id: number;
    name: string;
    isOn: boolean;
    isScheduled: boolean;
  }[];
}

export interface AppState {
  devices: Record<string, DeviceData>;
  notifications: NotificationItem[];
  statistics: number[];
  mqttConnected: boolean;
  isAuthenticated: boolean;
}

const mockNotifications: NotificationItem[] = [
  {
    id: "n1",
    title: "Motion Detected",
    desc: "Front Door Camera detected motion at the entrance. Tap to review the live feed.",
    time: "6m ago",
    icon: "camera",
    color: "text-orange-500",
    bg: "bg-orange-100",
    isRead: false,
    category: "security",
  },
  {
    id: "n2",
    title: "Front Door Unlocked",
    desc: "Front Door Lock was unlocked remotely by Yuvraj at 11:42 PM.",
    time: "16m ago",
    icon: "lock",
    color: "text-yellow-600",
    bg: "bg-yellow-100",
    isRead: false,
    category: "security",
  },
  {
    id: "n3",
    title: "Firmware Update Available",
    desc: "Smart Thermostat has a new firmware version v2.4.1 ready to install.",
    time: "1h ago",
    icon: "download",
    color: "text-blue-500",
    bg: "bg-blue-100",
    isRead: false,
    category: "system",
  },
  {
    id: "n4",
    title: "High Energy Usage",
    desc: "Your home consumed 4.2 kWh in the last hour — 30% above your daily average.",
    time: "2h ago",
    icon: "zap",
    color: "text-red-500",
    bg: "bg-red-100",
    isRead: true,
    category: "energy",
  },
  {
    id: "n5",
    title: "Wi-Fi Router Offline",
    desc: "TP-Link Router went offline for 3 minutes and reconnected automatically.",
    time: "3h ago",
    icon: "wifi",
    color: "text-purple-500",
    bg: "bg-purple-100",
    isRead: true,
    category: "device",
  },
  {
    id: "n6",
    title: "Ceiling Fan Scheduled",
    desc: "Dining Room Ceiling Fan is scheduled to turn off at 11:00 PM tonight.",
    time: "4h ago",
    icon: "fan",
    color: "text-teal-500",
    bg: "bg-teal-100",
    isRead: true,
    category: "device",
  },
  {
    id: "n7",
    title: "Garden Sprinkler Active",
    desc: "Auto-schedule activated the garden sprinkler. Estimated 20 min run time.",
    time: "5h ago",
    icon: "droplets",
    color: "text-cyan-500",
    bg: "bg-cyan-100",
    isRead: true,
    category: "device",
  },
  {
    id: "n8",
    title: "Lights Turned Off",
    desc: "All Living Room lights were turned off automatically at midnight.",
    time: "Yesterday",
    icon: "lightbulb",
    color: "text-amber-500",
    bg: "bg-amber-100",
    isRead: true,
    category: "device",
  },
];

const initialState: AppState = {
  devices: {
    // ── Living Room ──────────────────────────────────────
    "light-living-1": {
      id: "light-living-1",
      type: "light",
      name: "Ceiling Light",
      room: "Living Room",
      brand: "Philips Hue",
      isOn: true,
      value: 75,
    },
    "light-living-2": {
      id: "light-living-2",
      type: "light",
      name: "Floor Lamp",
      room: "Living Room",
      brand: "IKEA Tradfri",
      isOn: false,
      value: 40,
    },
    "tv-living-1": {
      id: "tv-living-1",
      type: "tv",
      name: "Smart TV",
      room: "Living Room",
      brand: "Panasonic",
      isOn: true,
      value: 50,
    },
    "curtains-living-1": {
      id: "curtains-living-1",
      type: "curtains",
      name: "Living Curtains",
      room: "Living Room",
      brand: "Smart Engine",
      isOn: true,
      value: 40,
      isAuto: false,
    },
    "router-1": {
      id: "router-1",
      type: "router",
      name: "Wi-Fi Router",
      room: "Living Room",
      brand: "TP-Link",
      isOn: true,
      value: 100,
    },

    // ── Kitchen ──────────────────────────────────────────
    "light-kitchen-1": {
      id: "light-kitchen-1",
      type: "light",
      name: "Kitchen Light",
      room: "Kitchen",
      brand: "Philips Hue",
      isOn: true,
      value: 90,
    },
    "switches-kitchen-1": {
      id: "switches-kitchen-1",
      type: "switches",
      name: "Kitchen Switches",
      room: "Kitchen",
      brand: "Smart Plug",
      isOn: true,
      value: 100,
      children: [
        { id: 1, name: "Switch of TV", isOn: true, isScheduled: true },
        { id: 2, name: "Switch of Fan", isOn: false, isScheduled: true },
        { id: 3, name: "Switch of Lamp", isOn: true, isScheduled: false },
        { id: 4, name: "Smart Plug 1", isOn: false, isScheduled: true },
        { id: 5, name: "Smart Plug 2", isOn: true, isScheduled: false },
        { id: 6, name: "Coffee Maker", isOn: false, isScheduled: true },
      ],
    },

    // ── Drawing Room ─────────────────────────────────────
    "cctv-front-1": {
      id: "cctv-front-1",
      type: "cctv",
      name: "Front Camera",
      room: "Drawing Room",
      brand: "Security 360°",
      isOn: true,
      value: 100,
      activeTab: "live",
      isRecording: true,
    },
    "sprinkler-garden-1": {
      id: "sprinkler-garden-1",
      type: "sprinkler",
      name: "Garden Sprinkler",
      room: "Drawing Room",
      brand: "Orbit",
      isOn: false,
      value: 0,
      isManual: false,
      isAuto: true,
    },
    "lock-front-1": {
      id: "lock-front-1",
      type: "lock",
      name: "Front Door Lock",
      room: "Drawing Room",
      brand: "August",
      isOn: true,
      value: 0,
      isLocked: true,
    },

    // ── Dining Room ──────────────────────────────────────
    "light-dining-1": {
      id: "light-dining-1",
      type: "light",
      name: "Dining Light",
      room: "Dining Room",
      brand: "Philips Hue",
      isOn: true,
      value: 80,
    },
    "curtains-dining-1": {
      id: "curtains-dining-1",
      type: "curtains",
      name: "Dining Curtains",
      room: "Dining Room",
      brand: "Smart Engine",
      isOn: false,
      value: 20,
      isAuto: true,
    },
    "fan-dining-1": {
      id: "fan-dining-1",
      type: "fan",
      name: "Ceiling Fan",
      room: "Dining Room",
      brand: "Havells",
      isOn: true,
      value: 60,
    },
  },
  notifications: mockNotifications,
  statistics: [40, 60, 100, 45, 75, 30, 60, 40],
  mqttConnected: false,
  // ↓ Restored from localStorage so auth survives page refresh
  isAuthenticated: localStorage.getItem("elec_auth") === "true",
};

// Singleton guard — ensures only one MQTT simulation timer runs, ever.
let _mqttSimulationStarted = false;

export const initiateMQTTSimulation = createAsyncThunk(
  "devices/simulateMQTT",
  async (_, { dispatch }) => {
    if (_mqttSimulationStarted) return;
    _mqttSimulationStarted = true;
    dispatch(setMQTTStatus(true));
    setInterval(() => {
      dispatch(fluctuateStatistics());
    }, 3000);
  },
);

export const appSlice = createSlice({
  name: "app",
  initialState,
  reducers: {
    togglePower: (state, action: PayloadAction<string>) => {
      const dev = state.devices[action.payload];
      if (dev) dev.isOn = !dev.isOn;
    },
    setValue: (state, action: PayloadAction<{ id: string; val: number }>) => {
      const dev = state.devices[action.payload.id];
      if (dev) dev.value = action.payload.val;
    },
    setDeviceTrait: (
      state,
      action: PayloadAction<{ id: string; trait: keyof DeviceData; val: any }>,
    ) => {
      const dev = state.devices[action.payload.id];
      if (dev) {
        // @ts-ignore - dynamic assignment
        dev[action.payload.trait] = action.payload.val;
      }
    },
    setMQTTStatus: (state, action: PayloadAction<boolean>) => {
      state.mqttConnected = action.payload;
    },
    setAuthentication: (state, action: PayloadAction<boolean>) => {
      state.isAuthenticated = action.payload;
      // Persist across page refresh
      if (action.payload) {
        localStorage.setItem("elec_auth", "true");
      } else {
        localStorage.removeItem("elec_auth");
      }
    },
    fluctuateStatistics: (state) => {
      state.statistics = state.statistics.map((val) => {
        const volatility = Math.floor(Math.random() * 5) - 2;
        return Math.max(10, Math.min(100, val + volatility));
      });
    },
    markNotificationRead: (state, action: PayloadAction<string>) => {
      const n = state.notifications.find((n) => n.id === action.payload);
      if (n) n.isRead = true;
    },
    markAllNotificationsRead: (state) => {
      state.notifications.forEach((n) => {
        n.isRead = true;
      });
    },
    deleteNotification: (state, action: PayloadAction<string>) => {
      state.notifications = state.notifications.filter(
        (n) => n.id !== action.payload,
      );
    },
    clearAllNotifications: (state) => {
      state.notifications = [];
    },
  },
});

export const {
  togglePower,
  setValue,
  setDeviceTrait,
  setMQTTStatus,
  setAuthentication,
  fluctuateStatistics,
  markNotificationRead,
  markAllNotificationsRead,
  deleteNotification,
  clearAllNotifications,
} = appSlice.actions;
export default appSlice.reducer;
