import { Stack } from 'expo-router';
import { COLORS } from '../../src/theme/tokens';

export default function TenantGroupLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: COLORS.canvas },
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="listing/[id]" />
      <Stack.Screen name="bookings" />
      <Stack.Screen name="notifications" />
      <Stack.Screen name="add-complaint" />
      <Stack.Screen name="refer" />
    </Stack>
  );
}
