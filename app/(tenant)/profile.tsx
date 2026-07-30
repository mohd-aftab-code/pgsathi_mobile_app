import { View, Text, SafeAreaView, TouchableOpacity, ScrollView } from 'react-native';
import { useAuthStore } from '../../src/store/authStore';
import { useRouter } from 'expo-router';
import { User, LogOut, Phone, Mail, MapPin, Shield, FileText, ChevronRight, CalendarClock, Heart } from 'lucide-react-native';

export default function TenantProfile() {
  const { user, logout } = useAuthStore();
  const router = useRouter();

  const handleLogout = async () => {
    await logout();
    router.replace('/');
  };

  const renderMenuItem = (icon: any, title: string, color: string, route?: string) => (
    <TouchableOpacity 
      className="flex-row items-center justify-between py-4 border-b border-neutral-100"
      onPress={() => route && router.push(route as any)}
    >
      <View className="flex-row items-center gap-3">
        <View className="w-10 h-10 rounded-full items-center justify-center" style={{ backgroundColor: `${color}15` }}>
          {icon}
        </View>
        <Text className="font-bold text-neutral-900 text-base">{title}</Text>
      </View>
      <ChevronRight size={20} color="#a3a3a3" />
    </TouchableOpacity>
  );

  return (
    <SafeAreaView className="flex-1 bg-neutral-50">
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        <View className="px-5 pt-8 pb-6">
          <View className="bg-white rounded-3xl p-6 shadow-sm border border-neutral-100 items-center">
            <View className="w-24 h-24 rounded-full bg-violet-100 items-center justify-center mb-4 border-4 border-white shadow-sm">
              <User size={40} color="#7c3aed" />
            </View>
            <Text className="text-2xl font-black text-neutral-900 mb-1">{user?.name || 'Guest User'}</Text>
            <Text className="text-neutral-500 font-medium">{user?.phone || 'No phone added'}</Text>
            
            <View className="flex-row items-center gap-2 mt-4 bg-green-50 px-3 py-1.5 rounded-full border border-green-100">
              <Shield size={14} color="#16a34a" />
              <Text className="text-green-700 font-bold text-xs uppercase tracking-wider">Verified Tenant</Text>
            </View>
          </View>
        </View>

        <View className="px-5 mb-6">
          <Text className="text-lg font-black text-neutral-900 mb-3 ml-2">Personal Details</Text>
          <View className="bg-white rounded-2xl p-4 shadow-sm border border-neutral-100">
            <View className="flex-row items-center gap-3 py-2">
              <Phone size={18} color="#737373" />
              <Text className="text-neutral-900 font-medium flex-1">{user?.phone || '+91 00000 00000'}</Text>
            </View>
            <View className="h-px bg-neutral-100 my-2" />
            <View className="flex-row items-center gap-3 py-2">
              <Mail size={18} color="#737373" />
              <Text className="text-neutral-900 font-medium flex-1">tenant@example.com</Text>
            </View>
            <View className="h-px bg-neutral-100 my-2" />
            <View className="flex-row items-center gap-3 py-2">
              <MapPin size={18} color="#737373" />
              <Text className="text-neutral-900 font-medium flex-1">Sunshine PG, Room 102, Bed B</Text>
            </View>
          </View>
        </View>

        <View className="px-5 mb-8">
          <Text className="text-lg font-black text-neutral-900 mb-3 ml-2">My Activity</Text>
          <View className="bg-white rounded-2xl px-4 py-2 shadow-sm border border-neutral-100">
            {renderMenuItem(<CalendarClock size={20} color="#7c3aed" />, 'My Bookings', '#7c3aed', '/(tenant)/bookings')}
            {renderMenuItem(<Heart size={20} color="#ef4444" />, 'Saved PGs', '#ef4444', '/(tenant)/saved')}
          </View>
        </View>

        <View className="px-5 mb-8">
          <Text className="text-lg font-black text-neutral-900 mb-3 ml-2">App Settings</Text>
          <View className="bg-white rounded-2xl px-4 py-2 shadow-sm border border-neutral-100">
            {renderMenuItem(<FileText size={20} color="#3b82f6" />, 'Rental Agreement', '#3b82f6')}
            {renderMenuItem(<Shield size={20} color="#16a34a" />, 'Terms & Conditions', '#16a34a')}
            <TouchableOpacity 
              className="flex-row items-center justify-between py-4"
              onPress={handleLogout}
            >
              <View className="flex-row items-center gap-3">
                <View className="w-10 h-10 rounded-full bg-red-50 items-center justify-center">
                  <LogOut size={20} color="#dc2626" />
                </View>
                <Text className="font-bold text-red-600 text-base">Logout</Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
