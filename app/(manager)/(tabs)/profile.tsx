import React from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuthStore } from '../../../src/store/authStore';
import { useRouter } from 'expo-router';
import { LogOut, ChevronRight, UserCircle, ClipboardList, Building2, Lock } from 'lucide-react-native';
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
      <View className="px-4 py-3.5 bg-white border-b border-neutral-100">
        <View className="flex-row items-center">
          <View className="w-12 h-12 bg-primary-50 rounded-full items-center justify-center mr-3 border border-primary-200">
            <UserCircle size={26} color={COLORS.primary[700]} />
          </View>
          <View className="flex-1">
            <Text className="text-lg font-black text-neutral-900">{user?.name || 'Manager'}</Text>
            <Text className="text-xs font-medium text-neutral-500">{user?.email || user?.phone}</Text>
            <Text className="text-[10px] font-extrabold text-primary-700 uppercase mt-0.5">
              {user?.managerRole || 'MANAGER'} {user?.ownerName ? `• ${user.ownerName}` : ''}
            </Text>
          </View>
        </View>
      </View>

      <ScrollView className="flex-1 px-3.5 pt-3.5" showsVerticalScrollIndicator={false}>
        <Text className="text-xs font-black uppercase tracking-wider text-neutral-500 mb-2 px-0.5">
          Manager Workspace
        </Text>

        <View className="bg-white rounded-2xl border border-neutral-200/80 overflow-hidden mb-3.5" style={SHADOWS.card}>
          <TouchableOpacity
            onPress={() => router.push('/(manager)/(tabs)')}
            className="px-3.5 py-3 flex-row items-center justify-between border-b border-neutral-100"
          >
            <View className="flex-row items-center">
              <View className="w-8 h-8 rounded-lg bg-primary-50 items-center justify-center mr-2.5">
                <Building2 size={16} color={COLORS.primary[600]} />
              </View>
              <Text className="text-[13px] font-bold text-neutral-900">Assigned Properties</Text>
            </View>
            <ChevronRight size={16} color={COLORS.neutral[400]} />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => router.push('/(manager)/(tabs)/tasks')}
            className="px-3.5 py-3 flex-row items-center justify-between border-b border-neutral-100"
          >
            <View className="flex-row items-center">
              <View className="w-8 h-8 rounded-lg bg-orange-50 items-center justify-center mr-2.5">
                <ClipboardList size={16} color={COLORS.secondary} />
              </View>
              <Text className="text-[13px] font-bold text-neutral-900">Open Complaints &amp; Tasks</Text>
            </View>
            <ChevronRight size={16} color={COLORS.neutral[400]} />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => router.push('/(auth)/change-password')}
            className="px-3.5 py-3 flex-row items-center justify-between"
          >
            <View className="flex-row items-center">
              <View className="w-8 h-8 rounded-lg bg-neutral-100 items-center justify-center mr-2.5">
                <Lock size={16} color={COLORS.neutral[700]} />
              </View>
              <Text className="text-[13px] font-bold text-neutral-900">Change Password</Text>
            </View>
            <ChevronRight size={16} color={COLORS.neutral[400]} />
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          onPress={handleLogout}
          className="bg-white px-3.5 py-3 rounded-2xl flex-row items-center justify-between border border-red-200"
          style={SHADOWS.card}
        >
          <View className="flex-row items-center">
            <View className="w-8 h-8 rounded-lg bg-red-50 items-center justify-center mr-2.5">
              <LogOut size={16} color={COLORS.error} />
            </View>
            <Text className="text-[13px] font-bold text-red-600">Sign Out</Text>
          </View>
          <ChevronRight size={16} color={COLORS.error} />
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}
