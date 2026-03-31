import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { initiateMQTTSimulation } from './store/deviceSlice';
import type { AppDispatch, RootState } from './store/store';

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

// Profile (with "Hi, David" header — accessed from avatar click)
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

export default function App() {
  const dispatch = useDispatch<AppDispatch>();
  const isAuthenticated = useSelector((state: RootState) => state.app.isAuthenticated);

  useEffect(() => {
    dispatch(initiateMQTTSimulation());
  }, [dispatch]);

  return (
    <BrowserRouter>
      <Routes>
        {/* Auth Routes */}
        <Route path="/login" element={isAuthenticated ? <Navigate to="/" replace /> : <Login />} />
        <Route path="/signup" element={isAuthenticated ? <Navigate to="/" replace /> : <Signup />} />

        {/* Dashboard Routes with Bottom Nav */}
        <Route element={isAuthenticated ? <MainLayout /> : <Navigate to="/login" replace />}>
          <Route path="/" element={<Home />} />
          <Route path="/notifications" element={<Notifications />} />

          {/* ── SETTINGS (blue "Settings" header) ─────────────────────── */}
          {/* Main Settings list page */}
          <Route path="/settings" element={<Settings />} />

          {/* Settings sub-pages share the "Settings" sub-layout */}
          <Route path="/settings" element={<SettingsSubLayout />}>
            <Route path="account" element={<Navigate to="/profile" replace />} />
            <Route path="cloud" element={<CloudSettings />} />
            <Route path="subscription" element={<SubscriptionSettings />} />
            <Route path="device" element={<DeviceSystem />} />
            <Route path="notifications" element={<NotificationHealth />} />
          </Route>

          {/* ── PROFILE (blue "Hi, David" header — avatar click) ──────── */}
          <Route path="/profile" element={<ProfileLayout />}>
            <Route index element={<ProfileIndex />} />
            <Route path="details" element={<ProfileDetails />} />
            <Route path="emails" element={<SecondaryEmails />} />
            <Route path="password" element={<ChangePassword />} />
            <Route path="security" element={<SecuritySettings />} />
          </Route>

          {/* Add Workflow */}
          <Route path="/add" element={<AddIndex />} />
          <Route path="/add/device" element={<AddDevice />} />
          <Route path="/add/room" element={<RoomManager />} />
          <Route path="/add/room-new" element={<AddRoom />} />

          {/* Device routes — instance-based via DeviceRouter */}
          <Route path="/device/statistics" element={<Statistics />} />
          <Route path="/device/:deviceId" element={<DeviceRouter />} />
          <Route path="/device" element={<Navigate to="/" replace />} />
        </Route>

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
