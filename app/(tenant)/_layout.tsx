import { Stack } from 'expo-router';

export default function TenantLayout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ title: 'Tenant Dashboard' }} />
    </Stack>
  );
}
