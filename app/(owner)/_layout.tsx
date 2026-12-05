import { Stack } from 'expo-router';
import { COLORS } from '../../src/theme/tokens';

export default function OwnerGroupLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: COLORS.canvas },
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="complaints" />
      <Stack.Screen name="add-pg" />
      <Stack.Screen name="edit-pg" />
      <Stack.Screen name="add-staff" />
      <Stack.Screen name="analytics" />
      <Stack.Screen name="subscription" />
      <Stack.Screen name="reviews" />
      <Stack.Screen name="verification" />
      <Stack.Screen name="notifications" />
      <Stack.Screen name="refer" />
      <Stack.Screen name="tenant/[tenantId]" />
      <Stack.Screen name="manage/[id]/index" />
      <Stack.Screen name="manage/[id]/rooms" />
      <Stack.Screen name="manage/[id]/add-room" />
      <Stack.Screen name="manage/[id]/room/[roomId]/beds" />
      <Stack.Screen name="manage/[id]/add-tenant" />
      <Stack.Screen name="manage/[id]/bills" />
      <Stack.Screen name="manage/[id]/add-bill" />
      <Stack.Screen name="manage/[id]/payments" />
      <Stack.Screen name="manage/[id]/expenses" />
      <Stack.Screen name="manage/[id]/mess" />
      <Stack.Screen name="manage/[id]/announcements" />
      <Stack.Screen name="manage/[id]/staff" />
      <Stack.Screen name="manage/[id]/documents" />
      <Stack.Screen name="manage/[id]/notifications" />
      <Stack.Screen name="manage/[id]/reminders" />
      <Stack.Screen name="manage/[id]/reports" />
      <Stack.Screen name="manage/[id]/settings" />
      <Stack.Screen name="manage/[id]/audit" />
    </Stack>
  );
}
