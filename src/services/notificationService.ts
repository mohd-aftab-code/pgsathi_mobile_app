import { Platform } from 'react-native';
import Constants from 'expo-constants';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { api } from './api';

const PUSH_TOKEN_STORAGE_KEY = 'expo_push_token';
export const PGSATHI_ALERT_CHANNEL_ID = 'pgsathi_alerts';

if (Platform.OS !== 'web') {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: true,
      priority: Notifications.AndroidNotificationPriority.MAX,
    }),
  });
}

export interface PushRegistrationResult {
  status: 'registered' | 'permission_denied' | 'expo_go_limited' | 'unsupported' | 'error';
  token?: string;
  message?: string;
}

export async function ensureNotificationChannels(): Promise<void> {
  if (Platform.OS !== 'android') return;
  try {
    await Notifications.setNotificationChannelAsync(PGSATHI_ALERT_CHANNEL_ID, {
      name: 'PGSathi Alerts',
      description: 'Booking requests, rent bills, payments, complaints and urgent PG alerts',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#7c3aed',
      sound: 'default',
      enableVibrate: true,
      showBadge: true,
      lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
    });
  } catch (err) {
    console.warn('[push] channel setup failed:', err);
  }
}

export async function registerDeviceForPushNotifications(): Promise<PushRegistrationResult> {
  if (Platform.OS === 'web') {
    return { status: 'unsupported', message: 'Push tokens are native-only.' };
  }

  await ensureNotificationChannels();

  try {
    const existingPerm = await Notifications.getPermissionsAsync();
    let finalStatus = existingPerm.status;

    if (finalStatus !== 'granted') {
      const requested = await Notifications.requestPermissionsAsync({
        ios: {
          allowAlert: true,
          allowBadge: true,
          allowSound: true,
        },
      });
      finalStatus = requested.status;
    }

    if (finalStatus !== 'granted') {
      return {
        status: 'permission_denied',
        message: 'Notification permission is disabled in device settings.',
      };
    }

    const projectId =
      Constants.expoConfig?.extra?.eas?.projectId ??
      (Constants as any).easConfig?.projectId ??
      undefined;

    // On Expo Go Android (SDK 53+), remote FCM push requires a development/production APK build.
    // Catch gracefully so local channels, in-app alerts, and EAS builds work cleanly.
    let tokenData: Notifications.ExpoPushToken;
    try {
      tokenData = await Notifications.getExpoPushTokenAsync(projectId ? { projectId } : undefined);
    } catch (tokenErr: any) {
      const msg = String(tokenErr?.message || tokenErr || '');
      const isExpoGoLimitation =
        msg.toLowerCase().includes('expo go') ||
        msg.toLowerCase().includes('projectid') ||
        msg.toLowerCase().includes('fcm');
      return {
        status: isExpoGoLimitation ? 'expo_go_limited' : 'error',
        message: isExpoGoLimitation
          ? 'Background FCM push works in EAS/APK builds; Expo Go Android does not bundle FCM.'
          : msg,
      };
    }

    const token = tokenData?.data;
    if (!token) {
      return { status: 'error', message: 'Could not read Expo push token.' };
    }

    await AsyncStorage.setItem(PUSH_TOKEN_STORAGE_KEY, token);
    await api.post('/notifications/push-token', {
      token,
      platform: Platform.OS,
      deviceName: Device.deviceName || Device.modelName || `${Platform.OS} device`,
    });

    return { status: 'registered', token };
  } catch (err: any) {
    return { status: 'error', message: err?.message || 'Push registration failed' };
  }
}

export async function unregisterDevicePushToken(): Promise<void> {
  if (Platform.OS === 'web') return;
  try {
    const token = await AsyncStorage.getItem(PUSH_TOKEN_STORAGE_KEY);
    if (token) {
      await api.delete('/notifications/push-token', { data: { token } }).catch(() => {});
      await AsyncStorage.removeItem(PUSH_TOKEN_STORAGE_KEY);
    }
  } catch {
    // Non-fatal on logout
  }
}

export async function syncAppBadgeCount(count: number): Promise<void> {
  if (Platform.OS === 'web') return;
  try {
    await Notifications.setBadgeCountAsync(Math.max(0, count || 0));
  } catch {
    // Some Android launchers disallow badge API
  }
}

export async function sendTestPushAlert(): Promise<{ remoteTriggered: boolean; localPreviewSent: boolean }> {
  let remoteTriggered = false;
  let localPreviewSent = false;

  try {
    await api.post('/notifications/test');
    remoteTriggered = true;
  } catch {
    // Continue to local fallback check if offline or unauthenticated
  }

  // If device doesn't have an active remote token (e.g. Expo Go Android), still verify local channel alert works
  const storedToken = await AsyncStorage.getItem(PUSH_TOKEN_STORAGE_KEY).catch(() => null);
  if (!storedToken && Platform.OS !== 'web') {
    try {
      await ensureNotificationChannels();
      await Notifications.scheduleNotificationAsync({
        content: {
          title: 'PGSathi Alerts Ready',
          body: 'Notification sound & tray alerts are enabled on this device.',
          sound: 'default',
          data: { type: 'SYSTEM', link: null },
        },
        trigger: null,
      });
      localPreviewSent = true;
    } catch {
      // Ignore if notification scheduling blocked
    }
  }

  return { remoteTriggered, localPreviewSent };
}

export function resolveNotificationRoute(
  user: { role?: string; isManager?: boolean } | null | undefined,
  notif: { type?: string | null; link?: string | null }
): string {
  const type = String(notif?.type || '').toUpperCase();
  const link = String(notif?.link || '').toLowerCase();

  if (user?.isManager || user?.role === 'MANAGER') {
    if (type === 'LEAD' || type === 'VISIT' || link.includes('/leads')) return '/(manager)/(tabs)/tasks';
    return '/(manager)/notifications';
  }

  if (user?.role === 'PARTNER') {
    if (type === 'PARTNER_PG' || link.includes('/pgs')) return '/(partner)/pgs';
    if (type === 'PARTNER_EARNING' || link.includes('/earnings')) return '/(partner)/earnings';
    return '/(partner)/notifications';
  }

  if (user?.role === 'TENANT') {
    if (type === 'RENT_DUE' || type === 'PAYMENT' || link.includes('/rent') || link.includes('/receipts')) {
      return '/(tenant)/(tabs)/rent';
    }
    if (type === 'COMPLAINT' || link.includes('/complaints')) return '/(tenant)/complaints';
    if (type === 'VISIT' || type === 'LEAD' || link.includes('/visits')) return '/(tenant)/visits';
    return '/(tenant)/notifications';
  }

  // Default Owner / Admin
  if (type === 'LEAD' || type === 'VISIT' || link.includes('/leads')) return '/(owner)/(tabs)/leads';
  if (type === 'COMPLAINT' || link.includes('/complaints')) return '/(owner)/complaints';
  if (type === 'RENT_DUE' || type === 'PAYMENT') return '/(owner)/(tabs)/tenants';
  if (type === 'SUBSCRIPTION' || link.includes('/subscription')) return '/(owner)/subscription';
  if (type === 'REVIEW' || link.includes('/reviews')) return '/(owner)/reviews';
  return '/(owner)/notifications';
}
