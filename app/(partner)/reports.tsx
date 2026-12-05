import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, ActivityIndicator, RefreshControl, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { TrendingUp, Users, Building2, Download } from 'lucide-react-native';
import { useQuery } from '@tanstack/react-query';
import { fetchPartnerReports } from '../../src/services/partnerService';
import { WEB_URL } from '../../src/services/api';
import { ScreenHeader } from '../../src/components';
import { COLORS, SHADOWS } from '../../src/theme/tokens';

export default function PartnerReportsScreen() {
  const { data: report, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['partner-reports'],
    queryFn: fetchPartnerReports,
  });

  const stats = report?.stats || {};
  const funnel = report?.funnel || {};
  const monthly = report?.trend || [];

  const totalClicks = Number(funnel?.clicks ?? 0);
  const signups = Number(funnel?.signups ?? 0);
  const paidOwners = Number(funnel?.paidOwners ?? 0);
  const activePaidPgs = Number(stats?.paidPlanPgs ?? 0);
  const totalPgs = Number(stats?.totalPgs ?? 0);
  const conversionRate = Number(
    funnel?.signupToPaid ?? (totalPgs > 0 ? Math.round((activePaidPgs / totalPgs) * 100) : 0)
  );
  const lifetimeEarned = Number(stats?.netEarnings ?? stats?.totalEarnings ?? 0);

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top']}>
      <ScreenHeader title="Reports & Analytics" subtitle="Conversion metrics & monthly trend" />

      {isLoading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color={COLORS.primary[600]} />
        </View>
      ) : (
        <ScrollView
          className="flex-1"
          contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
          refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => { refetch(); }} />}
        >
          <View className="flex-row flex-wrap justify-between mb-5">
            <View className="bg-white p-4 rounded-2xl w-[48%] mb-3 border border-neutral-200/80" style={SHADOWS.card}>
              <View className="w-10 h-10 bg-blue-50 rounded-full items-center justify-center mb-3">
                <Users size={20} color="#2563eb" />
              </View>
              <Text className="text-neutral-500 text-xs font-bold mb-1">Conversion Rate</Text>
              <Text className="text-2xl font-black text-neutral-900">{conversionRate}%</Text>
            </View>

            <View className="bg-white p-4 rounded-2xl w-[48%] mb-3 border border-neutral-200/80" style={SHADOWS.card}>
              <View className="w-10 h-10 bg-green-50 rounded-full items-center justify-center mb-3">
                <TrendingUp size={20} color="#16a34a" />
              </View>
              <Text className="text-neutral-500 text-xs font-bold mb-1">Lifetime Earned</Text>
              <Text className="text-2xl font-black text-neutral-900">
                ₹{lifetimeEarned.toLocaleString('en-IN')}
              </Text>
            </View>

            <View className="bg-white p-4 rounded-2xl w-[48%] border border-neutral-200/80" style={SHADOWS.card}>
              <View className="w-10 h-10 bg-purple-50 rounded-full items-center justify-center mb-3">
                <Building2 size={20} color="#7c3aed" />
              </View>
              <Text className="text-neutral-500 text-xs font-bold mb-1">Total PGs Referred</Text>
              <Text className="text-2xl font-black text-neutral-900">{totalPgs}</Text>
            </View>

            <View className="bg-white p-4 rounded-2xl w-[48%] border border-neutral-200/80" style={SHADOWS.card}>
              <Text className="text-neutral-500 text-xs font-bold mb-1">Active Paid PGs</Text>
              <Text className="text-2xl font-black text-emerald-600">{activePaidPgs}</Text>
              <Text className="text-[11px] text-neutral-400 mt-1">
                {paidOwners} paid owners • {signups} signups ({totalClicks} clicks)
              </Text>
            </View>
          </View>

          <Text className="text-lg font-black text-neutral-900 mb-3">Monthly Breakdown</Text>
          {monthly.length === 0 ? (
            <View className="bg-white p-6 rounded-2xl border border-neutral-200/80 items-center mb-6">
              <Text className="text-neutral-400 text-sm text-center">
                Monthly trend data will appear as owners register PGs.
              </Text>
            </View>
          ) : (
            <View className="mb-6">
              {monthly.map((m: any, i: number) => (
                <View
                  key={i}
                  className="bg-white p-4 rounded-2xl mb-3 border border-neutral-200/80 flex-row justify-between items-center"
                  style={SHADOWS.card}
                >
                  <View>
                    <Text className="font-bold text-neutral-900">{m.month || m.label}</Text>
                    <Text className="text-xs text-neutral-500">
                      {m.registrations ?? m.pgs ?? m.count ?? 0} PGs registered
                    </Text>
                  </View>
                  <Text className="font-black text-green-600">
                    +₹{Number(m.earnings ?? m.amount ?? 0).toLocaleString('en-IN')}
                  </Text>
                </View>
              ))}
            </View>
          )}

          <Text className="text-lg font-black text-neutral-900 mb-3">Export Statement</Text>
          <View className="bg-white rounded-2xl p-4 border border-neutral-200/80" style={SHADOWS.card}>
            <Text className="text-xs text-neutral-500 mb-3">
              Download CSV, Excel, or PDF statements from your partner portal:
            </Text>
            <TouchableOpacity
              onPress={() => Linking.openURL(`${WEB_URL}/partner/reports`)}
              className="bg-primary-600 py-3.5 rounded-xl flex-row items-center justify-center gap-2"
            >
              <Download size={16} color="#fff" />
              <Text className="text-white font-bold text-sm">Open Export Center</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
