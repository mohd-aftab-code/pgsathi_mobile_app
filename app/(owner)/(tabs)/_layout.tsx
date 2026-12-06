import { Tabs } from 'expo-router';
import { View } from 'react-native';
import { Home, Building2, LayoutGrid, Contact, MessageSquare } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, SHADOWS } from '../../../src/theme/tokens';

function TabIcon({
  focused,
  children,
}: {
  focused: boolean;
  children: React.ReactNode;
}) {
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

export default function OwnerTabsLayout() {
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
        name="listings"
        options={{
          title: 'My PGs',
          tabBarIcon: ({ color, focused }) => (
            <TabIcon focused={focused}>
              <Building2 size={19} color={color} />
            </TabIcon>
          ),
        }}
      />
      <Tabs.Screen
        name="tenants"
        options={{
          title: 'Tenants',
          tabBarIcon: ({ color, focused }) => (
            <TabIcon focused={focused}>
              <Contact size={19} color={color} />
            </TabIcon>
          ),
        }}
      />
      <Tabs.Screen
        name="leads"
        options={{
          title: 'Enquiries',
          tabBarIcon: ({ color, focused }) => (
            <TabIcon focused={focused}>
              <MessageSquare size={19} color={color} />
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
