import React from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter, useSegments } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { fetchListingById } from '../../../../src/services/listingService';
import {
  Bed,
  Users,
  Receipt,
  AlertCircle,
  TrendingUp,
  UserPlus,
  FileText,
  Bell,
  MessageSquare,
  BarChart3,
  Settings,
  UtensilsCrossed,
  Megaphone,
  History,
} from 'lucide-react-native';
import { ScreenHeader } from '../../../../src/components';
import { COLORS, SHADOWS } from '../../../../src/theme/tokens';

export default function ManagePGDashboard() {
  const { id } = useLocalSearchParams();
  const listingId = String(Array.isArray(id) ? id[0] : id || '');
  const router = useRouter();
  const segments = useSegments();
  const isManager = segments[0] === '(manager)';
  const base = isManager ? '/(manager)' : '/(owner)';

  const { data: pg } = useQuery({
    queryKey: ['listing', listingId],
    queryFn: () => fetchListingById(listingId),
    enabled: Boolean(listingId),
  });

  const menuItems = [
    {
      title: 'Rooms & Beds',
      description: 'Room setup & bed status',
      icon: <Bed size={22} color="#7c3aed" />,
      route: `${base}/manage/${id}/rooms`,
      color: 'bg-purple-50',
    },
    {
      title: 'Tenants',
      description: 'View & manage tenants',
      icon: <Users size={22} color="#2563eb" />,
      route: isManager ? `/(manager)/manage/${id}/tenants` : `/(owner)/tenants?listingId=${id}`,
      color: 'bg-blue-50',
    },
    {
      title: 'Add Tenant',
      description: 'Onboard to a vacant bed',
      icon: <UserPlus size={22} color="#ea580c" />,
      route: `${base}/manage/${id}/add-tenant`,
      color: 'bg-orange-50',
    },
    {
      title: 'Rent & Bills',
      description: 'Generate & track bills',
      icon: <Receipt size={22} color="#16a34a" />,
      route: `${base}/manage/${id}/bills`,
      color: 'bg-green-50',
    },
    {
      title: 'Payments',
      description: 'Record & void payments',
      icon: <Receipt size={22} color="#2563eb" />,
      route: `${base}/manage/${id}/payments`,
      color: 'bg-blue-50',
    },
    {
      title: 'Complaints',
      description: 'Resolve tenant issues',
      icon: <AlertCircle size={22} color="#dc2626" />,
      route: isManager ? `/(manager)/manage/${id}/complaints` : `/(owner)/complaints?listingId=${id}`,
      color: 'bg-red-50',
    },
    {
      title: 'Expenses',
      description: 'Log daily PG expenses',
      icon: <TrendingUp size={22} color="#0891b2" />,
      route: `${base}/manage/${id}/expenses`,
      color: 'bg-cyan-50',
    },
    {
      title: 'Mess Menu',
      description: 'Edit 7-day food menu',
      icon: <UtensilsCrossed size={22} color="#ea580c" />,
      route: `${base}/manage/${id}/mess`,
      color: 'bg-orange-50',
    },
    {
      title: 'Announcements',
      description: 'Broadcast PG notices',
      icon: <Megaphone size={22} color="#7c3aed" />,
      route: `${base}/manage/${id}/announcements`,
      color: 'bg-purple-50',
    },
    {
      title: 'Staff & Payroll',
      description: 'Staff list & payouts',
      icon: <Users size={22} color={COLORS.primary[600]} />,
      route: `${base}/manage/${id}/staff`,
      color: 'bg-primary-50',
    },
    {
      title: 'Rent Reminders',
      description: 'Pending rent dues',
      icon: <MessageSquare size={22} color="#059669" />,
      route: `${base}/manage/${id}/reminders`,
      color: 'bg-emerald-50',
    },
    {
      title: 'Reports',
      description: 'Income vs expense P&L',
      icon: <BarChart3 size={22} color="#0284c7" />,
      route: `${base}/manage/${id}/reports`,
      color: 'bg-sky-50',
    },
    {
      title: 'Documents',
      description: 'Agreements & KYC docs',
      icon: <FileText size={22} color="#d97706" />,
      route: `${base}/manage/${id}/documents`,
      color: 'bg-amber-50',
    },
    {
      title: 'Audit Logs',
      description: 'Owner & manager actions',
      icon: <History size={22} color="#475569" />,
      route: `${base}/manage/${id}/audit`,
      color: 'bg-slate-100',
    },
    {
      title: 'Notifications',
      description: 'Activity feed',
      icon: <Bell size={22} color="#e11d48" />,
      route: `${base}/manage/${id}/notifications`,
      color: 'bg-rose-50',
    },
    {
      title: 'PG Settings',
      description: 'Rules & charges',
      icon: <Settings size={22} color="#475569" />,
      route: `${base}/manage/${id}/settings`,
      color: 'bg-slate-50',
    },
    ...(!isManager
      ? [
          {
            title: 'Edit PG Listing',
            description: 'Title, rent & amenities',
            icon: <FileText size={22} color={COLORS.primary[700]} />,
            route: `/(owner)/edit-pg?listingId=${id}`,
            color: 'bg-primary-50',
          },
        ]
      : []),
  ];

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top']}>
      <ScreenHeader
        title={pg?.title || 'Manage PG'}
        subtitle={
          pg
            ? `${pg.city?.name || 'PG'} • ₹${(pg.priceMin || 0).toLocaleString('en-IN')}/mo (${pg.status || 'ACTIVE'})`
            : `Property #${listingId}`
        }
      />

      <ScrollView className="flex-1 px-5 pt-5" showsVerticalScrollIndicator={false}>
        <View className="flex-row flex-wrap justify-between">
          {menuItems.map((item, index) => (
            <TouchableOpacity
              key={index}
              className="w-[48%] bg-white rounded-2xl p-4 mb-4 border border-neutral-200/80"
              style={SHADOWS.card}
              onPress={() => router.push(item.route as any)}
            >
              <View className={`w-11 h-11 rounded-2xl ${item.color} items-center justify-center mb-3`}>
                {item.icon}
              </View>
              <Text className="font-bold text-neutral-900 mb-0.5 text-sm">{item.title}</Text>
              <Text className="text-xs text-neutral-500 leading-tight">{item.description}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <View className="h-12" />
      </ScrollView>
    </SafeAreaView>
  );
}
