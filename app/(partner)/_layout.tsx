import { Stack } from 'expo-router';
import { COLORS } from '../../src/theme/tokens';

export default function PartnerGroupLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: COLORS.canvas },
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="referrals" />
      <Stack.Screen name="owners" />
      <Stack.Screen name="pgs" />
      <Stack.Screen name="pgs/[id]" />
      <Stack.Screen name="marketing" />
      <Stack.Screen name="leaderboard" />
      <Stack.Screen name="plans" />
      <Stack.Screen name="reports" />
      <Stack.Screen name="notifications" />
      <Stack.Screen name="settings" />
    </Stack>
  );
}
