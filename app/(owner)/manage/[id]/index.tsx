import React, { useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter, useSegments } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { fetchListingById } from '../../../../src/services/listingService';
import { fetchListingRooms } from '../../../../src/services/ownerService';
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
  MapPin,
  ChevronRight,
  Wallet,
} from 'lucide-react-native';
import { PropertySwitcher, ScreenHeader, StatusBadge } from '../../../../src/components';
import { COLORS, SHADOWS } from '../../../../src/theme/tokens';
import { useOwnerStore } from '../../../../src/store/ownerStore';

export default function ManagePGDashboard() {
  const { id } = useLocalSearchParams();
  const listingId = String(Array.isArray(id) ? id[0] : id || '');
  const router = useRouter();
  const segments = useSegments();
  const isManager = segments[0] === '(manager)';
  const base = isManager ? '/(manager)' : '/(owner)';
  const setSelectedListingId = useOwnerStore((s) => s.setSelectedListingId);

  useEffect(() => {
    const num = Number(listingId);
    if (!isManager && num && !Number.isNaN(num)) {
      setSelectedListingId(num);
    }
  }, [isManager, listingId, setSelectedListingId]);

  const { data: pg } = useQuery({
    queryKey: ['listing', listingId],
    queryFn: () => fetchListingById(listingId),
    enabled: Boolean(listingId),
  });

  const { data: rooms } = useQuery({
    queryKey: ['listing-rooms', listingId],
    queryFn: () => fetchListingRooms(listingId),
    enabled: Boolean(listingId),
  });

  const totalBeds = (rooms || []).reduce((acc: number, r: any) => acc + (r.totalBeds || 0), 0);
  const freeBeds = (rooms || []).reduce((acc: number, r: any) => acc + (r.freeBeds || 0), 0);
  const occupiedBeds = Math.max(0, totalBeds - freeBeds);

  const sections = [
    {
      heading: 'Occupancy & Residents',
      items: [
        {
          title: 'Rooms & Beds',
          description: `${freeBeds}/${totalBeds} beds available`,
          icon: <Bed size={20} color={COLORS.primary[600]} />,
          route: `${base}/manage/${id}/rooms`,
          color: 'bg-primary-50',
        },
        {
          title: 'Residents',
          description: 'Active tenants & KYC',
          icon: <Users size={20} color="#2563eb" />,
          route: isManager ? `/(manager)/manage/${id}/tenants` : `/(owner)/(tabs)/tenants?listingId=${id}`,
          color: 'bg-blue-50',
        },
        {
          title: 'Add Resident',
          description: 'Assign bed & rent plan',
          icon: <UserPlus size={20} color="#16a34a" />,
          route: `${base}/manage/${id}/add-tenant`,
          color: 'bg-green-50',
        },
        {
          title: 'Documents & KYC',
          description: 'Agreements & ID proofs',
          icon: <FileText size={20} color="#d97706" />,
          route: `${base}/manage/${id}/documents`,
          color: 'bg-amber-50',
        },
      ],
    },
    {
      heading: 'Rent, Invoices & Profit',
      items: [
        {
          title: 'Invoices & Bills',
          description: 'Auto-generate rent bills',
          icon: <Receipt size={20} color="#16a34a" />,
          route: `${base}/manage/${id}/bills`,
          color: 'bg-green-50',
        },
        {
          title: 'Payments Ledger',
          description: 'UPI, Cash & void control',
          icon: <Wallet size={20} color="#2563eb" />,
          route: `${base}/manage/${id}/payments`,
          color: 'bg-blue-50',
        },
        {
          title: 'Expenses',
          description: 'Track property spend',
          icon: <TrendingUp size={20} color="#0891b2" />,
          route: `${base}/manage/${id}/expenses`,
          color: 'bg-cyan-50',
        },
        {
          title: 'Revenue & P&L',
          description: 'Monthly profit & trends',
          icon: <BarChart3 size={20} color={COLORS.primary[700]} />,
          route: `${base}/manage/${id}/reports`,
          color: 'bg-primary-50',
        },
        {
          title: 'Rent Reminders',
          description: '1-click WhatsApp alerts',
          icon: <MessageSquare size={20} color="#059669" />,
          route: `${base}/manage/${id}/reminders`,
          color: 'bg-emerald-50',
        },
      ],
    },
    {
      heading: 'Daily Operations & Team',
      items: [
        {
          title: 'Complaints',
          description: 'Resolve maintenance issues',
          icon: <AlertCircle size={20} color="#dc2626" />,
          route: isManager ? `/(manager)/manage/${id}/complaints` : `/(owner)/complaints?listingId=${id}`,
          color: 'bg-red-50',
        },
        {
          title: 'Enquiries',
          description: 'Prospective leads & visits',
          icon: <MessageSquare size={20} color="#db2777" />,
          route: isManager ? `/(manager)/manage/${id}/enquiries` : `/(owner)/(tabs)/leads`,
          color: 'bg-pink-50',
        },
        {
          title: 'Notices',
          description: 'Broadcast announcements',
          icon: <Megaphone size={20} color={COLORS.primary[600]} />,
          route: `${base}/manage/${id}/announcements`,
          color: 'bg-primary-50',
        },
        {
          title: 'Mess Menu',
          description: '7-day food schedule',
          icon: <UtensilsCrossed size={20} color="#ea580c" />,
          route: `${base}/manage/${id}/mess`,
          color: 'bg-orange-50',
        },
        ...(!isManager
          ? [
              {
                title: 'Staff & Payroll',
                description: 'Managers, cook & payouts',
                icon: <Users size={20} color={COLORS.primary[600]} />,
                route: `${base}/manage/${id}/staff`,
                color: 'bg-primary-50',
              },
            ]
          : []),
      ],
    },
    {
      heading: 'Settings & Logs',
      items: [
        {
          title: 'Notifications',
          description: 'Property activity feed',
          icon: <Bell size={20} color="#e11d48" />,
          route: `${base}/manage/${id}/notifications`,
          color: 'bg-rose-50',
        },
        {
          title: 'Audit Logs',
          description: 'Track every change',
          icon: <History size={20} color="#475569" />,
          route: `${base}/manage/${id}/audit`,
          color: 'bg-slate-100',
        },
        {
          title: 'PG Rules & Settings',
          description: 'Late fee & billing rules',
          icon: <Settings size={20} color="#475569" />,
          route: `${base}/manage/${id}/settings`,
          color: 'bg-slate-100',
        },
        ...(!isManager
          ? [
              {
                title: 'Edit PG Profile',
                description: 'Photos, amenities & rent',
                icon: <FileText size={20} color={COLORS.primary[700]} />,
                route: `/(owner)/edit-pg?listingId=${id}`,
                color: 'bg-primary-50',
              },
            ]
          : []),
      ],
    },
  ];

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top']}>
      <ScreenHeader
        title={pg?.title || 'Manage PG'}
        subtitle={
          pg
            ? `${pg.city?.name || 'PG'} • ₹${(pg.priceMin || 0).toLocaleString('en-IN')}/mo`
            : `Property #${listingId}`
        }
        rightSlot={
          !isManager ? (
            <PropertySwitcher
              variant="pill"
              allowAll={false}
              valueId={Number(listingId) || undefined}
              onSelectProperty={(nextPg) => {
                if (nextPg && String(nextPg.id) !== listingId) {
                  setSelectedListingId(nextPg.id);
                  router.replace(`/(owner)/manage/${nextPg.id}` as any);
                }
              }}
            />
          ) : undefined
        }
      />

      <ScrollView className="flex-1 px-3.5 pt-3" contentContainerStyle={{ paddingBottom: 32 }} showsVerticalScrollIndicator={false}>
        {/* Compact Top Property Overview Banner */}
        <View className="bg-white rounded-2xl p-3.5 mb-3.5 border border-neutral-200/80" style={SHADOWS.card}>
          <View className="flex-row items-center justify-between mb-2.5">
            <View className="flex-row items-center gap-1.5 flex-1 pr-2">
              <MapPin size={13} color={COLORS.primary[600]} />
              <Text className="text-[11px] font-semibold text-neutral-600 flex-1" numberOfLines={1}>
                {pg?.address || pg?.city?.name || 'Property Workspace'}
              </Text>
            </View>
            <StatusBadge label={pg?.status || 'ACTIVE'} />
          </View>

          <View className="flex-row gap-2">
            <TouchableOpacity
              onPress={() => router.push(`${base}/manage/${id}/rooms` as any)}
              className="flex-1 bg-primary-50 border border-primary-100 rounded-xl px-3 py-2.5"
            >
              <Text className="text-[10px] font-bold text-primary-700 uppercase">Occupancy</Text>
              <Text className="text-base font-black text-neutral-900 mt-0.5">
                {occupiedBeds}/{totalBeds} <Text className="text-[11px] font-semibold text-neutral-500">beds</Text>
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => router.push(`${base}/manage/${id}/add-tenant` as any)}
              className="flex-1 bg-green-50 border border-green-100 rounded-xl px-3 py-2.5 flex-row items-center justify-between"
            >
              <View>
                <Text className="text-[10px] font-bold text-green-700 uppercase">Quick Action</Text>
                <Text className="text-sm font-black text-neutral-900 mt-0.5">+ Add Tenant</Text>
              </View>
              <ChevronRight size={15} color="#15803d" />
            </TouchableOpacity>
          </View>
        </View>

        {sections.map((section) => (
          <View key={section.heading} className="mb-3">
            <Text className="text-[11px] font-extrabold uppercase tracking-wider text-neutral-400 mb-2 px-1">
              {section.heading}
            </Text>
            <View className="flex-row flex-wrap justify-between">
              {section.items.map((item) => (
                <TouchableOpacity
                  key={item.title}
                  activeOpacity={0.85}
                  className="w-[48.8%] bg-white rounded-2xl p-3 mb-2 border border-neutral-200/80 flex-row items-center"
                  style={SHADOWS.card}
                  onPress={() => router.push(item.route as any)}
                >
                  <View className={`w-9 h-9 rounded-xl ${item.color} items-center justify-center mr-2.5`}>
                    {item.icon}
                  </View>
                  <View className="flex-1">
                    <Text className="font-black text-neutral-900 text-xs" numberOfLines={1}>
                      {item.title}
                    </Text>
                    <Text className="text-[10px] text-neutral-500 mt-0.5" numberOfLines={1}>
                      {item.description}
                    </Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}
