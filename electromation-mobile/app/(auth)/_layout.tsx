import { Redirect, Stack } from 'expo-router';
import { useAppSelector } from '../../src/store/hooks';

export default function AuthLayout() {
  const isAuthenticated = useAppSelector(s => s.auth.isAuthenticated);

  // Already authenticated — redirect to app
  if (isAuthenticated) return <Redirect href="/(app)" />;

  return (
    <Stack screenOptions={{ headerShown: false, animation: 'fade' }} />
  );
}
