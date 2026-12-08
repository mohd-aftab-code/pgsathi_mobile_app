import { Tabs } from 'expo-router';
import { View } from 'react-native';
import { Home, IndianRupee, MessageSquareWarning, User, Heart } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, SHADOWS } from '../../../src/theme/tokens';
import { useAuthStore } from '../../../src/store/authStore';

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

export default function TenantTabsLayout() {
  const { isAuthenticated } = useAuthStore();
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
          fontSize: 10.5,
          fontWeight: '700',
          marginTop: 1,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, focused }) => (
            <TabIcon focused={focused}>
              <Home size={19} color={color} />
            </TabIcon>
          ),
        }}
      />
      <Tabs.Screen
        name="rent"
        options={{
          title: 'Rent',
          href: isAuthenticated ? undefined : null,
          tabBarIcon: ({ color, focused }) => (
            <TabIcon focused={focused}>
              <IndianRupee size={19} color={color} />
            </TabIcon>
          ),
        }}
      />
      <Tabs.Screen
        name="complaints"
        options={{
          title: 'Issues',
          href: isAuthenticated ? undefined : null,
          tabBarIcon: ({ color, focused }) => (
            <TabIcon focused={focused}>
              <MessageSquareWarning size={19} color={color} />
            </TabIcon>
          ),
        }}
      />
      <Tabs.Screen
        name="saved"
        options={{
          title: 'Wishlist',
          tabBarIcon: ({ color, focused }) => (
            <TabIcon focused={focused}>
              <Heart size={19} color={color} />
            </TabIcon>
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: isAuthenticated ? 'Profile' : 'Login',
          tabBarIcon: ({ color, focused }) => (
            <TabIcon focused={focused}>
              <User size={19} color={color} />
            </TabIcon>
          ),
        }}
      />
    </Tabs>
  );
}
