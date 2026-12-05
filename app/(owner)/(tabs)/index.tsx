import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, RefreshControl, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuthStore } from '../../../src/store/authStore';
import {
  TrendingUp,
  Users,
  Building2,
  Bell,
  LogOut,
  MessageSquare,
  MessageCircle,
  ChevronRight,
  Plus,
  ShieldCheck,
  Zap,
  AlertCircle,
  BedDouble,
  IndianRupee,
  Wallet,
} from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { fetchOwnerAnalytics } from '../../../src/services/ownerService';
import { fetchNotifications } from '../../../src/services/listingService';
import { Skeleton, StatCard, StatusBadge } from '../../../src/components';
import { COLORS, GRADIENTS, SHADOWS } from '../../../src/theme/tokens';
import * as Haptics from 'expo-haptics';

export default function OwnerDashboard() {
  const { user, logout, isAuthenticated } = useAuthStore();
  const router = useRouter();
  const [selectedListingId, setSelectedListingId] = useState<number | undefined>(undefined);

  const { data: analytics, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['owner-analytics', selectedListingId],
    queryFn: () => fetchOwnerAnalytics(selectedListingId),
    enabled: isAuthenticated,
  });

  const { data: notifData } = useQuery({
    queryKey: ['notifications-badge'],
    queryFn: () => fetchNotifications(5),
    enabled: isAuthenticated,
  });

  const cc = analytics?.commandCenter;
  const unreadNotifs = notifData?.unreadCount || 0;

  const handleLogout = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    await logout();
    router.replace('/(auth)/login');
  };

  const handleNavigate = (path: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push(path as any);
  };

  const sendWhatsAppReminder = (tenant: any) => {
    const cleanPhone = String(tenant.phone || '').replace(/\D/g, '').replace(/^91/, '');
    if (!cleanPhone) return;
    const msg = `Namaste ${tenant.name},\n\nFriendly reminder regarding your pending rent of ₹${(tenant.due || 0).toLocaleString('en-IN')} for ${cc?.forMonth || 'this month'} at ${tenant.listingTitle || 'your PG'}.\n\nPlease pay at the earliest and collect your digital receipt on PGSathi.`;
    Linking.openURL(`https://wa.me/91${cleanPhone.slice(-10)}?text=${encodeURIComponent(msg)}`);
  };

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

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
          style={{ paddingHorizontal: 20, paddingTop: 22, paddingBottom: 56, borderBottomLeftRadius: 34, borderBottomRightRadius: 34 }}
        >
          <View className="flex-row justify-between items-center mb-4">
            <View className="flex-1 pr-3">
              <Text className="text-primary-100 text-xs font-bold uppercase tracking-widest mb-1">
                {greeting} · Command Center
              </Text>
              <Text className="text-white text-2xl font-black tracking-tight" numberOfLines={1}>
                {user?.name || 'Owner'}
              </Text>
            </View>
            <View className="flex-row items-center gap-2">
              <TouchableOpacity
                onPress={() => handleNavigate('/(owner)/add-pg')}
                activeOpacity={0.85}
                className="bg-white/20 px-3 py-2 rounded-full flex-row items-center border border-white/25"
              >
                <Plus size={15} color="#fff" />
                <Text className="text-white text-xs font-bold ml-1">Add PG</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => handleNavigate('/(owner)/notifications')}
                activeOpacity={0.85}
                className="w-9 h-9 bg-white/15 rounded-full items-center justify-center border border-white/25 relative"
              >
                <Bell size={17} color="#fff" />
                {unreadNotifs > 0 && (
                  <View className="absolute -top-1 -right-1 w-4 h-4 bg-orange-500 rounded-full items-center justify-center">
                    <Text className="text-[9px] text-white font-bold">{unreadNotifs}</Text>
                  </View>
                )}
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleLogout}
                activeOpacity={0.85}
                className="w-9 h-9 bg-white/15 rounded-full items-center justify-center border border-white/25"
              >
                <LogOut size={16} color="#fff" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Property Filter Chips matching Web PropertyFilterSelect */}
          {cc?.listings && cc.listings.length > 0 && (
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <TouchableOpacity
                onPress={() => setSelectedListingId(undefined)}
                className={`px-3.5 py-1.5 rounded-full mr-2 border ${
                  !selectedListingId ? 'bg-white border-white' : 'bg-white/15 border-white/25'
                }`}
              >
                <Text className={`text-xs font-bold ${!selectedListingId ? 'text-primary-700' : 'text-white'}`}>
                  All PGs ({cc.listings.length})
                </Text>
              </TouchableOpacity>
              {cc.listings.map((l: any) => (
                <TouchableOpacity
                  key={l.id}
                  onPress={() => setSelectedListingId(l.id)}
                  className={`px-3.5 py-1.5 rounded-full mr-2 border ${
                    selectedListingId === l.id ? 'bg-white border-white' : 'bg-white/15 border-white/25'
                  }`}
                >
                  <Text className={`text-xs font-bold ${selectedListingId === l.id ? 'text-primary-700' : 'text-white'}`} numberOfLines={1}>
                    {l.title}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          )}
        </LinearGradient>

        <View className="px-5 -mt-9">
          {/* Row 1: Revenue & Occupancy KPIs */}
          <View className="flex-row gap-3 mb-3">
            {isLoading ? (
              <View className="flex-1 bg-white p-4 rounded-2xl border border-neutral-200/80" style={SHADOWS.card}>
                <Skeleton width={40} height={40} borderRadius={12} style={{ marginBottom: 12 }} />
                <Skeleton width={70} height={24} />
              </View>
            ) : (
              <StatCard
                label={`Rent (${cc?.collectionPct ?? 0}%)`}
                value={`₹${((cc?.collectedRent || 0) / 1000).toFixed(cc?.collectedRent >= 1000 ? 1 : 0)}k`}
                subtext={`of ₹${(cc?.expectedRent || 0).toLocaleString('en-IN')}`}
                icon={<IndianRupee size={19} color={COLORS.success} />}
                iconBgClass="bg-green-50"
                onPress={() => selectedListingId && handleNavigate(`/(owner)/manage/${selectedListingId}/payments`)}
              />
            )}

            {isLoading ? (
              <View className="flex-1 bg-white p-4 rounded-2xl border border-neutral-200/80" style={SHADOWS.card}>
                <Skeleton width={40} height={40} borderRadius={12} style={{ marginBottom: 12 }} />
                <Skeleton width={70} height={24} />
              </View>
            ) : (
              <StatCard
                label={`Occupancy (${cc?.occupancyPct ?? 0}%)`}
                value={`${cc?.occupiedBeds || 0}/${cc?.totalBeds || 0}`}
                subtext={`${cc?.vacantBeds || 0} vacant beds`}
                icon={<BedDouble size={19} color={COLORS.primary[600]} />}
                iconBgClass="bg-primary-50"
                onPress={() => handleNavigate('/(owner)/listings')}
              />
            )}
          </View>

          {/* Row 2: Leads & Views */}
          <View className="flex-row gap-3 mb-4">
            {isLoading ? (
              <View className="flex-1 bg-white p-4 rounded-2xl border border-neutral-200/80" style={SHADOWS.card}>
                <Skeleton width={40} height={40} borderRadius={12} style={{ marginBottom: 12 }} />
                <Skeleton width={60} height={24} />
              </View>
            ) : (
              <StatCard
                label="Leads (30d)"
                value={analytics?.stats?.leads30 || 0}
                subtext={`${analytics?.stats?.conversion || 0}% conv. rate`}
                icon={<Users size={19} color={COLORS.secondary} />}
                iconBgClass="bg-orange-50"
                onPress={() => handleNavigate('/(owner)/leads')}
              />
            )}

            {isLoading ? (
              <View className="flex-1 bg-white p-4 rounded-2xl border border-neutral-200/80" style={SHADOWS.card}>
                <Skeleton width={40} height={40} borderRadius={12} style={{ marginBottom: 12 }} />
                <Skeleton width={60} height={24} />
              </View>
            ) : (
              <StatCard
                label="Open Issues"
                value={cc?.openIssues || 0}
                subtext={`${analytics?.stats?.views || 0} PG views`}
                icon={<AlertCircle size={19} color={COLORS.error} />}
                iconBgClass="bg-red-50"
                onPress={() => handleNavigate('/(owner)/complaints')}
              />
            )}
          </View>

          {/* Monthly Cashflow Summary Card */}
          {cc && (
            <View className="bg-neutral-900 rounded-3xl p-4 mb-5 flex-row justify-between items-center" style={SHADOWS.card}>
              <View className="flex-1">
                <View className="flex-row items-center gap-1.5 mb-1">
                  <Wallet size={14} color="#a78bfa" />
                  <Text className="text-[10px] font-bold uppercase tracking-wider text-neutral-300">This Month Cashflow</Text>
                </View>
                <Text className="text-white text-xl font-black">
                  Net ₹{(cc.netProfit || 0).toLocaleString('en-IN')}
                </Text>
              </View>
              <View className="flex-row gap-4">
                <View className="items-end">
                  <Text className="text-[10px] text-neutral-400">Income</Text>
                  <Text className="text-green-400 font-bold text-xs">₹{(cc.monthIncome || 0).toLocaleString('en-IN')}</Text>
                </View>
                <View className="items-end">
                  <Text className="text-[10px] text-neutral-400">Expense</Text>
                  <Text className="text-orange-400 font-bold text-xs">₹{(cc.monthExpense || 0).toLocaleString('en-IN')}</Text>
                </View>
              </View>
            </View>
          )}

          {/* Pending Rent List with 1-Click WhatsApp Reminder (Matching Web Command Center) */}
          {cc?.pendingRentTenants && cc.pendingRentTenants.length > 0 && (
            <View className="mb-5">
              <View className="flex-row justify-between items-center mb-2.5 px-1">
                <Text className="text-base font-black text-neutral-900">
                  Pending Rent ({cc.pendingRentTenants.length})
                </Text>
                <Text className="text-xs font-bold text-orange-600">
                  ₹{(cc.pendingRent || 0).toLocaleString('en-IN')} due
                </Text>
              </View>
              <View className="bg-white rounded-3xl border border-neutral-200/80 overflow-hidden" style={SHADOWS.card}>
                {cc.pendingRentTenants.slice(0, 5).map((t: any, idx: number) => (
                  <View
                    key={t.id}
                    className={`p-3.5 flex-row items-center justify-between ${
                      idx < Math.min(cc.pendingRentTenants.length, 5) - 1 ? 'border-b border-neutral-100' : ''
                    }`}
                  >
                    <View className="flex-1 pr-2">
                      <Text className="font-bold text-neutral-900 text-sm" numberOfLines={1}>{t.name}</Text>
                      <Text className="text-[11px] text-neutral-500" numberOfLines={1}>
                        {t.listingTitle} · Due ₹{t.due.toLocaleString('en-IN')}
                      </Text>
                    </View>
                    <TouchableOpacity
                      onPress={() => sendWhatsAppReminder(t)}
                      className="bg-green-50 border border-green-200 px-3 py-1.5 rounded-xl flex-row items-center gap-1"
                    >
                      <MessageCircle size={13} color={COLORS.success} />
                      <Text className="text-[11px] font-bold text-green-700">Remind</Text>
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Per-PG Quick Comparison */}
          {cc?.perPgRows && cc.perPgRows.length > 0 && !selectedListingId && (
            <View className="mb-5">
              <View className="flex-row justify-between items-center mb-2.5 px-1">
                <Text className="text-base font-black text-neutral-900">Your Properties</Text>
                <TouchableOpacity onPress={() => handleNavigate('/(owner)/listings')}>
                  <Text className="text-xs font-bold text-primary-600">View All →</Text>
                </TouchableOpacity>
              </View>
              {cc.perPgRows.slice(0, 3).map((pg: any) => (
                <TouchableOpacity
                  key={pg.id}
                  onPress={() => handleNavigate(`/(owner)/manage/${pg.id}`)}
                  className="bg-white rounded-2xl p-4 mb-2.5 border border-neutral-200/80"
                  style={SHADOWS.card}
                >
                  <View className="flex-row justify-between items-center mb-2">
                    <Text className="font-extrabold text-neutral-900 text-sm flex-1 pr-2" numberOfLines={1}>{pg.title}</Text>
                    <StatusBadge label={pg.status} />
                  </View>
                  <View className="flex-row justify-between items-center pt-2 border-t border-neutral-100">
                    <Text className="text-xs text-neutral-500 font-semibold">
                      Beds: <Text className="text-neutral-900 font-bold">{pg.occupied}/{pg.beds}</Text> ({pg.occupancyPct}%)
                    </Text>
                    <Text className="text-xs text-neutral-500 font-semibold">
                      Collected: <Text className="text-green-700 font-bold">₹{pg.collected.toLocaleString('en-IN')}</Text>
                    </Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          )}

          {/* Quick Actions */}
          <Text className="text-base font-black text-neutral-900 mb-3 px-1">Operations & Tools</Text>
          <View className="bg-white rounded-3xl border border-neutral-200/80 overflow-hidden mb-10" style={SHADOWS.card}>
            <TouchableOpacity
              className="flex-row items-center p-4 border-b border-neutral-100"
              onPress={() => handleNavigate('/(owner)/listings')}
            >
              <View className="w-10 h-10 bg-primary-50 rounded-2xl items-center justify-center mr-3.5">
                <Building2 size={19} color={COLORS.primary[600]} />
              </View>
              <View className="flex-1">
                <Text className="text-sm font-bold text-neutral-900">Manage Properties</Text>
                <Text className="text-xs text-neutral-500 mt-0.5">Rooms, beds, bills, tenants & mess</Text>
              </View>
              <ChevronRight size={18} color={COLORS.neutral[300]} />
            </TouchableOpacity>

            <TouchableOpacity
              className="flex-row items-center p-4 border-b border-neutral-100"
              onPress={() => handleNavigate('/(owner)/leads')}
            >
              <View className="w-10 h-10 bg-green-50 rounded-2xl items-center justify-center mr-3.5">
                <MessageSquare size={19} color={COLORS.success} />
              </View>
              <View className="flex-1">
                <Text className="text-sm font-bold text-neutral-900">Leads & Enquiries</Text>
                <Text className="text-xs text-neutral-500 mt-0.5">Unlock leads, call & update pipeline</Text>
              </View>
              <ChevronRight size={18} color={COLORS.neutral[300]} />
            </TouchableOpacity>

            <TouchableOpacity
              className="flex-row items-center p-4 border-b border-neutral-100"
              onPress={() => handleNavigate('/(owner)/complaints')}
            >
              <View className="w-10 h-10 bg-orange-50 rounded-2xl items-center justify-center mr-3.5">
                <AlertCircle size={19} color={COLORS.accent} />
              </View>
              <View className="flex-1">
                <Text className="text-sm font-bold text-neutral-900">Complaints & Issues</Text>
                <Text className="text-xs text-neutral-500 mt-0.5">Resolve tenant complaints quickly</Text>
              </View>
              <ChevronRight size={18} color={COLORS.neutral[300]} />
            </TouchableOpacity>

            <TouchableOpacity
              className="flex-row items-center p-4 border-b border-neutral-100"
              onPress={() => handleNavigate('/(owner)/verification')}
            >
              <View className="w-10 h-10 bg-blue-50 rounded-2xl items-center justify-center mr-3.5">
                <ShieldCheck size={19} color="#2563eb" />
              </View>
              <View className="flex-1">
                <Text className="text-sm font-bold text-neutral-900">Police & KYC Verification</Text>
                <Text className="text-xs text-neutral-500 mt-0.5">Tenant Aadhaar & police verification wallet</Text>
              </View>
              <ChevronRight size={18} color={COLORS.neutral[300]} />
            </TouchableOpacity>

            <TouchableOpacity
              className="flex-row items-center p-4 border-b border-neutral-100"
              onPress={() => handleNavigate('/(owner)/subscription')}
            >
              <View className="w-10 h-10 bg-amber-50 rounded-2xl items-center justify-center mr-3.5">
                <Zap size={19} color={COLORS.warning} />
              </View>
              <View className="flex-1">
                <Text className="text-sm font-bold text-neutral-900">Subscription & Plans</Text>
                <Text className="text-xs text-neutral-500 mt-0.5">View active plan, usage & invoices</Text>
              </View>
              <ChevronRight size={18} color={COLORS.neutral[300]} />
            </TouchableOpacity>

            <TouchableOpacity
              className="flex-row items-center p-4"
              onPress={() => handleNavigate('/(owner)/analytics')}
            >
              <View className="w-10 h-10 bg-purple-50 rounded-2xl items-center justify-center mr-3.5">
                <TrendingUp size={19} color={COLORS.primary[700]} />
              </View>
              <View className="flex-1">
                <Text className="text-sm font-bold text-neutral-900">Analytics & Reports</Text>
                <Text className="text-xs text-neutral-500 mt-0.5">Lead sources, monthly trends & conversion</Text>
              </View>
              <ChevronRight size={18} color={COLORS.neutral[300]} />
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
