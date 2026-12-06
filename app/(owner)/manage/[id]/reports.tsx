import React, { useMemo, useState } from 'react';
import { View, Text, ScrollView, ActivityIndicator, RefreshControl, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter, useSegments } from 'expo-router';
import { Users, Calendar, Infinity, ArrowDownLeft, ArrowUpRight, Plus, Zap, PiggyBank, ChevronLeft, ChevronRight, Landmark } from 'lucide-react-native';
import { useQuery } from '@tanstack/react-query';
import { fetchManageReports, fetchManagePayments } from '../../../../src/services/ownerService';
import { ScreenHeader, PropertySwitcher } from '../../../../src/components';
import { COLORS, GRADIENTS, SHADOWS } from '../../../../src/theme/tokens';
import { useOwnerStore } from '../../../../src/store/ownerStore';

export default function ReportsScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const segments = useSegments();
  const isManager = segments[0] === '(manager)';
  const base = isManager ? '/(manager)' : '/(owner)';
  const setSelectedListingId = useOwnerStore((s) => s.setSelectedListingId);
  const listingIdStr = id ? String(id) : undefined;
  const [selectedMonthIdx, setSelectedMonthIdx] = useState<number | null>(null);

  const { data: report, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['pg-reports', listingIdStr],
    queryFn: () => fetchManageReports(6, listingIdStr),
  });

  const { data: payments } = useQuery({
    queryKey: ['pg-payments', listingIdStr],
    queryFn: () => fetchManagePayments(listingIdStr),
  });

  const cur = report?.current || {};
  const monthly = report?.monthly || [];
  const activeIdx = selectedMonthIdx !== null ? selectedMonthIdx : Math.max(0, monthly.length - 1);
  const activeMonthData = monthly[activeIdx] || {
    month: cur.month || 'Current',
    income: cur.income || 0,
    expense: cur.expense || 0,
    net: cur.net || 0,
  };

  const paymentBreakdown = useMemo(() => {
    const list = (payments || []).filter((p: any) => !p.voided);
    let upi = 0;
    let cash = 0;
    let bank = 0;
    list.forEach((p: any) => {
      if (p.mode === 'CASH') cash += p.amount || 0;
      else if (p.mode === 'BANK_TRANSFER') bank += p.amount || 0;
      else upi += p.amount || 0;
    });
    const total = Math.max(1, upi + cash + bank);
    return {
      upi,
      cash,
      bank,
      upiPct: Math.round((upi / total) * 100),
      cashPct: Math.round((cash / total) * 100),
      bankPct: Math.round((bank / total) * 100),
      hasAny: upi + cash + bank > 0,
      recent: list.slice(0, 5),
    };
  }, [payments]);
  const total6Income = monthly.reduce((sum: number, m: any) => sum + (m.income || 0), 0);
  const maxMonthIncome = Math.max(1, ...monthly.map((m: any) => m.income || 0));
  const incomePct =
    (cur.income || 0) + (cur.expense || 0) > 0
      ? Math.round(((cur.income || 0) / ((cur.income || 0) + (cur.expense || 0))) * 100)
      : 100;

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top']}>
      <ScreenHeader
        title="Revenue"
        subtitle={cur.month ? `${cur.month} Financial Overview` : 'Income, expenses & occupancy'}
      />

      {!isManager && (
        <PropertySwitcher
          variant="bar"
          allowAll={false}
          valueId={Number(id) || undefined}
          onSelectProperty={(pg) => {
            if (pg && String(pg.id) !== String(id)) {
              setSelectedListingId(pg.id);
              router.replace(`/(owner)/manage/${pg.id}/reports` as any);
            }
          }}
        />
      )}

      {isLoading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color={COLORS.primary[600]} />
        </View>
      ) : (
        <>
          <ScrollView
            className="flex-1 px-4 pt-4"
            contentContainerStyle={{ paddingBottom: 100 }}
            showsVerticalScrollIndicator={false}
            refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => { refetch(); }} />}
          >
            {/* Violet Gradient Hero Revenue Card matching Screenshot 37 */}
            <View className="rounded-3xl overflow-hidden mb-4" style={SHADOWS.elevated}>
              <LinearGradient
                colors={[...GRADIENTS.primary]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={{ padding: 20 }}
              >
                <Text className="text-[11px] font-bold uppercase tracking-widest text-primary-100 mb-1">
                  {cur.month || 'THIS MONTH'} · RENT COLLECTED
                </Text>
                <Text className="text-4xl font-black text-white">
                  ₹{(cur.income || 0).toLocaleString('en-IN')}
                </Text>
                <View className="self-start mt-3 bg-white/15 border border-white/20 px-3 py-1.5 rounded-full flex-row items-center gap-1.5">
                  <Zap size={13} color="#fde047" />
                  <Text className="text-xs font-bold text-white">
                    Pending ₹{(cur.pendingRent || 0).toLocaleString('en-IN')}
                  </Text>
                </View>
              </LinearGradient>
            </View>

            {/* Side-by-side KPI Cards matching Screenshot 37 */}
            <View className="flex-row gap-3 mb-4">
              <View className="flex-1 bg-white p-4 rounded-3xl border border-neutral-200/80" style={SHADOWS.card}>
                <View className="w-10 h-10 bg-primary-50 rounded-xl items-center justify-center mb-3">
                  <Calendar size={18} color={COLORS.primary[600]} />
                </View>
                <Text className="text-xl font-black text-neutral-900">
                  ₹{(cur.income || 0).toLocaleString('en-IN')}
                </Text>
                <Text className="text-xs text-neutral-500 font-medium mt-0.5">This month</Text>
              </View>

              <View className="flex-1 bg-white p-4 rounded-3xl border border-neutral-200/80" style={SHADOWS.card}>
                <View className="w-10 h-10 bg-neutral-100 rounded-xl items-center justify-center mb-3">
                  <Infinity size={18} color={COLORS.neutral[700]} />
                </View>
                <Text className="text-xl font-black text-neutral-900">
                  ₹{total6Income.toLocaleString('en-IN')}
                </Text>
                <Text className="text-xs text-neutral-500 font-medium mt-0.5">Last 6 months</Text>
              </View>
            </View>

            {/* Income vs Expense Strip matching Screenshot 37-38 */}
            <Text className="text-sm font-black text-neutral-900 mb-2.5 px-1">Income vs expense</Text>
            <View className="flex-row gap-3 mb-2.5">
              <View className="flex-1 bg-white p-4 rounded-2xl border border-neutral-200/80 flex-row items-center gap-3" style={SHADOWS.card}>
                <View className="w-9 h-9 rounded-full bg-green-50 items-center justify-center">
                  <ArrowDownLeft size={16} color={COLORS.success} />
                </View>
                <View>
                  <Text className="text-[11px] text-neutral-500 font-medium">Income</Text>
                  <Text className="text-base font-black text-green-600">
                    ₹{(cur.income || 0).toLocaleString('en-IN')}
                  </Text>
                </View>
              </View>

              <View className="flex-1 bg-white p-4 rounded-2xl border border-neutral-200/80 flex-row items-center gap-3" style={SHADOWS.card}>
                <View className="w-9 h-9 rounded-full bg-primary-50 items-center justify-center">
                  <ArrowUpRight size={16} color={COLORS.primary[600]} />
                </View>
                <View>
                  <Text className="text-[11px] text-neutral-500 font-medium">Expenses</Text>
                  <Text className="text-base font-black text-primary-700">
                    ₹{(cur.expense || 0).toLocaleString('en-IN')}
                  </Text>
                </View>
              </View>
            </View>
            <View className="h-2 bg-red-500 rounded-full overflow-hidden mb-5">
              <View className="h-full bg-primary-600 rounded-full" style={{ width: `${incomePct}%` }} />
            </View>

            {/* Profit Overview Card with Month Switcher matching Screenshot 38 */}
            <Text className="text-sm font-black text-neutral-900 mb-2.5 px-1">Profit overview</Text>
            <View className="bg-white rounded-3xl p-5 border border-neutral-200/80 mb-5" style={SHADOWS.card}>
              <View className="flex-row items-center justify-between mb-3">
                <View className="flex-row items-center gap-2.5">
                  <View className="w-10 h-10 rounded-xl bg-primary-50 items-center justify-center">
                    <PiggyBank size={19} color={COLORS.primary[600]} />
                  </View>
                  <Text className="text-base font-black text-neutral-900">PG profit</Text>
                </View>
                <View className="flex-row items-center bg-neutral-100 rounded-full px-2 py-1 gap-2">
                  <TouchableOpacity
                    disabled={activeIdx <= 0}
                    onPress={() => setSelectedMonthIdx(Math.max(0, activeIdx - 1))}
                    className="p-0.5"
                  >
                    <ChevronLeft size={14} color={activeIdx <= 0 ? COLORS.neutral[300] : COLORS.neutral[700]} />
                  </TouchableOpacity>
                  <Text className="text-xs font-bold text-neutral-700">{activeMonthData.month}</Text>
                  <TouchableOpacity
                    disabled={activeIdx >= monthly.length - 1}
                    onPress={() => setSelectedMonthIdx(Math.min(monthly.length - 1, activeIdx + 1))}
                    className="p-0.5"
                  >
                    <ChevronRight size={14} color={activeIdx >= monthly.length - 1 ? COLORS.neutral[300] : COLORS.neutral[700]} />
                  </TouchableOpacity>
                </View>
              </View>

              <Text className="text-[10px] font-bold uppercase tracking-wider text-green-700">NET PROFIT</Text>
              <Text className={`text-3xl font-black mb-4 ${(activeMonthData.net || 0) >= 0 ? 'text-neutral-900' : 'text-red-600'}`}>
                {(activeMonthData.net || 0) >= 0 ? '+' : ''}₹{(activeMonthData.net || 0).toLocaleString('en-IN')}
              </Text>

              <View className="flex-row gap-3">
                <View className="flex-1 bg-green-50 border border-green-100 rounded-2xl p-3.5">
                  <Text className="text-[11px] font-semibold text-green-800 mb-1">Rent collected</Text>
                  <Text className="text-base font-black text-green-700">₹{(activeMonthData.income || 0).toLocaleString('en-IN')}</Text>
                </View>
                <View className="flex-1 bg-red-50 border border-red-100 rounded-2xl p-3.5">
                  <Text className="text-[11px] font-semibold text-red-800 mb-1">Expenses</Text>
                  <Text className="text-base font-black text-red-600">₹{(activeMonthData.expense || 0).toLocaleString('en-IN')}</Text>
                </View>
              </View>
            </View>

            {/* How Residents Paid & Recent Payments matching Screenshot 39-40 */}
            {paymentBreakdown.hasAny && (
              <>
                <Text className="text-sm font-black text-neutral-900 mb-2.5 px-1">How residents paid</Text>
                <View className="bg-white rounded-3xl p-5 border border-neutral-200/80 mb-5" style={SHADOWS.card}>
                  <View className="h-3 bg-neutral-100 rounded-full overflow-hidden flex-row mb-4">
                    {paymentBreakdown.upiPct > 0 && (
                      <View className="h-full bg-primary-600" style={{ width: `${paymentBreakdown.upiPct}%` }} />
                    )}
                    {paymentBreakdown.cashPct > 0 && (
                      <View className="h-full bg-emerald-500" style={{ width: `${paymentBreakdown.cashPct}%` }} />
                    )}
                    {paymentBreakdown.bankPct > 0 && (
                      <View className="h-full bg-blue-500" style={{ width: `${paymentBreakdown.bankPct}%` }} />
                    )}
                  </View>

                  {[
                    { label: 'UPI Direct', val: paymentBreakdown.upi, pct: paymentBreakdown.upiPct, dot: 'bg-primary-600' },
                    { label: 'Cash', val: paymentBreakdown.cash, pct: paymentBreakdown.cashPct, dot: 'bg-emerald-500' },
                    { label: 'Bank Transfer', val: paymentBreakdown.bank, pct: paymentBreakdown.bankPct, dot: 'bg-blue-500' },
                  ].map((row, idx) => (
                    <View key={row.label} className={`flex-row items-center justify-between py-2 ${idx < 2 ? 'border-b border-neutral-100' : ''}`}>
                      <View className="flex-row items-center gap-2">
                        <View className={`w-2.5 h-2.5 rounded-full ${row.dot}`} />
                        <Text className="text-xs font-semibold text-neutral-700">{row.label}</Text>
                      </View>
                      <View className="flex-row items-center gap-4">
                        <Text className="text-xs font-black text-neutral-900">₹{row.val.toLocaleString('en-IN')}</Text>
                        <Text className="text-xs font-semibold text-neutral-400 w-9 text-right">{row.pct}%</Text>
                      </View>
                    </View>
                  ))}
                </View>

                {paymentBreakdown.recent.length > 0 && (
                  <>
                    <Text className="text-sm font-black text-neutral-900 mb-2.5 px-1">Recent payments</Text>
                    <View className="bg-white rounded-3xl border border-neutral-200/80 overflow-hidden mb-5" style={SHADOWS.card}>
                      {paymentBreakdown.recent.map((p: any, idx: number) => (
                        <View
                          key={p.id}
                          className={`p-4 flex-row items-center justify-between ${
                            idx < paymentBreakdown.recent.length - 1 ? 'border-b border-neutral-100' : ''
                          }`}
                        >
                          <View className="flex-row items-center gap-3 flex-1 pr-2">
                            <View className="w-10 h-10 rounded-xl bg-primary-50 items-center justify-center">
                              <Landmark size={17} color={COLORS.primary[600]} />
                            </View>
                            <View className="flex-1">
                              <Text className="text-sm font-bold text-neutral-900" numberOfLines={1}>
                                {p.mode} • {p.tenant?.name || 'Resident'}
                              </Text>
                              <Text className="text-[11px] text-neutral-500 mt-0.5">
                                {new Date(p.paidOn).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}
                              </Text>
                            </View>
                          </View>
                          <Text className="text-sm font-black text-green-600">+₹{(p.amount || 0).toLocaleString('en-IN')}</Text>
                        </View>
                      ))}
                    </View>
                  </>
                )}
              </>
            )}

            {/* Occupancy Card */}
            <View className="bg-white p-4 rounded-3xl border border-neutral-200/80 mb-5" style={SHADOWS.card}>
              <View className="flex-row justify-between items-center mb-3">
                <View className="flex-row items-center">
                  <View className="w-10 h-10 bg-primary-50 rounded-xl items-center justify-center mr-3">
                    <Users size={19} color={COLORS.primary[600]} />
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
              <View className="h-2.5 bg-neutral-100 rounded-full w-full overflow-hidden">
                <View className="h-full bg-primary-600 rounded-full" style={{ width: `${cur.occupancyPct || 0}%` }} />
              </View>
            </View>

            {/* Rent Trend & 6-Month History */}
            <Text className="text-sm font-black text-neutral-900 mb-2.5 px-1">6-Month Rent & Profit</Text>
            {monthly.map((m: any) => (
              <View key={m.month} className="bg-white p-4 rounded-2xl mb-3 border border-neutral-200/80" style={SHADOWS.card}>
                <View className="flex-row justify-between items-center mb-2">
                  <View>
                    <Text className="font-black text-neutral-900">{m.month}</Text>
                    <Text className="text-xs text-neutral-500 mt-0.5">
                      In: ₹{m.income.toLocaleString('en-IN')} • Out: ₹{m.expense.toLocaleString('en-IN')}
                    </Text>
                  </View>
                  <Text className={`font-black text-base ${m.net >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {m.net >= 0 ? '+' : ''}₹{m.net.toLocaleString('en-IN')}
                  </Text>
                </View>
                <View className="h-2 bg-neutral-100 rounded-full overflow-hidden">
                  <View
                    className="h-full bg-primary-600 rounded-full"
                    style={{ width: `${Math.max(4, Math.round(((m.income || 0) / maxMonthIncome) * 100))}%` }}
                  />
                </View>
              </View>
            ))}
          </ScrollView>

          {id ? (
            <TouchableOpacity
              onPress={() => router.push(`${base}/manage/${id}/expenses` as any)}
              style={SHADOWS.elevated}
              className="absolute bottom-5 right-5 bg-primary-600 px-5 py-3.5 rounded-2xl flex-row items-center gap-1.5"
            >
              <Plus size={18} color="#fff" />
              <Text className="text-white font-black text-sm">Add Expense</Text>
            </TouchableOpacity>
          ) : null}
        </>
      )}
    </SafeAreaView>
  );
}
