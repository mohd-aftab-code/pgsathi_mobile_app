import { useEffect, useRef } from "react";
import { AppState, Platform } from "react-native";
import { Stack, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { QueryClientProvider } from "@tanstack/react-query";
import * as Notifications from "expo-notifications";
import { queryClient } from "../src/lib/queryClient";
import { useAuthStore } from "../src/store/authStore";
import { useWishlistStore } from "../src/store/wishlistStore";
import { markNotificationRead, fetchNotifications } from "../src/services/listingService";
import { fetchPartnerNotifications, markPartnerNotificationsRead } from "../src/services/partnerService";
import {
  registerDeviceForPushNotifications,
  resolveNotificationRoute,
  syncAppBadgeCount,
} from "../src/services/notificationService";
import { COLORS } from "../src/theme/tokens";
import "../global.css";

export default function RootLayout() {
  const router = useRouter();
  const loadSession = useAuthStore((s) => s.loadSession);
  const user = useAuthStore((s) => s.user);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isHydrated = useAuthStore((s) => s.isHydrated);

  const pendingNotifDataRef = useRef<{ notificationId?: number; type?: string; link?: string } | null>(null);
  const handledResponseIdRef = useRef<string | null>(null);

  useEffect(() => {
    loadSession();
    useWishlistStore.getState().loadWishlist();
  }, [loadSession]);

  // Helper to navigate and mark read on notification tap
  const openNotificationPayload = (
    payload: { notificationId?: number | null; type?: string | null; link?: string | null } | undefined
  ) => {
    const state = useAuthStore.getState();
    if (!state.isAuthenticated || !state.user) {
      pendingNotifDataRef.current = {
        notificationId: payload?.notificationId ?? undefined,
        type: payload?.type ?? undefined,
        link: payload?.link ?? undefined,
      };
      return;
    }

    if (payload?.notificationId) {
      if (state.user.role === "PARTNER") {
        markPartnerNotificationsRead(Number(payload.notificationId)).catch(() => {});
        queryClient.invalidateQueries({ queryKey: ["partner-notifications"] });
      } else {
        markNotificationRead(Number(payload.notificationId)).catch(() => {});
        queryClient.invalidateQueries({ queryKey: ["notifications"] });
        queryClient.invalidateQueries({ queryKey: ["notifications-badge"] });
      }
    }

    const target = resolveNotificationRoute(state.user, {
      type: payload?.type,
      link: payload?.link,
    });
    setTimeout(() => {
      try {
        router.push(target as any);
      } catch {
        // Ignore navigation errors if navigator isn't mounted yet
      }
    }, 150);
  };

  // Register device token + sync badge when authenticated or app foregrounds
  useEffect(() => {
    if (!isAuthenticated || !user) return;

    registerDeviceForPushNotifications().catch(() => {});
    if (user.role === "TENANT") {
      useWishlistStore.getState().syncGuestToAccount().catch(() => {});
    }

    const syncUnread = async () => {
      try {
        const res =
          user.role === "PARTNER"
            ? await fetchPartnerNotifications()
            : await fetchNotifications(5);
        await syncAppBadgeCount(res?.unreadCount || 0);
      } catch {
        // Non-fatal
      }
    };
    syncUnread();

    if (pendingNotifDataRef.current) {
      const queued = pendingNotifDataRef.current;
      pendingNotifDataRef.current = null;
      openNotificationPayload(queued);
    }

    const appStateSub = AppState.addEventListener("change", (nextState) => {
      if (nextState === "active") {
        queryClient.invalidateQueries({ queryKey: ["notifications"] });
        queryClient.invalidateQueries({ queryKey: ["notifications-badge"] });
        queryClient.invalidateQueries({ queryKey: ["partner-notifications"] });
        registerDeviceForPushNotifications().catch(() => {});
    if (user.role === "TENANT") {
      useWishlistStore.getState().syncGuestToAccount().catch(() => {});
    }
        syncUnread();
      }
    });

    return () => {
      appStateSub.remove();
    };
  }, [isAuthenticated, user?.id, user?.role]);

  // Handle foreground incoming push, background tap, and closed-app cold-start tap
  useEffect(() => {
    if (Platform.OS === "web") return;

    Notifications.getLastNotificationResponseAsync()
      .then((response) => {
        if (!response) return;
        const identifier = response.notification.request.identifier;
        if (handledResponseIdRef.current === identifier) return;
        handledResponseIdRef.current = identifier;
        const data = (response.notification.request.content.data || {}) as any;
        openNotificationPayload(data);
      })
      .catch(() => {});

    const receivedSub = Notifications.addNotificationReceivedListener(() => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      queryClient.invalidateQueries({ queryKey: ["notifications-badge"] });
      queryClient.invalidateQueries({ queryKey: ["partner-notifications"] });
    });

    const responseSub = Notifications.addNotificationResponseReceivedListener((response) => {
      const identifier = response.notification.request.identifier;
      if (handledResponseIdRef.current === identifier) return;
      handledResponseIdRef.current = identifier;
      const data = (response.notification.request.content.data || {}) as any;
      openNotificationPayload(data);
    });

    return () => {
      receivedSub.remove();
      responseSub.remove();
    };
  }, [isHydrated]);

  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <StatusBar style="dark" />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: COLORS.canvas },
          }}
        >
          <Stack.Screen name="index" />
          <Stack.Screen name="(auth)" />
          <Stack.Screen name="(tenant)" />
          <Stack.Screen name="(owner)" />
          <Stack.Screen name="(manager)" />
          <Stack.Screen name="(partner)" />
        </Stack>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}
