import { useEffect } from 'react';
import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Stack } from 'expo-router';
import { Provider } from 'react-redux';
import { store } from '../src/store/store';
import { useAppDispatch, useAppSelector } from '../src/store/hooks';
import { hydrateAuth } from '../src/store/authSlice';
import { View, ActivityIndicator } from 'react-native';
import '../global.css';
import { ErrorBoundary } from '../src/components/ErrorBoundary';
import { Toast } from '../src/components/Toast';

import { fetchRooms } from '../src/store/roomSlice';
import { fetchSchedules, scheduleFired } from '../src/store/automationSlice';
import { addNotification } from '../src/store/notificationSlice';
import { wsClient } from '../src/api/websocket';
import { wsUpdateDevice, wsUpdateFeature, setWsConnected, fetchDevices, removeDevice } from '../src/store/deviceApiSlice';
import type { WsEvent } from '../src/api/types';
import { userApi } from '../src/api/user.api';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

async function registerForPushNotificationsAsync() {
  if (!Device.isDevice) return null;

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'default',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#2e5bf0',
    });
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;
  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }
  if (finalStatus !== 'granted') return null;

  try {
    const tokenData = await Notifications.getExpoPushTokenAsync();
    return tokenData.data;
  } catch (e) {
    console.warn('Push token error (needs EAS config for real device):', e);
    return null;
  }
}

function AuthGate() {
  const dispatch = useAppDispatch();
  const { loading, isAuthenticated } = useAppSelector(s => s.auth);

  useEffect(() => {
    dispatch(hydrateAuth());
  }, [dispatch]);

  // Connect WS and load data on authentication
  useEffect(() => {
    if (isAuthenticated) {
      wsClient.connect();
      dispatch(fetchDevices());
      dispatch(fetchRooms());
      dispatch(fetchSchedules());

      // Register push token
      registerForPushNotificationsAsync().then((token) => {
        if (token) {
          userApi.registerPushToken(token).catch(e => console.warn('Failed to register token to server', e));
        }
      });
    }
  }, [isAuthenticated, dispatch]);

  // WebSocket event listener
  useEffect(() => {
    const unsub = wsClient.addListener((event: WsEvent) => {
      if (event.type === 'CONNECTED') {
        dispatch(setWsConnected(true));
      } else if (event.type === 'ERROR') {
        dispatch(setWsConnected(false));
      } else if (event.type === 'DEVICE_STATE_CHANGED' && event.deviceId && event.features) {
        dispatch(wsUpdateDevice({ deviceId: event.deviceId, features: event.features, is_online: event.is_online }));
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

  // Show nothing (splash stays visible) while restoring session
  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-[#1a1a2e]">
        <ActivityIndicator size="large" color="#2e5bf0" />
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(auth)" />
      <Stack.Screen name="(app)" />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <ErrorBoundary>
      <Provider store={store}>
        <AuthGate />
        <Toast />
      </Provider>
    </ErrorBoundary>
  );
}
