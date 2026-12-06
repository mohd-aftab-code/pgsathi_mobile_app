import React from 'react';
import { View, Text, ScrollView, ActivityIndicator, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { TrendingUp, Users, Eye, Building2, ArrowDownLeft, ArrowUpRight, Zap } from 'lucide-react-native';
import { useQuery } from '@tanstack/react-query';
import { fetchOwnerAnalytics } from '../../src/services/ownerService';
import { useAuthStore } from '../../src/store/authStore';
import { useOwnerStore } from '../../src/store/ownerStore';
import { PropertySwitcher, ScreenHeader } from '../../src/components';
import { COLORS, GRADIENTS, SHADOWS } from '../../src/theme/tokens';

export default function Analytics() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const { selectedListingId } = useOwnerStore();

  const { data: analytics, isLoading, error, refetch, isRefetching } = useQuery({
    queryKey: ['owner-analytics', selectedListingId],
    queryFn: () => fetchOwnerAnalytics(selectedListingId),
    enabled: isAuthenticated,
  });

  const stats = analytics?.stats || {};
  const cc = analytics?.commandCenter || {};
  const trend = analytics?.trend || [];
  const sources = analytics?.sources || [];
  const maxTrend = Math.max(1, ...trend.map((t: any) => t.leads || 0));

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top']}>
      <ScreenHeader title="Revenue & Analytics" subtitle="Views, cashflow & 6-month conversion" />
      <PropertySwitcher variant="bar" />

      {isLoading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color={COLORS.primary[600]} />
        </View>
      ) : error ? (
        <View className="flex-1 justify-center items-center px-6">
          <Text className="text-red-500 text-center font-bold">Failed to load analytics.</Text>
        </View>
      ) : (
        <ScrollView
          className="flex-1 px-4 pt-4"
          contentContainerStyle={{ paddingBottom: 36 }}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => { refetch(); }} />}
        >
          {/* Violet Gradient Revenue & Views Hero Card matching Screenshot 37 */}
          <View className="rounded-3xl overflow-hidden mb-4" style={SHADOWS.elevated}>
            <LinearGradient
              colors={[...GRADIENTS.primary]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={{ padding: 20 }}
            >
              <Text className="text-[11px] font-bold uppercase tracking-widest text-primary-100 mb-1">
                {cc.forMonth || 'THIS MONTH'} · RENT COLLECTED
              </Text>
              <Text className="text-4xl font-black text-white">
                ₹{(cc.collectedRent || 0).toLocaleString('en-IN')}
              </Text>
              <View className="self-start mt-3 bg-white/15 border border-white/20 px-3 py-1.5 rounded-full flex-row items-center gap-1.5">
                <Zap size={13} color="#fde047" />
                <Text className="text-xs font-bold text-white">
                  {cc.occupancyPct ?? 0}% Occupancy • {(stats.views || 0).toLocaleString()} PG Views
                </Text>
              </View>
            </LinearGradient>
          </View>

          {/* Two Side-by-Side Metric Cards */}
          <View className="flex-row gap-3 mb-4">
            <View className="flex-1 bg-white p-4 rounded-3xl border border-neutral-200/80" style={SHADOWS.card}>
              <View className="w-10 h-10 rounded-xl bg-blue-50 items-center justify-center mb-3">
                <Eye size={19} color="#2563eb" />
              </View>
              <Text className="text-2xl font-black text-neutral-900">{(stats.views || 0).toLocaleString()}</Text>
              <Text className="text-xs font-semibold text-neutral-500 mt-0.5">Total Views</Text>
            </View>

            <View className="flex-1 bg-white p-4 rounded-3xl border border-neutral-200/80" style={SHADOWS.card}>
              <View className="w-10 h-10 rounded-xl bg-orange-50 items-center justify-center mb-3">
                <Users size={19} color="#ea580c" />
              </View>
              <Text className="text-2xl font-black text-neutral-900">{stats.leads30 || 0}</Text>
              <Text className="text-xs font-semibold text-neutral-500 mt-0.5">Leads (30d) • {stats.conversion || 0}%</Text>
            </View>
          </View>

          {/* Profit Overview Card matching Screenshot 38 */}
          <View className="bg-white rounded-3xl p-5 border border-neutral-200/80 mb-5" style={SHADOWS.card}>
            <View className="flex-row items-center justify-between mb-3">
              <View className="flex-row items-center gap-2.5">
                <View className="w-10 h-10 rounded-xl bg-primary-50 items-center justify-center">
                  <Building2 size={18} color={COLORS.primary[600]} />
                </View>
                <Text className="text-base font-black text-neutral-900">Portfolio Cashflow</Text>
              </View>
              <View className="bg-neutral-100 px-3 py-1 rounded-full">
                <Text className="text-xs font-bold text-neutral-700">{stats.totalListings || 0} PGs</Text>
              </View>
            </View>

            <Text className="text-[10px] font-bold uppercase tracking-wider text-green-700">NET PROFIT</Text>
            <Text className="text-3xl font-black text-neutral-900 mb-4">
              +₹{(cc.netProfit || 0).toLocaleString('en-IN')}
            </Text>

            <View className="flex-row gap-3">
              <View className="flex-1 bg-green-50 border border-green-100 rounded-2xl p-3.5">
                <View className="flex-row items-center gap-1 mb-1">
                  <ArrowDownLeft size={13} color={COLORS.success} />
                  <Text className="text-[11px] font-semibold text-green-800">Rent collected</Text>
                </View>
                <Text className="text-base font-black text-green-700">
                  ₹{(cc.monthIncome || 0).toLocaleString('en-IN')}
                </Text>
              </View>
              <View className="flex-1 bg-red-50 border border-red-100 rounded-2xl p-3.5">
                <View className="flex-row items-center gap-1 mb-1">
                  <ArrowUpRight size={13} color={COLORS.error} />
                  <Text className="text-[11px] font-semibold text-red-800">Expenses</Text>
                </View>
                <Text className="text-base font-black text-red-600">
                  ₹{(cc.monthExpense || 0).toLocaleString('en-IN')}
                </Text>
              </View>
            </View>
          </View>

          {/* 6-Month Lead Trend */}
          <Text className="text-base font-black text-neutral-900 mb-3 px-1">Lead Trend (Last 6 Months)</Text>
          <View className="bg-white p-5 rounded-3xl border border-neutral-200/80 mb-5" style={SHADOWS.card}>
            {trend.map((pt: any) => (
              <View key={pt.month} className="mb-3.5">
                <View className="flex-row justify-between mb-1.5">
                  <Text className="text-xs font-bold text-neutral-600">{pt.month}</Text>
                  <Text className="text-xs font-black text-primary-700">{pt.leads} leads</Text>
                </View>
                <View className="h-2.5 bg-neutral-100 rounded-full overflow-hidden">
                  <View
                    className="h-full bg-primary-600 rounded-full"
                    style={{ width: `${Math.max(5, Math.round((pt.leads / maxTrend) * 100))}%` }}
                  />
                </View>
              </View>
            ))}
          </View>

          {/* Lead Sources */}
          {sources.length > 0 && (
            <View className="bg-white p-5 rounded-3xl border border-neutral-200/80 mb-6" style={SHADOWS.card}>
              <Text className="text-base font-black text-neutral-900 mb-3">Lead Sources</Text>
              {sources.map((s: any, i: number) => (
                <View
                  key={i}
                  className={`flex-row justify-between py-2.5 ${i < sources.length - 1 ? 'border-b border-neutral-100' : ''}`}
                >
                  <Text className="text-sm font-semibold text-neutral-700">{s.name || 'DIRECT'}</Text>
                  <Text className="text-sm font-black text-neutral-900">{s.count}</Text>
                </View>
              ))}
            </View>
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
