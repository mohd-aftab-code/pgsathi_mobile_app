import React from 'react';
import { View, Text, ScrollView, ActivityIndicator, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams } from 'expo-router';
import { TrendingUp, Users, Wallet, AlertCircle } from 'lucide-react-native';
import { useQuery } from '@tanstack/react-query';
import { fetchManageReports } from '../../../../src/services/ownerService';
import { ScreenHeader } from '../../../../src/components';
import { SHADOWS } from '../../../../src/theme/tokens';

export default function ReportsScreen() {
  const { id } = useLocalSearchParams();
  const listingIdStr = id ? String(id) : undefined;

  const { data: report, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['pg-reports', listingIdStr],
    queryFn: () => fetchManageReports(6, listingIdStr),
  });

  const cur = report?.current || {};
  const monthly = report?.monthly || [];

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top']}>
      <ScreenHeader
        title="Financial Reports"
        subtitle={cur.month ? `${cur.month} P&L and Occupancy` : 'Income, expenses & occupancy'}
      />

      {isLoading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#0284c7" />
        </View>
      ) : (
        <ScrollView
          className="flex-1"
          contentContainerStyle={{ padding: 20 }}
          refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => { refetch(); }} />}
        >
          <View className="flex-row flex-wrap justify-between mb-5">
            <View className="bg-white p-4 rounded-2xl w-[48%] mb-3 border border-neutral-200/80" style={SHADOWS.card}>
              <View className="w-10 h-10 bg-green-50 rounded-full items-center justify-center mb-3">
                <Wallet size={20} color="#16a34a" />
              </View>
              <Text className="text-neutral-500 text-xs font-bold mb-1">Income</Text>
              <Text className="text-xl font-black text-neutral-900">₹{(cur.income || 0).toLocaleString('en-IN')}</Text>
            </View>

            <View className="bg-white p-4 rounded-2xl w-[48%] mb-3 border border-neutral-200/80" style={SHADOWS.card}>
              <View className="w-10 h-10 bg-red-50 rounded-full items-center justify-center mb-3">
                <TrendingUp size={20} color="#dc2626" />
              </View>
              <Text className="text-neutral-500 text-xs font-bold mb-1">Expenses</Text>
              <Text className="text-xl font-black text-neutral-900">₹{(cur.expense || 0).toLocaleString('en-IN')}</Text>
            </View>

            <View className="bg-white p-4 rounded-2xl w-[48%] mb-4 border border-neutral-200/80" style={SHADOWS.card}>
              <Text className="text-neutral-500 text-xs font-bold mb-1">Net Profit</Text>
              <Text className={`text-xl font-black ${(cur.net || 0) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {(cur.net || 0) >= 0 ? '+' : ''}₹{(cur.net || 0).toLocaleString('en-IN')}
              </Text>
            </View>

            <View className="bg-white p-4 rounded-2xl w-[48%] mb-4 border border-neutral-200/80" style={SHADOWS.card}>
              <View className="flex-row items-center gap-1 mb-1">
                <AlertCircle size={13} color="#d97706" />
                <Text className="text-neutral-500 text-xs font-bold">Pending Rent</Text>
              </View>
              <Text className="text-xl font-black text-amber-600">
                ₹{(cur.pendingRent || 0).toLocaleString('en-IN')}
              </Text>
            </View>

            <View className="bg-white p-4 rounded-2xl w-full border border-neutral-200/80 mb-4" style={SHADOWS.card}>
              <View className="flex-row justify-between items-center mb-3">
                <View className="flex-row items-center">
                  <View className="w-10 h-10 bg-purple-50 rounded-full items-center justify-center mr-3">
                    <Users size={20} color="#9333ea" />
                  </View>
                  <View>
                    <Text className="text-neutral-500 text-xs font-bold">Occupancy Rate</Text>
                    <Text className="text-xl font-black text-neutral-900">{cur.occupancyPct || 0}%</Text>
                  </View>
                </View>
                <Text className="text-xs text-neutral-500 font-bold">
                  {cur.occupiedBeds || 0}/{cur.totalBeds || 0} Beds
                </Text>
              </View>
              <View className="h-2 bg-neutral-100 rounded-full w-full overflow-hidden">
                <View className="h-full bg-purple-600 rounded-full" style={{ width: `${cur.occupancyPct || 0}%` }} />
              </View>
            </View>
          </View>

          <Text className="text-lg font-black text-neutral-900 mb-3">6-Month Income vs Expense</Text>
          {monthly.map((m: any) => (
            <View key={m.month} className="bg-white p-4 rounded-2xl mb-3 border border-neutral-200/80 flex-row justify-between items-center" style={SHADOWS.card}>
              <View>
                <Text className="font-bold text-neutral-900">{m.month}</Text>
                <Text className="text-xs text-neutral-500">
                  In: ₹{m.income.toLocaleString('en-IN')} • Out: ₹{m.expense.toLocaleString('en-IN')}
                </Text>
              </View>
              <Text className={`font-black text-base ${m.net >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {m.net >= 0 ? '+' : ''}₹{m.net.toLocaleString('en-IN')}
              </Text>
            </View>
          ))}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
