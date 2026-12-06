import { View } from 'react-native';
import { Tabs } from 'expo-router';
import { Home, Target, Wallet, Plus, LayoutGrid } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, SHADOWS } from '../../../src/theme/tokens';

function TabIcon({ focused, children }: { focused: boolean; children: React.ReactNode }) {
  return (
    <View
      className={`px-3 py-1 rounded-full items-center justify-center ${
        focused ? 'bg-primary-100' : 'bg-transparent'
      }`}
    >
      {children}
    </View>
  );
}

export default function PartnerTabsLayout() {
  const insets = useSafeAreaInsets();
  const bottomPad = Math.max(insets.bottom, 6);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: COLORS.primary[700],
        tabBarInactiveTintColor: COLORS.neutral[400],
        tabBarStyle: {
          backgroundColor: COLORS.surface,
          borderTopWidth: 1,
          borderTopColor: COLORS.neutral[100],
          height: 54 + bottomPad,
          paddingBottom: bottomPad,
          paddingTop: 5,
          ...SHADOWS.tabBar,
        },
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: '700',
          marginTop: 1,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Dashboard',
          tabBarIcon: ({ color, focused }) => (
            <TabIcon focused={focused}>
              <Home size={19} color={color} />
            </TabIcon>
          ),
        }}
      />
      <Tabs.Screen
        name="leads"
        options={{
          title: 'Leads',
          tabBarIcon: ({ color, focused }) => (
            <TabIcon focused={focused}>
              <Target size={19} color={color} />
            </TabIcon>
          ),
        }}
      />
      <Tabs.Screen
        name="add-pg"
        options={{
          title: 'Add PG',
          tabBarIcon: () => (
            <View
              className="w-10 h-10 -mt-4 rounded-2xl bg-primary-600 items-center justify-center border-2 border-white"
              style={SHADOWS.elevated}
            >
              <Plus size={20} color="#ffffff" />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="earnings"
        options={{
          title: 'Earnings',
          tabBarIcon: ({ color, focused }) => (
            <TabIcon focused={focused}>
              <Wallet size={19} color={color} />
            </TabIcon>
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'More',
          tabBarIcon: ({ color, focused }) => (
            <TabIcon focused={focused}>
              <LayoutGrid size={19} color={color} />
            </TabIcon>
          ),
        }}
      />
    </Tabs>
  );
}
