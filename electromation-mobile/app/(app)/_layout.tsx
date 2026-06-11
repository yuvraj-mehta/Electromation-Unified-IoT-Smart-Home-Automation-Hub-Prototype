import { Redirect, Stack } from 'expo-router';
import { useAppSelector } from '../../src/store/hooks';

export default function AppLayout() {
  const isAuthenticated = useAppSelector(s => s.auth.isAuthenticated);

  // Not authenticated — redirect to login
  if (!isAuthenticated) return <Redirect href="/(auth)/login" />;

  return (
    <Stack screenOptions={{ headerShown: false }} />
  );
}
