import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, ActivityIndicator, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { IndianRupee, ArrowDownRight, Clock, AlertTriangle } from 'lucide-react-native';
import { useQuery } from '@tanstack/react-query';
import { fetchPartnerEarnings } from '../../../src/services/partnerService';
import { ScreenHeader, EmptyState } from '../../../src/components';
import { COLORS, GRADIENTS, SHADOWS } from '../../../src/theme/tokens';

export default function PartnerEarningsScreen() {
  const router = useRouter();
  const [status, setStatus] = useState('');

  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['partner-earnings', status],
    queryFn: () => fetchPartnerEarnings(status, 1),
  });

  const summary = data?.summary || {};
  const earnings = data?.earnings || [];
  const kycGaps = data?.kycGaps || [];

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top']}>
      <ScreenHeader title="Earnings & Payouts" subtitle="Recurring commission history" />

      {isLoading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color={COLORS.primary[600]} />
        </View>
      ) : (
        <ScrollView
          className="flex-1"
          contentContainerStyle={{ padding: 20 }}
          refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => { refetch(); }} />}
        >
          <LinearGradient
            colors={[...GRADIENTS.darkCard]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{ borderRadius: 24, padding: 24, marginBottom: 20, ...SHADOWS.elevated }}
          >
            <View className="flex-row justify-between items-start mb-5">
              <View>
                <Text className="text-neutral-300 font-bold mb-1">Net Lifetime Earnings</Text>
                <Text className="text-3xl font-black text-white">₹{(summary.net || 0).toLocaleString('en-IN')}</Text>
              </View>
              <View className="bg-white/10 p-2.5 rounded-xl border border-white/15">
                <IndianRupee size={22} color="#22c55e" />
              </View>
            </View>

            <View className="flex-row items-center justify-between pt-4 border-t border-white/15">
              <View>
                <Text className="text-neutral-400 text-xs font-bold">Pending</Text>
                <Text className="text-white font-bold mt-1">₹{(summary.pending || 0).toLocaleString('en-IN')}</Text>
              </View>
              <View className="h-8 w-[1px] bg-white/15" />
              <View>
                <Text className="text-neutral-400 text-xs font-bold">Approved</Text>
                <Text className="text-white font-bold mt-1">₹{(summary.approved || 0).toLocaleString('en-IN')}</Text>
              </View>
              <View className="h-8 w-[1px] bg-white/15" />
              <View>
                <Text className="text-neutral-400 text-xs font-bold">Paid</Text>
                <Text className="text-green-400 font-bold mt-1">₹{(summary.paid || 0).toLocaleString('en-IN')}</Text>
              </View>
            </View>
          </LinearGradient>

          {kycGaps.length > 0 && (
            <TouchableOpacity
              onPress={() => router.push('/(partner)/settings')}
              className="bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-5 flex-row items-start"
            >
              <AlertTriangle size={18} color="#d97706" />
              <Text className="text-xs text-amber-800 ml-2 flex-1 leading-5 font-medium">
                Complete payout details ({kycGaps.join(', ')}) in Bank & Settings so payouts can be released.
              </Text>
            </TouchableOpacity>
          )}

          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-4">
            {[
              { label: 'All', val: '' },
              { label: 'Pending', val: 'PENDING' },
              { label: 'Approved', val: 'APPROVED' },
              { label: 'Paid', val: 'PAID' },
              { label: 'On Hold', val: 'ON_HOLD' },
            ].map((t) => (
              <TouchableOpacity
                key={t.label}
                onPress={() => setStatus(t.val)}
                className={`mr-2 px-3.5 py-2 rounded-xl border ${status === t.val ? 'bg-neutral-900 border-neutral-900' : 'bg-white border-neutral-200'}`}
              >
                <Text className={`text-xs font-bold ${status === t.val ? 'text-white' : 'text-neutral-700'}`}>{t.label}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <Text className="text-lg font-black text-neutral-900 mb-3">Commission History</Text>

          {earnings.length === 0 ? (
            <EmptyState
              icon={<IndianRupee size={26} color={COLORS.primary[600]} />}
              title="No Earnings Found"
              description="No commission entries match this filter yet."
            />
          ) : (
            earnings.map((item: any) => (
              <View key={item.id} className="bg-white p-4 rounded-2xl mb-3 border border-neutral-100 shadow-sm flex-row items-center justify-between">
                <View className="flex-row items-center flex-1 pr-2">
                  <View className={`w-10 h-10 rounded-full items-center justify-center mr-3 ${item.status === 'PAID' ? 'bg-green-50' : 'bg-orange-50'}`}>
                    {item.status === 'PAID' ? <ArrowDownRight size={18} color="#16a34a" /> : <Clock size={18} color="#ea580c" />}
                  </View>
                  <View className="flex-1">
                    <Text className="font-bold text-neutral-900 text-sm" numberOfLines={1}>
                      {item.owner?.name || 'Owner'} • {item.planNameSnapshot}
                    </Text>
                    <Text className="text-xs text-neutral-500">
                      {new Date(item.createdAt).toLocaleDateString('en-IN')} • {item.commissionRateSnapshot}
                    </Text>
                  </View>
                </View>
                <View className="items-end">
                  <Text className={`font-black ${item.status === 'PAID' ? 'text-green-600' : 'text-orange-600'}`}>
                    +₹{item.amount}
                  </Text>
                  <Text className="text-[10px] text-neutral-400 mt-0.5">{item.onHold ? 'ON HOLD' : item.status}</Text>
                </View>
              </View>
            ))
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
