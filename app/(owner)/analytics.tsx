import React from 'react';
import { View, Text, ScrollView, ActivityIndicator, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { TrendingUp, Users, Eye, Building2 } from 'lucide-react-native';
import { useQuery } from '@tanstack/react-query';
import { fetchOwnerAnalytics } from '../../src/services/ownerService';
import { useAuthStore } from '../../src/store/authStore';
import { ScreenHeader } from '../../src/components';
import { COLORS, SHADOWS } from '../../src/theme/tokens';

export default function Analytics() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  const { data: analytics, isLoading, error, refetch, isRefetching } = useQuery({
    queryKey: ['owner-analytics'],
    queryFn: () => fetchOwnerAnalytics(),
    enabled: isAuthenticated,
  });

  const stats = analytics?.stats || {};
  const trend = analytics?.trend || [];
  const sources = analytics?.sources || [];
  const maxTrend = Math.max(1, ...trend.map((t: any) => t.leads || 0));

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top']}>
      <ScreenHeader title="Performance Analytics" subtitle="Views, lead trends & sources" />

      {isLoading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#7c3aed" />
        </View>
      ) : error ? (
        <View className="flex-1 justify-center items-center px-6">
          <Text className="text-red-500 text-center font-bold">Failed to load analytics.</Text>
        </View>
      ) : (
        <ScrollView
          className="flex-1 px-5 pt-6"
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => { refetch(); }} />}
        >
          <View className="flex-row flex-wrap justify-between mb-6">
            <View className="bg-white w-[48%] p-4 rounded-2xl mb-4 border border-neutral-200/80" style={SHADOWS.card}>
              <View className="w-10 h-10 rounded-full bg-blue-50 items-center justify-center mb-3">
                <Eye size={20} color="#2563eb" />
              </View>
              <Text className="text-2xl font-black text-neutral-900 mb-1">{(stats.views || 0).toLocaleString()}</Text>
              <Text className="text-xs font-bold text-neutral-500 uppercase">Total Views</Text>
            </View>

            <View className="bg-white w-[48%] p-4 rounded-2xl mb-4 border border-neutral-200/80" style={SHADOWS.card}>
              <View className="w-10 h-10 rounded-full bg-orange-50 items-center justify-center mb-3">
                <Users size={20} color="#ea580c" />
              </View>
              <Text className="text-2xl font-black text-neutral-900 mb-1">{stats.leads30 || 0}</Text>
              <Text className="text-xs font-bold text-neutral-500 uppercase">Leads (30d)</Text>
            </View>

            <View className="bg-white w-[48%] p-4 rounded-2xl border border-neutral-200/80" style={SHADOWS.card}>
              <View className="w-10 h-10 rounded-full bg-emerald-50 items-center justify-center mb-3">
                <Building2 size={20} color="#059669" />
              </View>
              <Text className="text-2xl font-black text-neutral-900 mb-1">{stats.totalListings || 0}</Text>
              <Text className="text-xs font-bold text-neutral-500 uppercase">Total PGs</Text>
            </View>

            <View className="bg-white w-[48%] p-4 rounded-2xl border border-neutral-200/80" style={SHADOWS.card}>
              <View className="w-10 h-10 rounded-full bg-primary-50 items-center justify-center mb-3">
                <TrendingUp size={20} color={COLORS.primary[600]} />
              </View>
              <Text className="text-2xl font-black text-neutral-900 mb-1">{stats.conversion || 0}%</Text>
              <Text className="text-xs font-bold text-neutral-500 uppercase">Conversion</Text>
            </View>
          </View>

          {/* Monthly Trend */}
          <View className="bg-white p-5 rounded-3xl border border-neutral-200/80 mb-6" style={SHADOWS.card}>
            <Text className="text-base font-black text-neutral-900 mb-4">Last 6 Months Leads</Text>
            {trend.map((pt: any) => (
              <View key={pt.month} className="mb-3">
                <View className="flex-row justify-between mb-1">
                  <Text className="text-xs font-bold text-neutral-600">{pt.month}</Text>
                  <Text className="text-xs font-black text-violet-700">{pt.leads} leads</Text>
                </View>
                <View className="h-2.5 bg-neutral-100 rounded-full overflow-hidden">
                  <View
                    className="h-full bg-violet-600 rounded-full"
                    style={{ width: `${Math.max(4, Math.round((pt.leads / maxTrend) * 100))}%` }}
                  />
                </View>
              </View>
            ))}
          </View>

          {/* Lead Sources */}
          {sources.length > 0 && (
            <View className="bg-white p-5 rounded-3xl border border-neutral-200/80 mb-10" style={SHADOWS.card}>
              <Text className="text-base font-black text-neutral-900 mb-3">Lead Sources</Text>
              {sources.map((s: any, i: number) => (
                <View key={i} className="flex-row justify-between py-2.5 border-b border-neutral-100">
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
