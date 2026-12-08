import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuthStore } from '../../../src/store/authStore';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import {
  LogOut,
  ChevronRight,
  ClipboardList,
  Building2,
  Lock,
  Users,
  Mail,
  Phone,
  ShieldCheck,
  FileText,
  Info,
  BadgeCheck,
} from 'lucide-react-native';
import { fetchManagerListings } from '../../../src/services/ownerService';
import { WEB_URL } from '../../../src/services/api';
import { BrandLogo } from '../../../src/components';
import { COLORS, SHADOWS } from '../../../src/theme/tokens';

export default function ManagerProfile() {
  const { user, logout, isAuthenticated } = useAuthStore();
  const router = useRouter();

  const { data: listings = [] } = useQuery({
    queryKey: ['manager-listings'],
    queryFn: fetchManagerListings,
    enabled: isAuthenticated,
  });

  const handleLogout = async () => {
    await logout();
    router.replace('/(auth)/welcome');
  };

  const memberSince = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
    : 'Active Team Member';

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top']}>
      <View className="px-4 pt-2.5 pb-2.5 bg-white border-b border-neutral-100 flex-row items-center justify-between">
        <View className="flex-row items-center gap-2">
          <BrandLogo variant="icon" width={32} height={32} />
          <Text className="text-[17px] font-black text-neutral-900">Manager Profile</Text>
        </View>
        <View className="bg-primary-50 border border-primary-200 px-2.5 py-1 rounded-full">
          <Text className="text-[10px] font-extrabold text-primary-700 uppercase">
            {listings.length} PG{listings.length === 1 ? '' : 's'}
          </Text>
        </View>
      </View>

      <ScrollView className="flex-1 px-3.5 pt-3" showsVerticalScrollIndicator={false}>
        {/* Hero Card */}
        <View className="bg-white rounded-2xl p-3.5 mb-3 border border-neutral-200/80" style={SHADOWS.card}>
          <View className="flex-row items-center mb-2.5">
            <View className="w-14 h-14 bg-primary-50 rounded-full items-center justify-center mr-3 border-2 border-primary-600">
              <Text className="text-lg font-black text-primary-700">
                {(user?.name || 'M').charAt(0).toUpperCase()}
              </Text>
            </View>
            <View className="flex-1">
              <Text className="text-base font-black text-neutral-900" numberOfLines={1}>
                {user?.name || 'PG Manager'}
              </Text>
              <Text className="text-xs font-medium text-neutral-500" numberOfLines={1}>
                {user?.email || user?.phone || 'Team account'}
              </Text>
              <View className="flex-row items-center gap-1.5 mt-1.5">
                <View className="bg-primary-50 border border-primary-200 px-2 py-0.5 rounded-full">
                  <Text className="text-[9px] font-black text-primary-700 uppercase">
                    {user?.managerRole || 'MANAGER'}
                  </Text>
                </View>
                {user?.ownerName ? (
                  <View className="bg-neutral-100 border border-neutral-200 px-2 py-0.5 rounded-full">
                    <Text className="text-[9px] font-bold text-neutral-600" numberOfLines={1}>
                      {user.ownerName}
                    </Text>
                  </View>
                ) : null}
              </View>
            </View>
          </View>
          <View className="flex-row items-center justify-between pt-2 border-t border-neutral-100">
            <Text className="text-[11px] font-semibold text-primary-700">
              Assigned to {listings.length} {listings.length === 1 ? 'property' : 'properties'}
            </Text>
            <Text className="text-[11px] text-neutral-400">{memberSince}</Text>
          </View>
        </View>

        {/* Account Details */}
        <Text className="text-xs font-black uppercase tracking-wider text-neutral-500 mb-2 px-1">
          Account Information
        </Text>
        <View className="bg-white rounded-2xl p-3.5 mb-3 border border-neutral-200/80" style={SHADOWS.card}>
          <View className="flex-row items-center py-2 border-b border-neutral-100">
            <View className="w-8 h-8 rounded-lg bg-primary-50 items-center justify-center mr-2.5">
              <BadgeCheck size={15} color={COLORS.primary[600]} />
            </View>
            <View className="flex-1">
              <Text className="text-[10px] text-neutral-400 font-semibold">Full Name</Text>
              <Text className="text-[13px] font-bold text-neutral-900">{user?.name || 'Manager'}</Text>
            </View>
          </View>

          <View className="flex-row items-center py-2 border-b border-neutral-100">
            <View className="w-8 h-8 rounded-lg bg-primary-50 items-center justify-center mr-2.5">
              <Mail size={15} color={COLORS.primary[600]} />
            </View>
            <View className="flex-1">
              <Text className="text-[10px] text-neutral-400 font-semibold">Login Email</Text>
              <Text className="text-[13px] font-bold text-neutral-900">{user?.email || 'Not set'}</Text>
            </View>
          </View>

          <View className="flex-row items-center pt-2">
            <View className="w-8 h-8 rounded-lg bg-primary-50 items-center justify-center mr-2.5">
              <Phone size={15} color={COLORS.primary[600]} />
            </View>
            <View className="flex-1">
              <Text className="text-[10px] text-neutral-400 font-semibold">Phone Number</Text>
              <Text className="text-[13px] font-bold text-neutral-900">{user?.phone || 'Linked via owner'}</Text>
            </View>
          </View>
        </View>

        {/* Workspace & Security */}
        <Text className="text-xs font-black uppercase tracking-wider text-neutral-500 mb-2 px-1">
          Manager Workspace &amp; Security
        </Text>
        <View className="bg-white rounded-2xl border border-neutral-200/80 overflow-hidden mb-3" style={SHADOWS.card}>
          {[
            { label: 'Assigned Properties', icon: <Building2 size={15} color={COLORS.primary[600]} />, route: '/(manager)/(tabs)', bg: 'bg-primary-50' },
            { label: 'Residents Directory', icon: <Users size={15} color="#2563eb" />, route: '/(manager)/(tabs)/tenants', bg: 'bg-blue-50' },
            { label: 'Open Complaints & Tasks', icon: <ClipboardList size={15} color={COLORS.secondary} />, route: '/(manager)/(tabs)/tasks', bg: 'bg-orange-50' },
            { label: 'Change Password', icon: <Lock size={15} color={COLORS.neutral[700]} />, route: '/(auth)/change-password', bg: 'bg-neutral-100' },
          ].map((item, idx, arr) => (
            <TouchableOpacity
              key={item.route}
              onPress={() => router.push(item.route as any)}
              className={`px-3.5 py-2.5 flex-row items-center justify-between ${idx < arr.length - 1 ? 'border-b border-neutral-100' : ''}`}
            >
              <View className="flex-row items-center">
                <View className={`w-8 h-8 rounded-lg items-center justify-center mr-2.5 ${item.bg}`}>
                  {item.icon}
                </View>
                <Text className="text-[13px] font-bold text-neutral-900">{item.label}</Text>
              </View>
              <ChevronRight size={16} color={COLORS.neutral[400]} />
            </TouchableOpacity>
          ))}
        </View>

        {/* Help & Legal */}
        <Text className="text-xs font-black uppercase tracking-wider text-neutral-500 mb-2 px-1">Help &amp; About</Text>
        <View className="bg-white rounded-2xl border border-neutral-200/80 overflow-hidden mb-3.5" style={SHADOWS.card}>
          <View className="px-3.5 py-2.5 flex-row items-center border-b border-neutral-100">
            <View className="w-8 h-8 rounded-lg bg-primary-50 items-center justify-center mr-2.5">
              <Info size={15} color={COLORS.primary[600]} />
            </View>
            <View>
              <Text className="text-[13px] font-bold text-neutral-900">App Version</Text>
              <Text className="text-[11px] text-neutral-500">PG Sathi Mobile 2.0.0</Text>
            </View>
          </View>
          <TouchableOpacity
            onPress={() => Linking.openURL('mailto:support@pgsathi.in')}
            className="px-3.5 py-2.5 flex-row items-center justify-between border-b border-neutral-100"
          >
            <View className="flex-row items-center">
              <View className="w-8 h-8 rounded-lg bg-primary-50 items-center justify-center mr-2.5">
                <Mail size={15} color={COLORS.primary[600]} />
              </View>
              <Text className="text-[13px] font-bold text-neutral-900">Email Support</Text>
            </View>
            <ChevronRight size={16} color={COLORS.neutral[400]} />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => Linking.openURL(`${WEB_URL}/privacy`)}
            className="px-3.5 py-2.5 flex-row items-center justify-between border-b border-neutral-100"
          >
            <View className="flex-row items-center">
              <View className="w-8 h-8 rounded-lg bg-primary-50 items-center justify-center mr-2.5">
                <ShieldCheck size={15} color={COLORS.primary[600]} />
              </View>
              <Text className="text-[13px] font-bold text-neutral-900">Privacy Policy</Text>
            </View>
            <ChevronRight size={16} color={COLORS.neutral[400]} />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => Linking.openURL(`${WEB_URL}/terms`)}
            className="px-3.5 py-2.5 flex-row items-center justify-between"
          >
            <View className="flex-row items-center">
              <View className="w-8 h-8 rounded-lg bg-primary-50 items-center justify-center mr-2.5">
                <FileText size={15} color={COLORS.primary[600]} />
              </View>
              <Text className="text-[13px] font-bold text-neutral-900">Terms of Service</Text>
            </View>
            <ChevronRight size={16} color={COLORS.neutral[400]} />
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          onPress={handleLogout}
          className="bg-white px-3.5 py-3 rounded-2xl flex-row items-center justify-between border border-red-200 mb-8"
          style={SHADOWS.card}
        >
          <View className="flex-row items-center">
            <View className="w-8 h-8 rounded-lg bg-red-50 items-center justify-center mr-2.5">
              <LogOut size={15} color={COLORS.error} />
            </View>
            <Text className="text-[13px] font-bold text-red-600">Sign Out</Text>
          </View>
          <ChevronRight size={16} color={COLORS.error} />
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}
