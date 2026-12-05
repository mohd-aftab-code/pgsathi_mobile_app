import React from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuthStore } from '../../../src/store/authStore';
import { useRouter } from 'expo-router';
import { LogOut, ChevronRight, UserCircle, ClipboardList, Building2 } from 'lucide-react-native';
import { COLORS, SHADOWS } from '../../../src/theme/tokens';

export default function ManagerProfile() {
  const { user, logout } = useAuthStore();
  const router = useRouter();

  const handleLogout = async () => {
    await logout();
    router.replace('/(auth)/login');
  };

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top']}>
      <View className="px-5 pt-6 pb-5 bg-white border-b border-neutral-200">
        <View className="flex-row items-center">
          <View className="w-15 h-15 p-3 bg-primary-100 rounded-full items-center justify-center mr-4 border border-primary-200">
            <UserCircle size={30} color={COLORS.primary[700]} />
          </View>
          <View className="flex-1">
            <Text className="text-xl font-black text-neutral-900">{user?.name || 'Manager'}</Text>
            <Text className="text-xs font-bold text-neutral-500 mt-0.5">{user?.email}</Text>
            <Text className="text-xs font-bold text-primary-700 uppercase mt-1">
              {user?.managerRole || 'MANAGER'} {user?.ownerName ? `• ${user.ownerName}` : ''}
            </Text>
          </View>
        </View>
      </View>

      <ScrollView className="flex-1 px-5 pt-6" showsVerticalScrollIndicator={false}>
        <Text className="text-base font-black text-neutral-900 mb-3">Manager Workspace</Text>

        <TouchableOpacity
          onPress={() => router.push('/(manager)')}
          className="bg-white p-4 rounded-2xl mb-3 flex-row items-center justify-between border border-neutral-200/80"
          style={SHADOWS.card}
        >
          <View className="flex-row items-center">
            <View className="w-10 h-10 rounded-xl bg-primary-50 items-center justify-center mr-3.5">
              <Building2 size={20} color={COLORS.primary[600]} />
            </View>
            <Text className="text-sm font-bold text-neutral-900">Assigned Properties</Text>
          </View>
          <ChevronRight size={18} color={COLORS.neutral[400]} />
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => router.push('/(manager)/tasks')}
          className="bg-white p-4 rounded-2xl mb-3 flex-row items-center justify-between border border-neutral-200/80"
          style={SHADOWS.card}
        >
          <View className="flex-row items-center">
            <View className="w-10 h-10 rounded-xl bg-orange-50 items-center justify-center mr-3.5">
              <ClipboardList size={20} color={COLORS.secondary} />
            </View>
            <Text className="text-sm font-bold text-neutral-900">Open Complaints & Tasks</Text>
          </View>
          <ChevronRight size={18} color={COLORS.neutral[400]} />
        </TouchableOpacity>

        <TouchableOpacity
          onPress={handleLogout}
          className="bg-white p-4 rounded-2xl mt-4 flex-row items-center justify-between border border-red-200"
          style={SHADOWS.card}
        >
          <View className="flex-row items-center">
            <View className="w-10 h-10 rounded-xl bg-red-50 items-center justify-center mr-3.5">
              <LogOut size={20} color={COLORS.error} />
            </View>
            <Text className="text-sm font-bold text-red-600">Sign Out</Text>
          </View>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}
