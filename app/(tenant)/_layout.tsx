import { Tabs } from 'expo-router';
import { Home, IndianRupee, MessageSquareWarning, User } from 'lucide-react-native';

export default function TenantLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#7c3aed',
        tabBarInactiveTintColor: '#a3a3a3',
        tabBarStyle: {
          borderTopWidth: 1,
          borderTopColor: '#f5f5f5',
          height: 60,
          paddingBottom: 8,
          paddingTop: 8,
          elevation: 0,
          shadowOpacity: 0,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
        }
      }}
    >
      <Tabs.Screen 
        name="index" 
        options={{ 
          title: 'Home',
          tabBarIcon: ({ color }) => <Home size={24} color={color} />
        }} 
      />
      <Tabs.Screen 
        name="rent" 
        options={{ 
          title: 'Rent',
          tabBarIcon: ({ color }) => <IndianRupee size={24} color={color} />
        }} 
      />
      <Tabs.Screen 
        name="complaints" 
        options={{ 
          title: 'Complaints',
          tabBarIcon: ({ color }) => <MessageSquareWarning size={24} color={color} />
        }} 
      />
      <Tabs.Screen 
        name="profile" 
        options={{ 
          title: 'Profile',
          tabBarIcon: ({ color }) => <User size={24} color={color} />
        }} 
      />
      <Tabs.Screen 
        name="listing/[id]" 
        options={{ 
          href: null, // Hide from tab bar
        }} 
      />
    </Tabs>
  );
}
