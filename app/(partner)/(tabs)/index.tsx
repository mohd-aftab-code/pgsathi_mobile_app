import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, Share, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuthStore } from '../../../src/store/authStore';
import {
  Users,
  Wallet,
  Share2,
  Building2,
  BarChart3,
  Bell,
  Settings,
  User,
  Trophy,
  BadgePercent,
  GitBranch,
  AlertCircle,
  Megaphone,
  PlusCircle,
} from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { fetchPartnerDashboard, fetchPartnerNotifications } from '../../../src/services/partnerService';
import { StatusBadge } from '../../../src/components';
import { COLORS, GRADIENTS, SHADOWS } from '../../../src/theme/tokens';

export default function PartnerDashboard() {
  const { user, isAuthenticated } = useAuthStore();
  const router = useRouter();

  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['partner-dashboard'],
    queryFn: fetchPartnerDashboard,
    enabled: isAuthenticated,
  });

  const { data: notifData } = useQuery({
    queryKey: ['partner-notifications'],
    queryFn: fetchPartnerNotifications,
    enabled: isAuthenticated,
    refetchInterval: 30000,
  });
  const unreadNotifs = notifData?.unreadCount || 0;

  const partner = data?.partner;
  const stats = data?.stats;
  const tier = data?.tier;

  const handleShare = async () => {
    if (!partner?.referralLink) return;
    await Share.share({
      message: `List and manage your PG with PGSathi! Sign up using my partner link: ${partner.referralLink}`,
    });
  };

  const menuItems = [
    { title: 'Register PG', description: 'Add PG for owner', icon: <PlusCircle size={22} color="#7c3aed" />, route: '/(partner)/add-pg', color: 'bg-primary-50' },
    { title: 'Marketing Kit', description: 'Pitch & WhatsApp', icon: <Megaphone size={22} color="#db2777" />, route: '/(partner)/marketing', color: 'bg-pink-50' },
    { title: 'Referred Owners', description: 'Add & track owners', icon: <Users size={22} color="#2563eb" />, route: '/(partner)/owners', color: 'bg-blue-50' },
    { title: 'Referred PGs', description: 'View listed PGs', icon: <Building2 size={22} color="#7c3aed" />, route: '/(partner)/pgs', color: 'bg-purple-50' },
    { title: 'Lead Pipeline', description: 'Track calls & demos', icon: <GitBranch size={22} color="#db2777" />, route: '/(partner)/leads', color: 'bg-pink-50' },
    { title: 'Earnings', description: 'Payouts & history', icon: <Wallet size={22} color="#16a34a" />, route: '/(partner)/earnings', color: 'bg-green-50' },
    { title: 'Leaderboard', description: 'Monthly rank & tier', icon: <Trophy size={22} color="#eab308" />, route: '/(partner)/leaderboard', color: 'bg-amber-50' },
    { title: 'Plans & Rates', description: 'Commission structure', icon: <BadgePercent size={22} color="#059669" />, route: '/(partner)/plans', color: 'bg-emerald-50' },
    { title: 'Reports', description: 'Analytics & funnel', icon: <BarChart3 size={22} color="#0284c7" />, route: '/(partner)/reports', color: 'bg-sky-50' },
    { title: 'Notifications', description: 'Partner alerts', icon: <Bell size={22} color="#e11d48" />, route: '/(partner)/notifications', color: 'bg-rose-50' },
    { title: 'Profile', description: 'KYC & personal info', icon: <User size={22} color="#ea580c" />, route: '/(partner)/profile', color: 'bg-orange-50' },
    { title: 'Bank & Settings', description: 'UPI, bank & alerts', icon: <Settings size={22} color="#475569" />, route: '/(partner)/settings', color: 'bg-slate-100' },
  ];

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top']}>
      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => { refetch(); }} />}
      >
        <LinearGradient
          colors={[...GRADIENTS.primary]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{ paddingHorizontal: 18, paddingTop: 18, paddingBottom: 34, borderBottomLeftRadius: 24, borderBottomRightRadius: 24 }}
        >
          <View className="flex-row items-center justify-between">
            <View className="flex-1 pr-3">
              <Text className="text-primary-100 text-[10px] font-bold uppercase tracking-widest mb-0.5">
                {tier?.label || 'Partner'} Portal
              </Text>
              <Text className="text-white text-xl font-black tracking-tight" numberOfLines={1}>
                {partner?.name || user?.name || 'Partner'}
              </Text>
            </View>
            <View className="flex-row items-center gap-2">
              {partner?.partnerCode && (
                <View className="bg-white/20 px-2.5 py-1 rounded-xl border border-white/25">
                  <Text className="text-white font-black text-xs">{partner.partnerCode}</Text>
                </View>
              )}
              <TouchableOpacity
                onPress={() => router.push('/(partner)/notifications')}
                className="w-9 h-9 rounded-full bg-white/20 border border-white/25 items-center justify-center relative"
              >
                <Bell size={17} color="#fff" />
                {unreadNotifs > 0 && (
                  <View className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full items-center justify-center">
                    <Text className="text-[9px] text-white font-bold">{unreadNotifs}</Text>
                  </View>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </LinearGradient>

        {isLoading ? (
          <View className="py-16 items-center">
            <ActivityIndicator size="large" color={COLORS.primary[600]} />
          </View>
        ) : (
          <>
            {partner?.status && partner.status !== 'APPROVED' && (
              <View className="mx-5 mt-4 bg-amber-50 border border-amber-200 rounded-2xl p-4 flex-row items-start">
                <AlertCircle size={18} color={COLORS.warning} />
                <View className="ml-2.5 flex-1">
                  <View className="flex-row items-center gap-2 mb-1">
                    <StatusBadge label={partner.status} />
                  </View>
                  <Text className="text-xs text-amber-800 font-semibold leading-5">
                    Full partner actions unlock once approved by admin.
                  </Text>
                </View>
              </View>
            )}

            <View className="px-5 -mt-6">
              <View
                className="bg-white rounded-2xl p-4 border border-neutral-200/80 flex-row justify-between mb-4"
                style={SHADOWS.card}
              >
                <View className="items-center flex-1">
                  <Text className="text-xl font-black text-neutral-900">{stats?.totalPgs ?? 0}</Text>
                  <Text className="text-[11px] text-neutral-500 font-semibold mt-0.5">Total PGs</Text>
                </View>
                <View className="w-px bg-neutral-100" />
                <View className="items-center flex-1">
                  <Text className="text-xl font-black text-green-600">{stats?.paidPlanPgs ?? 0}</Text>
                  <Text className="text-[11px] text-neutral-500 font-semibold mt-0.5">Paid PGs</Text>
                </View>
                <View className="w-px bg-neutral-100" />
                <View className="items-center flex-1">
                  <Text className="text-xl font-black text-primary-700">₹{(stats?.netEarnings ?? 0).toLocaleString('en-IN')}</Text>
                  <Text className="text-[11px] text-neutral-500 font-semibold mt-0.5">Net Earned</Text>
                </View>
              </View>

              {tier && (
                <View
                  className="bg-white rounded-2xl p-4 border border-neutral-200/80 mb-4"
                  style={SHADOWS.card}
                >
                  <View className="flex-row justify-between items-center mb-2">
                    <Text className="text-xs font-bold text-neutral-800">
                      {tier.next
                        ? `${tier.next.needed} more paid owners to ${tier.next.label}`
                        : `${tier.label} — Top Tier`}
                    </Text>
                    <Text className="text-xs font-bold text-primary-600">{tier.conversions} paid</Text>
                  </View>
                  <View className="h-2 bg-neutral-100 rounded-full overflow-hidden">
                    <View className="h-full bg-primary-600 rounded-full" style={{ width: `${tier.progress || 0}%` }} />
                  </View>
                </View>
              )}

              <TouchableOpacity
                onPress={handleShare}
                activeOpacity={0.85}
                className="bg-primary-50 p-4 rounded-2xl flex-row justify-between items-center border border-primary-200"
              >
                <View className="flex-1 pr-3">
                  <Text className="text-primary-700 font-bold mb-0.5">Share your referral link</Text>
                  <Text className="text-xs text-neutral-600" numberOfLines={1}>
                    {partner?.referralLink || 'Generate recurring commission on every owner'}
                  </Text>
                </View>
                <Share2 size={22} color={COLORS.primary[600]} />
              </TouchableOpacity>
            </View>

            <View className="px-3.5 mt-4 mb-6">
              <Text className="text-sm font-black text-neutral-900 mb-2.5">Partner Workspace</Text>
              <View className="flex-row flex-wrap justify-between">
                {menuItems.map((item, index) => (
                  <TouchableOpacity
                    key={index}
                    className="w-[48.8%] bg-white rounded-2xl p-3 mb-2 border border-neutral-200/80 flex-row items-center"
                    style={SHADOWS.card}
                    onPress={() => router.push(item.route as any)}
                  >
                    <View className={`w-9 h-9 rounded-xl ${item.color} items-center justify-center mr-2.5`}>
                      {item.icon}
                    </View>
                    <View className="flex-1">
                      <Text className="font-bold text-neutral-900 text-xs" numberOfLines={1}>{item.title}</Text>
                      <Text className="text-[10px] text-neutral-500 mt-0.5" numberOfLines={1}>{item.description}</Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
