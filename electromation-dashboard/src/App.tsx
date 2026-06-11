import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import type { AppDispatch, RootState } from './store/store';
import { wsClient } from './api/websocket';
import { wsUpdateDevice, wsUpdateFeature, setWsConnected, fetchDevices, removeDevice } from './store/deviceApiSlice';
import { addNotification } from './store/notificationSlice';
import { fetchRooms } from './store/roomSlice';
import { fetchSchedules, scheduleFired } from './store/automationSlice';
import type { WsEvent } from './api/types';

// Layouts
import MainLayout from './layouts/MainLayout';

// Pages
import Login from './pages/Login';
import Signup from './pages/Signup';
import Home from './pages/Home';
import Notifications from './pages/Notifications';

// Settings (with "Settings" blue header)
import Settings from './pages/Settings';
import SettingsSubLayout from './pages/settings/SettingsLayout';
import CloudSettings from './pages/settings/CloudSettings';
import SubscriptionSettings from './pages/settings/SubscriptionSettings';
import DeviceSystem from './pages/settings/DeviceSystem';
import NotificationHealth from './pages/settings/NotificationHealth';

// Profile (with "Hi, Yuvraj" header — accessed from avatar click)
import ProfileLayout from './pages/profile/ProfileLayout';
import ProfileIndex from './pages/profile/ProfileIndex';
import ProfileDetails from './pages/profile/ProfileDetails';
import SecondaryEmails from './pages/profile/SecondaryEmails';
import ChangePassword from './pages/profile/ChangePassword';
import SecuritySettings from './pages/profile/SecuritySettings';

// Devices
import Statistics from './pages/devices/Statistics';
import DeviceRouter from './pages/devices/DeviceRouter';

// Add Workflows
import AddIndex from './pages/add/AddIndex';
import AddDevice from './pages/add/AddDevice';
import RoomManager from './pages/add/RoomManager';
import AddRoom from './pages/add/AddRoom';

// 404
import NotFound from './pages/NotFound';

// Automations
import Automations from './pages/Automations';

export default function App() {
  const dispatch       = useDispatch<AppDispatch>();
  // Use the server-wired auth state
  const isAuthenticated = useSelector((s: RootState) => s.auth.isAuthenticated);

  // ── On mount: connect WS and load initial data if already logged in ──────
  useEffect(() => {
    if (isAuthenticated) {
      wsClient.connect();
      dispatch(fetchDevices());
      dispatch(fetchRooms());
      dispatch(fetchSchedules());
    }
  }, [isAuthenticated, dispatch]);

  // ── Forward WS DEVICE_STATE_CHANGED events into the Redux store ──────────
  useEffect(() => {
    const unsub = wsClient.addListener((event: WsEvent) => {
      if (event.type === 'CONNECTED') {
        dispatch(setWsConnected(true));
      } else if (event.type === 'ERROR') {
        dispatch(setWsConnected(false));
      } else if (event.type === 'DEVICE_STATE_CHANGED' && event.deviceId && event.features) {
        dispatch(wsUpdateDevice({ deviceId: event.deviceId, features: event.features }));
      } else if (event.type === 'DEVICE_FEATURE_UPDATED' && event.deviceId && event.featureId && event.value !== undefined && event.last_updated !== undefined) {
        dispatch(wsUpdateFeature({ 
          deviceId: event.deviceId, 
          featureId: event.featureId, 
          value: event.value, 
          last_updated: event.last_updated 
        }));
      } else if (event.type === 'DEVICE_DELETED' && event.deviceId) {
        dispatch(removeDevice(event.deviceId));
      } else if (event.type === 'NEW_NOTIFICATION' && event.notification) {
        dispatch(addNotification(event.notification));
      } else if (event.type === 'SCHEDULE_FIRED' && event.scheduleId && event.last_fired_at) {
        dispatch(scheduleFired({ scheduleId: event.scheduleId, last_fired_at: event.last_fired_at, deleted: event.deleted }));
      }
    });
    return unsub;
  }, [dispatch]);

  return (
    <BrowserRouter>
      <Routes>
        {/* Auth Routes */}
        <Route path="/login"  element={isAuthenticated ? <Navigate to="/" replace /> : <Login />} />
        <Route path="/signup" element={isAuthenticated ? <Navigate to="/" replace /> : <Signup />} />

        {/* Public Routes with MainLayout (Sidebar visible) */}
        <Route element={<MainLayout />}>
        </Route>

        {/* Protected Dashboard Routes with Bottom Nav */}
        <Route element={isAuthenticated ? <MainLayout /> : <Navigate to="/login" replace />}>
          <Route path="/" element={<Home />} />
          <Route path="/notifications" element={<Notifications />} />
          {/* ... remaining routes ... */}

          {/* ── SETTINGS (blue "Settings" header) ─────────────────────── */}
          <Route path="/settings" element={<Settings />} />
          <Route path="/settings" element={<SettingsSubLayout />}>
            <Route path="account" element={<Navigate to="/profile" replace />} />
            <Route path="cloud"        element={<CloudSettings />} />
            <Route path="subscription" element={<SubscriptionSettings />} />
            <Route path="device"       element={<DeviceSystem />} />
            <Route path="notifications" element={<NotificationHealth />} />
          </Route>

          {/* ── PROFILE (blue "Hi, [name]" header — avatar click) ──────── */}
          <Route path="/profile" element={<ProfileLayout />}>
            <Route index         element={<ProfileIndex />} />
            <Route path="details"  element={<ProfileDetails />} />
            <Route path="emails"   element={<SecondaryEmails />} />
            <Route path="password" element={<ChangePassword />} />
            <Route path="security" element={<SecuritySettings />} />
          </Route>

          {/* Add Workflow */}
          <Route path="/add"          element={<AddIndex />} />
          <Route path="/add/device"   element={<AddDevice />} />
          <Route path="/add/room"     element={<RoomManager />} />
          <Route path="/add/room-new" element={<AddRoom />} />

          {/* Device routes — instance-based via DeviceRouter */}
          <Route path="/device/statistics" element={<Statistics />} />
          <Route path="/device/:deviceId"  element={<DeviceRouter />} />
          <Route path="/device"            element={<Navigate to="/" replace />} />

          {/* Automations */}
          <Route path="/automations" element={<Automations />} />
        </Route>

        {/* Catch-all — proper 404 */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}
