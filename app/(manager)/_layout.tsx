import { Tabs } from 'expo-router';
import { Home, ClipboardList, UserCircle } from 'lucide-react-native';

export default function ManagerLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#7c3aed',
        tabBarInactiveTintColor: '#9ca3af',
        tabBarStyle: {
          borderTopWidth: 1,
          borderTopColor: '#f3f4f6',
          backgroundColor: '#ffffff',
          height: 60,
          paddingBottom: 10,
          paddingTop: 10,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'My PGs',
          tabBarIcon: ({ color }) => <Home size={24} color={color} />,
        }}
      />
      <Tabs.Screen
        name="tasks"
        options={{
          title: 'Tasks',
          tabBarIcon: ({ color }) => <ClipboardList size={24} color={color} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color }) => <UserCircle size={24} color={color} />,
        }}
      />
      
      {/* Hide the dynamic manage route from tabs */}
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
      <Tabs.Screen name="manage/[id]/enquiries" options={{ href: null }} />
    </Tabs>
  );
}
