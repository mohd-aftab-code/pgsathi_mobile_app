import { useEffect } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuthStore } from '../src/store/authStore';
import { BrandLogo } from '../src/components';
import { COLORS } from '../src/theme/tokens';

export default function Home() {
  const router = useRouter();
  const { isAuthenticated, isHydrated, user } = useAuthStore();

  useEffect(() => {
    if (!isHydrated) return;

    if (!isAuthenticated || !user) {
      router.replace('/(tenant)');
      return;
    }

    if (user.mustChangePassword) {
      router.replace('/(auth)/change-password');
      return;
    }

    if (user.isManager || user.role === 'MANAGER') {
      router.replace('/(manager)');
    } else if (user.role === 'OWNER') {
      router.replace('/(owner)');
    } else if (user.role === 'PARTNER') {
      router.replace('/(partner)');
    } else {
      router.replace('/(tenant)');
    }
  }, [isHydrated, isAuthenticated, user, router]);

  return (
    <View className="flex-1 items-center justify-center bg-canvas">
      <BrandLogo variant="stacked" width={180} height={130} style={{ marginBottom: 24 }} />
      <ActivityIndicator size="large" color={COLORS.primary[600]} />
    </View>
  );
}
