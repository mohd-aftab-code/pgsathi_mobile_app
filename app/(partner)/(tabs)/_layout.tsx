import { View } from 'react-native';
import { Tabs } from 'expo-router';
import { Home, Target, Wallet, Plus, LayoutGrid } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, SHADOWS } from '../../../src/theme/tokens';

export default function PartnerTabsLayout() {
  const insets = useSafeAreaInsets();
  const bottomPad = Math.max(insets.bottom, 8);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: COLORS.primary[600],
        tabBarInactiveTintColor: COLORS.neutral[400],
        tabBarStyle: {
          backgroundColor: COLORS.surface,
          borderTopWidth: 1,
          borderTopColor: COLORS.neutral[200],
          height: 58 + bottomPad,
          paddingBottom: bottomPad,
          paddingTop: 8,
          ...SHADOWS.tabBar,
        },
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: '700',
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{ title: 'Dashboard', tabBarIcon: ({ color }) => <Home size={21} color={color} /> }}
      />
      <Tabs.Screen
        name="leads"
        options={{ title: 'Leads', tabBarIcon: ({ color }) => <Target size={21} color={color} /> }}
      />
      <Tabs.Screen
        name="add-pg"
        options={{
          title: 'Add PG',
          tabBarIcon: () => (
            <View
              className="w-11 h-11 -mt-5 rounded-2xl bg-primary-600 items-center justify-center border-2 border-white"
              style={SHADOWS.elevated}
            >
              <Plus size={22} color="#ffffff" />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="earnings"
        options={{ title: 'Earnings', tabBarIcon: ({ color }) => <Wallet size={21} color={color} /> }}
      />
      <Tabs.Screen
        name="profile"
        options={{ title: 'More', tabBarIcon: ({ color }) => <LayoutGrid size={21} color={color} /> }}
      />
    </Tabs>
  );
}
