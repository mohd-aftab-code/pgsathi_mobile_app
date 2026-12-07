import { Stack } from 'expo-router';
import { COLORS } from '../../src/theme/tokens';

export default function ManagerGroupLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: COLORS.canvas },
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="notifications" />
      <Stack.Screen name="tenant/[tenantId]" />
      <Stack.Screen name="manage/[id]/index" />
      <Stack.Screen name="manage/[id]/rooms" />
      <Stack.Screen name="manage/[id]/add-room" />
      <Stack.Screen name="manage/[id]/room/[roomId]/beds" />
      <Stack.Screen name="manage/[id]/add-tenant" />
      <Stack.Screen name="manage/[id]/tenants" />
      <Stack.Screen name="manage/[id]/complaints" />
      <Stack.Screen name="manage/[id]/bills" />
      <Stack.Screen name="manage/[id]/add-bill" />
      <Stack.Screen name="manage/[id]/payments" />
      <Stack.Screen name="manage/[id]/expenses" />
      <Stack.Screen name="manage/[id]/mess" />
      <Stack.Screen name="manage/[id]/announcements" />
      <Stack.Screen name="manage/[id]/enquiries" />
      <Stack.Screen name="manage/[id]/reminders" />
      <Stack.Screen name="manage/[id]/reports" />
      <Stack.Screen name="manage/[id]/documents" />
      <Stack.Screen name="manage/[id]/audit" />
      <Stack.Screen name="manage/[id]/notifications" />
      <Stack.Screen name="manage/[id]/settings" />
    </Stack>
  );
}
