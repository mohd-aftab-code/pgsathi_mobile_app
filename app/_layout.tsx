import { Slot, Stack } from "expo-router";
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import "../global.css";

const queryClient = new QueryClient();

export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(tenant)" />
        <Stack.Screen name="(owner)" />
        <Stack.Screen name="(manager)" />
        <Stack.Screen name="(partner)" />
      </Stack>
    </QueryClientProvider>
  );
}
