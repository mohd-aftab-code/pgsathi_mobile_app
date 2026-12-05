import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import {
  BedDouble,
  Users,
  AlertTriangle,
  TrendingUp,
  Receipt,
  UtensilsCrossed,
  Megaphone,
  Mail,
  UserPlus,
  MessageSquare,
  BarChart3,
  FileText,
  History,
  Bell,
  Settings,
} from 'lucide-react-native';
import { fetchManagerListingById } from '../../../../src/services/ownerService';
import { ScreenHeader } from '../../../../src/components';
import { COLORS, SHADOWS } from '../../../../src/theme/tokens';

export default function ManagerPgDashboard() {
  const { id } = useLocalSearchParams();
  const router = useRouter();

  const { data: pg, isLoading, error } = useQuery({
    queryKey: ['manager-pg-details', id],
    queryFn: () => fetchManagerListingById(id as string),
    enabled: !!id,
  });

  const menuItems = [
    { title: 'Rooms & Beds', description: 'Manage inventory', icon: <BedDouble size={22} color="#7c3aed" />, route: `/(manager)/manage/${id}/rooms`, color: 'bg-violet-50' },
    { title: 'Tenants', description: 'Active tenants', icon: <Users size={22} color="#059669" />, route: `/(manager)/manage/${id}/tenants`, color: 'bg-emerald-50' },
    { title: 'Add Tenant', description: 'Assign vacant bed', icon: <UserPlus size={22} color="#ea580c" />, route: `/(manager)/manage/${id}/add-tenant`, color: 'bg-orange-50' },
    { title: 'Complaints', description: 'Resolve issues', icon: <AlertTriangle size={22} color="#dc2626" />, route: `/(manager)/manage/${id}/complaints`, color: 'bg-red-50' },
    { title: 'Rent & Bills', description: 'Monthly bills', icon: <Receipt size={22} color="#16a34a" />, route: `/(manager)/manage/${id}/bills`, color: 'bg-green-50' },
    { title: 'Payments', description: 'Record payments', icon: <Receipt size={22} color="#2563eb" />, route: `/(manager)/manage/${id}/payments`, color: 'bg-blue-50' },
    { title: 'Expenses', description: 'Daily PG expenses', icon: <TrendingUp size={22} color="#0891b2" />, route: `/(manager)/manage/${id}/expenses`, color: 'bg-cyan-50' },
    { title: 'Mess Menu', description: 'Weekly food menu', icon: <UtensilsCrossed size={22} color="#ea580c" />, route: `/(manager)/manage/${id}/mess`, color: 'bg-orange-50' },
    { title: 'Announcements', description: 'Broadcast notices', icon: <Megaphone size={22} color="#7c3aed" />, route: `/(manager)/manage/${id}/announcements`, color: 'bg-purple-50' },
    { title: 'Enquiries', description: 'Prospective leads', icon: <Mail size={22} color="#db2777" />, route: `/(manager)/manage/${id}/enquiries`, color: 'bg-pink-50' },
    { title: 'Rent Reminders', description: 'Pending dues', icon: <MessageSquare size={22} color="#059669" />, route: `/(manager)/manage/${id}/reminders`, color: 'bg-emerald-50' },
    { title: 'Reports', description: 'Income & occupancy', icon: <BarChart3 size={22} color="#0284c7" />, route: `/(manager)/manage/${id}/reports`, color: 'bg-sky-50' },
    { title: 'Documents', description: 'KYC & agreements', icon: <FileText size={22} color="#d97706" />, route: `/(manager)/manage/${id}/documents`, color: 'bg-amber-50' },
    { title: 'Audit Logs', description: 'Activity history', icon: <History size={22} color="#475569" />, route: `/(manager)/manage/${id}/audit`, color: 'bg-slate-100' },
    { title: 'Notifications', description: 'Alerts feed', icon: <Bell size={22} color="#e11d48" />, route: `/(manager)/manage/${id}/notifications`, color: 'bg-rose-50' },
    { title: 'PG Settings', description: 'Rules & charges', icon: <Settings size={22} color="#475569" />, route: `/(manager)/manage/${id}/settings`, color: 'bg-slate-50' },
  ];

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top']}>
      <ScreenHeader
        title={pg?.title || pg?.name || 'Manager Console'}
        subtitle={pg ? `${pg.occupiedBeds ?? 0}/${pg.totalBeds ?? 0} Beds Occupied` : 'Loading property...'}
      />

      {isLoading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color={COLORS.primary[600]} />
        </View>
      ) : error ? (
        <View className="flex-1 justify-center items-center px-6">
          <Text className="text-red-500 text-center font-bold">Failed to load property details.</Text>
        </View>
      ) : (
        <ScrollView className="flex-1 px-5 pt-5" showsVerticalScrollIndicator={false}>
          <Text className="text-lg font-black text-neutral-900 mb-4">Daily Operations</Text>
          <View className="flex-row flex-wrap justify-between">
            {menuItems.map((item, index) => (
              <TouchableOpacity
                key={index}
                className="bg-white w-[48%] p-4 rounded-2xl mb-4 border border-neutral-200/80"
                style={SHADOWS.card}
                onPress={() => router.push(item.route as any)}
                activeOpacity={0.85}
              >
                <View className={`w-11 h-11 rounded-xl items-center justify-center mb-3 ${item.color}`}>
                  {item.icon}
                </View>
                <Text className="text-sm font-black text-neutral-900 mb-0.5">{item.title}</Text>
                <Text className="text-xs text-neutral-500">{item.description}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <View className="h-10" />
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
