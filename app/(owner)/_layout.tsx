import { Tabs } from 'expo-router';
import { Home, Building2, Users, UserCircle } from 'lucide-react-native';

export default function OwnerLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#7c3aed', // primary-600
        tabBarInactiveTintColor: '#737373', // neutral-500
        tabBarStyle: {
          backgroundColor: '#ffffff',
          borderTopColor: '#f5f5f5',
          height: 60,
          paddingBottom: 8,
          paddingTop: 8,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '500',
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Dashboard',
          tabBarIcon: ({ color, size }) => <Home size={22} color={color} />,
        }}
      />
      <Tabs.Screen
        name="listings"
        options={{
          title: 'My PGs',
          tabBarIcon: ({ color, size }) => <Building2 size={22} color={color} />,
        }}
      />
      <Tabs.Screen
        name="leads"
        options={{
          title: 'Leads',
          tabBarIcon: ({ color, size }) => <Users size={22} color={color} />,
        }}
      />
      <Tabs.Screen
        name="tenants"
        options={{
          title: 'Tenants',
          tabBarIcon: ({ color, size }) => <UserCircle size={22} color={color} />,
        }}
      />
      <Tabs.Screen
        name="complaints"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen name="manage/[id]/index" options={{ href: null }} />
      <Tabs.Screen name="manage/[id]/rooms" options={{ href: null }} />
      <Tabs.Screen name="manage/[id]/add-room" options={{ href: null }} />
      <Tabs.Screen name="manage/[id]/room/[roomId]/beds" options={{ href: null }} />
      <Tabs.Screen name="manage/[id]/add-tenant" options={{ href: null }} />
      <Tabs.Screen name="manage/[id]/bills" options={{ href: null }} />
      <Tabs.Screen name="manage/[id]/payments" options={{ href: null }} />
      <Tabs.Screen name="manage/[id]/expenses" options={{ href: null }} />
      <Tabs.Screen name="manage/[id]/mess" options={{ href: null }} />
      <Tabs.Screen name="manage/[id]/announcements" options={{ href: null }} />
      <Tabs.Screen name="manage/[id]/staff" options={{ href: null }} />
      <Tabs.Screen name="manage/[id]/documents" options={{ href: null }} />
      
      {/* Hide new owner account setting screens from tabs */}
      <Tabs.Screen name="analytics" options={{ href: null }} />
      <Tabs.Screen name="subscription" options={{ href: null }} />
      <Tabs.Screen name="reviews" options={{ href: null }} />

      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, size }) => <UserCircle size={22} color={color} />,
        }}
      />
    </Tabs>
  );
}
