import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, Linking, Alert, ActivityIndicator } from 'react-native';
import { BellRing, ShieldAlert, CheckCircle2, Sparkles } from 'lucide-react-native';
import { useQueryClient } from '@tanstack/react-query';
import {
  PushRegistrationResult,
  registerDeviceForPushNotifications,
  sendTestPushAlert,
} from '../services/notificationService';
import { COLORS, SHADOWS } from '../theme/tokens';

export function PushNotificationBanner() {
  const queryClient = useQueryClient();
  const [pushState, setPushState] = useState<PushRegistrationResult | null>(null);
  const [testing, setTesting] = useState(false);

  const checkPush = async () => {
    const res = await registerDeviceForPushNotifications();
    setPushState(res);
  };

  useEffect(() => {
    checkPush();
  }, []);

  const handleTest = async () => {
    setTesting(true);
    try {
      const result = await sendTestPushAlert();
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['notifications-badge'] });
      queryClient.invalidateQueries({ queryKey: ['partner-notifications'] });

      if (pushState?.status === 'registered' && result.remoteTriggered) {
        Alert.alert('Test Push Sent', 'Check your notification shade — background alerts are active on this device.');
      } else if (result.localPreviewSent || result.remoteTriggered) {
        Alert.alert(
          'Alert Tested',
          pushState?.status === 'expo_go_limited'
            ? 'In-app alert + local notification tray verified. Closed-app remote push automatically works on EAS/APK builds.'
            : 'Notification sent! Pull to refresh or check your notification tray.'
        );
      }
    } finally {
      setTesting(false);
    }
  };

  if (!pushState || pushState.status === 'unsupported') return null;

  const isRegistered = pushState.status === 'registered';
  const isDenied = pushState.status === 'permission_denied';

  return (
    <View
      className={`rounded-2xl p-3.5 mb-3.5 border flex-row items-center justify-between ${
        isRegistered
          ? 'bg-emerald-50 border-emerald-200'
          : isDenied
          ? 'bg-amber-50 border-amber-200'
          : 'bg-primary-50 border-primary-200'
      }`}
      style={SHADOWS.card}
    >
      <View className="flex-row items-center flex-1 pr-2.5">
        <View
          className={`w-9 h-9 rounded-xl items-center justify-center mr-2.5 ${
            isRegistered ? 'bg-emerald-100' : isDenied ? 'bg-amber-100' : 'bg-primary-100'
          }`}
        >
          {isRegistered ? (
            <CheckCircle2 size={18} color="#059669" />
          ) : isDenied ? (
            <ShieldAlert size={18} color="#d97706" />
          ) : (
            <BellRing size={18} color={COLORS.primary[700]} />
          )}
        </View>
        <View className="flex-1">
          <Text className="text-xs font-black text-neutral-900">
            {isRegistered
              ? 'Background Push Active'
              : isDenied
              ? 'Notifications Blocked'
              : 'Closed-App Push Ready (APK)'}
          </Text>
          <Text className="text-[11px] text-neutral-600 leading-4 mt-0.5">
            {isRegistered
              ? 'Instant alerts arrive even when PGSathi is closed.'
              : isDenied
              ? 'Allow permissions in Settings so you never miss enquiries or rent alerts.'
              : pushState.message || 'In-app & tray alerts ready; remote FCM activates in EAS APK builds.'}
          </Text>
        </View>
      </View>

      {isDenied ? (
        <TouchableOpacity
          onPress={() => Linking.openSettings().catch(() => checkPush())}
          className="bg-amber-600 px-3 py-1.5 rounded-xl"
        >
          <Text className="text-white text-[11px] font-bold">Enable</Text>
        </TouchableOpacity>
      ) : (
        <TouchableOpacity
          onPress={handleTest}
          disabled={testing}
          className={`px-3 py-1.5 rounded-xl flex-row items-center gap-1 ${
            isRegistered ? 'bg-emerald-600' : 'bg-primary-600'
          }`}
        >
          {testing ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Sparkles size={12} color="#fff" />
          )}
          <Text className="text-white text-[11px] font-bold">{testing ? '...' : 'Test'}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}
