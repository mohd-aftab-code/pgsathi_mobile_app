import React from 'react';
import { View, Text, FlatList, ActivityIndicator, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { ArrowDownRight, CheckCircle2, Receipt } from 'lucide-react-native';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { fetchTenantRent } from '../../../src/services/listingService';
import { useAuthStore } from '../../../src/store/authStore';
import { ScreenHeader, StatusBadge, EmptyState } from '../../../src/components';
import { COLORS, GRADIENTS, SHADOWS } from '../../../src/theme/tokens';

export default function TenantRent() {
  const router = useRouter();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['tenant-rent'],
    queryFn: fetchTenantRent,
    enabled: isAuthenticated,
  });

  const pendingAmount = data?.pendingAmount ?? 0;
  const dueDateLabel = data?.dueDateLabel;
  const payments = data?.payments || [];
  const bills = data?.bills || [];

  const renderTransaction = ({ item }: { item: any }) => (
    <View className="flex-row items-center justify-between py-4 border-b border-neutral-100">
      <View className="flex-row items-center gap-3 flex-1 pr-2">
        <View className="w-10 h-10 rounded-full bg-green-50 items-center justify-center">
          <ArrowDownRight size={20} color="#16a34a" />
        </View>
        <View className="flex-1">
          <Text className="font-bold text-neutral-900 text-base">{item.type} ({item.mode})</Text>
          <Text className="text-xs text-neutral-500 mt-0.5">
            {new Date(item.paidOn).toLocaleDateString('en-IN')} {item.receiptNo ? `• ${item.receiptNo}` : ''}
          </Text>
        </View>
      </View>
      <View className="items-end">
        <Text className="font-bold text-neutral-900 text-base">₹{item.amount?.toLocaleString('en-IN')}</Text>
        <View className="flex-row items-center mt-1">
          <CheckCircle2 size={12} color="#16a34a" />
          <Text className="text-xs text-green-600 font-bold ml-1">{item.status || 'PAID'}</Text>
        </View>
      </View>
    </View>
  );

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top']}>
      <ScreenHeader
        title="Rent & Receipts"
        subtitle="Manage monthly rent and view payment receipts"
        showBack={false}
      />

      {!isAuthenticated ? (
        <View className="flex-1 justify-center px-5">
          <EmptyState
            icon={<Receipt size={28} color={COLORS.primary[600]} />}
            title="Login Required"
            description="Please log in to view your rent bills and payment receipts."
            actionLabel="Login"
            onAction={() => router.push('/(auth)/login')}
          />
        </View>
      ) : isLoading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color={COLORS.primary[600]} />
        </View>
      ) : (
        <FlatList
          data={payments}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderTransaction}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => { refetch(); }} />}
          contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 16, paddingBottom: 32 }}
          ListHeaderComponent={
            <View>
              <LinearGradient
                colors={[...GRADIENTS.darkCard]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={{ borderRadius: 24, padding: 24, marginBottom: 24, ...SHADOWS.elevated }}
              >
                <Text className="text-neutral-300 font-bold text-xs uppercase tracking-wider mb-1">
                  {data?.pgTitle ? `${data.pgTitle} · Due This Month` : 'Current Rent Due'}
                </Text>
                <View className="flex-row items-end gap-2 mb-2">
                  <Text className="text-white font-black text-4xl">₹{pendingAmount.toLocaleString('en-IN')}</Text>
                  {dueDateLabel && <Text className="text-neutral-300 font-medium text-xs mb-1.5">/ {dueDateLabel}</Text>}
                </View>
                <Text className="text-xs text-neutral-300">
                  {pendingAmount === 0 ? 'All rent dues cleared for this month' : 'Pay your PG owner/manager directly and collect receipt.'}
                </Text>
              </LinearGradient>

              {bills.length > 0 && (
                <View className="mb-6">
                  <Text className="text-lg font-black text-neutral-900 mb-3">Monthly Bills</Text>
                  {bills.slice(0, 5).map((b: any) => {
                    const total = b.rentAmount + (b.electricity || 0) + (b.otherAmount || 0) + (b.lateFee || 0);
                    const paid = (b.payments || []).reduce((s: number, p: any) => s + p.amount, 0);
                    const isPaid = paid >= total;
                    return (
                      <View
                        key={b.id}
                        className="bg-white border border-neutral-200/80 rounded-2xl p-4 mb-2.5 flex-row justify-between items-center"
                        style={SHADOWS.card}
                      >
                        <View className="flex-row items-center gap-3">
                          <View className="w-9 h-9 rounded-xl bg-primary-50 items-center justify-center">
                            <Receipt size={18} color={COLORS.primary[600]} />
                          </View>
                          <View>
                            <Text className="font-bold text-neutral-900 text-sm">{b.forMonth} ({b.billNo})</Text>
                            <Text className="text-xs text-neutral-500">Due {new Date(b.dueDate).toLocaleDateString('en-IN')}</Text>
                          </View>
                        </View>
                        <View className="items-end">
                          <Text className="font-black text-neutral-900 text-sm mb-1">₹{total.toLocaleString('en-IN')}</Text>
                          <StatusBadge label={isPaid ? 'PAID' : 'PENDING'} />
                        </View>
                      </View>
                    );
                  })}
                </View>
              )}

              <Text className="text-lg font-black text-neutral-900 mb-2">Payment History</Text>
            </View>
          }
          ListEmptyComponent={
            <EmptyState
              icon={<Receipt size={26} color={COLORS.primary[600]} />}
              title="No Payment Receipts Yet"
              description="Paid rent receipts from your PG owner or manager will appear here."
            />
          }
        />
      )}
    </SafeAreaView>
  );
}
