import React, { useState } from 'react';
import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  RefreshControl,
  TouchableOpacity,
  Modal,
  Share,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { ArrowDownRight, CheckCircle2, Receipt, Share2, X, ChevronRight } from 'lucide-react-native';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { fetchTenantRent } from '../../../src/services/listingService';
import { useAuthStore } from '../../../src/store/authStore';
import { ScreenHeader, StatusBadge, EmptyState } from '../../../src/components';
import { COLORS, GRADIENTS, SHADOWS } from '../../../src/theme/tokens';

export default function TenantRent() {
  const router = useRouter();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const [selectedBill, setSelectedBill] = useState<any>(null);

  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['tenant-rent'],
    queryFn: fetchTenantRent,
    enabled: isAuthenticated,
  });

  const pendingAmount = data?.pendingAmount ?? 0;
  const dueDateLabel = data?.dueDateLabel;
  const payments = data?.payments || [];
  const bills = data?.bills || [];

  const shareBillReceipt = async (bill: any) => {
    const total = bill.rentAmount + (bill.electricity || 0) + (bill.otherAmount || 0) + (bill.lateFee || 0);
    const paid = (bill.payments || []).reduce((s: number, p: any) => s + p.amount, 0);
    const isPaid = paid >= total;
    await Share.share({
      message: `PG Sathi ${isPaid ? 'Rent Receipt' : 'Rent Invoice'}\nPG: ${data?.pgTitle || 'PG Sathi'}\nBill No: ${bill.billNo}\nMonth: ${bill.forMonth}\nTotal: ₹${total.toLocaleString('en-IN')}\nPaid: ₹${paid.toLocaleString('en-IN')}\nStatus: ${isPaid ? 'PAID' : 'PENDING'}`,
    });
  };

  const renderTransaction = ({ item }: { item: any }) => (
    <View className="flex-row items-center justify-between py-3 border-b border-neutral-100">
      <View className="flex-row items-center gap-2.5 flex-1 pr-2">
        <View className="w-9 h-9 rounded-full bg-green-50 items-center justify-center">
          <ArrowDownRight size={17} color="#16a34a" />
        </View>
        <View className="flex-1">
          <Text className="font-bold text-neutral-900 text-sm">{item.type} ({item.mode})</Text>
          <Text className="text-[11px] text-neutral-500 mt-0.5">
            {new Date(item.paidOn).toLocaleDateString('en-IN')} {item.receiptNo ? `• ${item.receiptNo}` : ''}
          </Text>
        </View>
      </View>
      <View className="items-end">
        <Text className="font-bold text-neutral-900 text-sm">₹{item.amount?.toLocaleString('en-IN')}</Text>
        <View className="flex-row items-center mt-0.5">
          <CheckCircle2 size={11} color="#16a34a" />
          <Text className="text-[10px] text-green-600 font-bold ml-1">{item.status || 'PAID'}</Text>
        </View>
      </View>
    </View>
  );

  const selectedTotal = selectedBill
    ? selectedBill.rentAmount + (selectedBill.electricity || 0) + (selectedBill.otherAmount || 0) + (selectedBill.lateFee || 0)
    : 0;
  const selectedPaid = selectedBill
    ? (selectedBill.payments || []).reduce((s: number, p: any) => s + p.amount, 0)
    : 0;

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top']}>
      <ScreenHeader
        title="Rent & Receipts"
        subtitle="Monthly rent invoices & payment receipts"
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
          contentContainerStyle={{ paddingHorizontal: 14, paddingTop: 12, paddingBottom: 32 }}
          ListHeaderComponent={
            <View>
              <LinearGradient
                colors={[...GRADIENTS.darkCard]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={{ borderRadius: 20, padding: 18, marginBottom: 16, ...SHADOWS.elevated }}
              >
                <Text className="text-neutral-300 font-bold text-[10px] uppercase tracking-wider mb-1">
                  {data?.pgTitle ? `${data.pgTitle} · Due This Month` : 'Current Rent Due'}
                </Text>
                <View className="flex-row items-end gap-2 mb-1.5">
                  <Text className="text-white font-black text-3xl">₹{pendingAmount.toLocaleString('en-IN')}</Text>
                  {dueDateLabel && <Text className="text-neutral-300 font-medium text-xs mb-1">/ {dueDateLabel}</Text>}
                </View>
                <Text className="text-[11px] text-neutral-300">
                  {pendingAmount === 0
                    ? 'All rent dues cleared for this month'
                    : 'Pay your PG owner/manager directly and tap any bill below for breakdown.'}
                </Text>
              </LinearGradient>

              {bills.length > 0 && (
                <View className="mb-4">
                  <Text className="text-xs font-black uppercase tracking-wider text-neutral-500 mb-2 px-0.5">
                    Monthly Bills ({bills.length})
                  </Text>
                  {bills.slice(0, 6).map((b: any) => {
                    const total = b.rentAmount + (b.electricity || 0) + (b.otherAmount || 0) + (b.lateFee || 0);
                    const paid = (b.payments || []).reduce((s: number, p: any) => s + p.amount, 0);
                    const isPaid = paid >= total;
                    return (
                      <TouchableOpacity
                        key={b.id}
                        activeOpacity={0.85}
                        onPress={() => setSelectedBill(b)}
                        className="bg-white border border-neutral-200/80 rounded-2xl p-3.5 mb-2.5 flex-row justify-between items-center"
                        style={SHADOWS.card}
                      >
                        <View className="flex-row items-center gap-2.5 flex-1 pr-2">
                          <View className="w-9 h-9 rounded-xl bg-primary-50 items-center justify-center">
                            <Receipt size={17} color={COLORS.primary[600]} />
                          </View>
                          <View className="flex-1">
                            <Text className="font-bold text-neutral-900 text-xs" numberOfLines={1}>
                              {b.forMonth} ({b.billNo})
                            </Text>
                            <Text className="text-[11px] text-neutral-500">
                              Due {new Date(b.dueDate).toLocaleDateString('en-IN')}
                            </Text>
                          </View>
                        </View>
                        <View className="flex-row items-center gap-2">
                          <View className="items-end">
                            <Text className="font-black text-neutral-900 text-sm mb-0.5">₹{total.toLocaleString('en-IN')}</Text>
                            <StatusBadge label={isPaid ? 'PAID' : 'PENDING'} />
                          </View>
                          <ChevronRight size={15} color={COLORS.neutral[400]} />
                        </View>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              )}

              <Text className="text-xs font-black uppercase tracking-wider text-neutral-500 mb-1 px-0.5">
                Payment History
              </Text>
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

      {/* Bill & Receipt Breakdown Modal */}
      <Modal visible={Boolean(selectedBill)} animationType="slide" transparent onRequestClose={() => setSelectedBill(null)}>
        <View className="flex-1 bg-black/50 justify-end">
          <View className="bg-white rounded-t-3xl p-5 pb-8">
            <View className="flex-row justify-between items-center mb-3">
              <View>
                <Text className="text-base font-black text-neutral-900">
                  {selectedBill?.forMonth} Invoice
                </Text>
                <Text className="text-xs text-neutral-500">{selectedBill?.billNo}</Text>
              </View>
              <TouchableOpacity onPress={() => setSelectedBill(null)} className="w-8 h-8 rounded-full bg-neutral-100 items-center justify-center">
                <X size={18} color={COLORS.neutral[700]} />
              </TouchableOpacity>
            </View>

            <View className="bg-neutral-50 rounded-2xl p-3.5 border border-neutral-100 mb-4 gap-2">
              <View className="flex-row justify-between">
                <Text className="text-xs text-neutral-500">Base Rent</Text>
                <Text className="text-xs font-bold text-neutral-900">₹{(selectedBill?.rentAmount || 0).toLocaleString('en-IN')}</Text>
              </View>
              {(selectedBill?.electricity || 0) > 0 && (
                <View className="flex-row justify-between">
                  <Text className="text-xs text-neutral-500">Electricity</Text>
                  <Text className="text-xs font-bold text-neutral-900">₹{selectedBill.electricity.toLocaleString('en-IN')}</Text>
                </View>
              )}
              {(selectedBill?.otherAmount || 0) > 0 && (
                <View className="flex-row justify-between">
                  <Text className="text-xs text-neutral-500">Other Charges</Text>
                  <Text className="text-xs font-bold text-neutral-900">₹{selectedBill.otherAmount.toLocaleString('en-IN')}</Text>
                </View>
              )}
              {(selectedBill?.lateFee || 0) > 0 && (
                <View className="flex-row justify-between">
                  <Text className="text-xs text-red-500">Late Fee</Text>
                  <Text className="text-xs font-bold text-red-600">₹{selectedBill.lateFee.toLocaleString('en-IN')}</Text>
                </View>
              )}
              <View className="border-t border-neutral-200 pt-2 flex-row justify-between">
                <Text className="text-sm font-black text-neutral-900">Total Billed</Text>
                <Text className="text-sm font-black text-neutral-900">₹{selectedTotal.toLocaleString('en-IN')}</Text>
              </View>
              <View className="flex-row justify-between">
                <Text className="text-xs text-green-700 font-semibold">Amount Paid</Text>
                <Text className="text-xs font-bold text-green-700">₹{selectedPaid.toLocaleString('en-IN')}</Text>
              </View>
              <View className="flex-row justify-between">
                <Text className="text-xs text-orange-600 font-semibold">Balance Due</Text>
                <Text className="text-xs font-black text-orange-600">₹{Math.max(0, selectedTotal - selectedPaid).toLocaleString('en-IN')}</Text>
              </View>
            </View>

            <TouchableOpacity
              onPress={() => selectedBill && shareBillReceipt(selectedBill)}
              className="bg-primary-600 py-3.5 rounded-2xl flex-row items-center justify-center gap-2"
            >
              <Share2 size={16} color="#fff" />
              <Text className="text-white font-black text-sm">Share Receipt</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
