import { View, Text, SafeAreaView, TouchableOpacity, ScrollView } from 'react-native';
import { useAuthStore } from '../../src/store/authStore';
import { useRouter } from 'expo-router';
import { LogOut, ChevronRight, UserCircle, Settings, Bell, Shield } from 'lucide-react-native';

export default function ManagerProfile() {
  const { user, logout } = useAuthStore();
  const router = useRouter();

  const handleLogout = async () => {
    await logout();
    router.replace('/');
  };

  const menuItems = [
    { title: 'Personal Information', icon: <UserCircle size={24} color="#7c3aed" />, color: 'bg-violet-50' },
    { title: 'Notifications', icon: <Bell size={24} color="#ea580c" />, color: 'bg-orange-50' },
    { title: 'Security & Privacy', icon: <Shield size={24} color="#059669" />, color: 'bg-emerald-50' },
    { title: 'App Settings', icon: <Settings size={24} color="#4f46e5" />, color: 'bg-indigo-50' },
  ];

  return (
    <SafeAreaView className="flex-1 bg-neutral-50">
      <View className="px-5 pt-8 pb-6 bg-white border-b border-neutral-200">
        <View className="flex-row items-center mb-6">
          <View className="w-16 h-16 bg-neutral-100 rounded-full items-center justify-center mr-4 border border-neutral-200">
            <UserCircle size={32} color="#52525b" />
          </View>
          <View>
            <Text className="text-2xl font-black text-neutral-900">{user?.name || 'Manager'}</Text>
            <Text className="text-sm font-bold text-neutral-500 uppercase tracking-wider mt-1">{user?.role || 'MANAGER'}</Text>
          </View>
        </View>
      </View>

      <ScrollView className="flex-1 px-5 pt-6" showsVerticalScrollIndicator={false}>
        <Text className="text-lg font-black text-neutral-900 mb-4">Account Settings</Text>
        
        {menuItems.map((item, index) => (
          <TouchableOpacity 
            key={index}
            className="bg-white p-4 rounded-2xl mb-4 flex-row items-center justify-between border border-neutral-100 shadow-sm"
          >
            <View className="flex-row items-center">
              <View className={`w-12 h-12 rounded-xl flex items-center justify-center mr-4 ${item.color}`}>
                {item.icon}
              </View>
              <Text className="text-base font-bold text-neutral-900">{item.title}</Text>
            </View>
            <ChevronRight size={20} color="#9ca3af" />
          </TouchableOpacity>
        ))}

        <TouchableOpacity 
          onPress={handleLogout}
          className="bg-white p-4 rounded-2xl mt-4 flex-row items-center justify-between border border-red-100 shadow-sm"
        >
          <View className="flex-row items-center">
            <View className="w-12 h-12 rounded-xl bg-red-50 flex items-center justify-center mr-4">
              <LogOut size={24} color="#dc2626" />
            </View>
            <Text className="text-base font-bold text-red-600">Sign Out</Text>
          </View>
        </TouchableOpacity>
        
        <View className="h-10" />
      </ScrollView>
    </SafeAreaView>
  );
}
