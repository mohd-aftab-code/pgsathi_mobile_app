import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  Linking,
  Modal,
  TextInput,
  Alert,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, UserSquare2, PhoneCall, IndianRupee, X } from 'lucide-react-native';
import { fetchManageStaff, payoutManageStaff } from '../../../../src/services/ownerService';
import { extractErrorMessage } from '../../../../src/services/api';
import { ScreenHeader, EmptyState } from '../../../../src/components';
import { COLORS, SHADOWS } from '../../../../src/theme/tokens';

export default function Staff() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const queryClient = useQueryClient();

  const [payoutStaff, setPayoutStaff] = useState<any>(null);
  const [payoutAmount, setPayoutAmount] = useState('');
  const [saving, setSaving] = useState(false);

  const { data: resData, isLoading, error, refetch, isRefetching } = useQuery({
    queryKey: ['pg-staff', id],
    queryFn: () => fetchManageStaff(id as string),
    enabled: !!id,
  });

  const staffList = resData?.data || [];

  const handlePayout = async () => {
    if (!payoutStaff || !payoutAmount) return;
    setSaving(true);
    try {
      const now = new Date();
      const forMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
      await payoutManageStaff(payoutStaff.id, {
        amount: parseInt(payoutAmount, 10),
        forMonth,
        mode: 'UPI',
      });
      setPayoutStaff(null);
      queryClient.invalidateQueries({ queryKey: ['pg-staff', id] });
      Alert.alert('Salary Paid', 'Salary payout recorded.');
    } catch (err: any) {
      Alert.alert('Error', extractErrorMessage(err, 'Failed to record salary payout'));
    } finally {
      setSaving(false);
    }
  };

  const renderStaff = ({ item }: { item: any }) => (
    <View
      className="bg-white p-4 rounded-2xl mb-3.5 border border-neutral-200/80 flex-row items-center justify-between"
      style={SHADOWS.card}
    >
      <View className="flex-row items-center flex-1 pr-2">
        <View className="w-12 h-12 rounded-xl bg-primary-50 border border-primary-100 items-center justify-center mr-3">
          <UserSquare2 size={22} color={COLORS.primary[600]} />
        </View>
        <View className="flex-1">
          <Text className="text-base font-bold text-neutral-900" numberOfLines={1}>
            {item.name}
          </Text>
          <Text className="text-xs text-neutral-500 font-medium capitalize">{item.role}</Text>
          {item.loginEmail && <Text className="text-[11px] text-primary-600">{item.loginEmail}</Text>}
        </View>
      </View>
      <View className="items-end gap-1.5">
        <View className="flex-row gap-2">
          {item.phone && (
            <TouchableOpacity onPress={() => Linking.openURL(`tel:${item.phone}`)} className="bg-neutral-100 p-2 rounded-xl">
              <PhoneCall size={15} color={COLORS.neutral[600]} />
            </TouchableOpacity>
          )}
          <TouchableOpacity
            onPress={() => {
              setPayoutStaff(item);
              setPayoutAmount(String(item.salary || ''));
            }}
            className="bg-primary-50 px-3 py-1.5 rounded-xl flex-row items-center gap-1 border border-primary-200"
          >
            <IndianRupee size={12} color={COLORS.primary[600]} />
            <Text className="text-xs font-bold text-primary-700">Pay</Text>
          </TouchableOpacity>
        </View>
        <Text className="text-xs font-bold text-neutral-600">₹{item.salary}/mo</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top']}>
      <ScreenHeader
        title="PG Staff"
        subtitle="Team & monthly payouts"
        rightSlot={
          <TouchableOpacity
            onPress={() => router.push(`/(owner)/add-staff?listingId=${id}`)}
            className="bg-primary-600 w-10 h-10 rounded-full items-center justify-center"
          >
            <Plus size={20} color="#ffffff" />
          </TouchableOpacity>
        }
      />

      {isLoading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color={COLORS.primary[600]} />
        </View>
      ) : error ? (
        <View className="flex-1 justify-center items-center px-6">
          <Text className="text-red-500 text-center font-bold">Failed to load staff list.</Text>
        </View>
      ) : (
        <FlatList
          data={staffList}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderStaff}
          refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => { refetch(); }} />}
          contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
          ListEmptyComponent={
            <EmptyState
              icon={<UserSquare2 size={28} color={COLORS.primary[600]} />}
              title="No Staff Added"
              description="Tap + to add guards, cooks, cleaners, or managers."
              actionLabel="Add Staff"
              onAction={() => router.push(`/(owner)/add-staff?listingId=${id}`)}
            />
          }
        />
      )}

      <Modal visible={!!payoutStaff} animationType="slide" transparent>
        <View className="flex-1 bg-black/50 justify-end">
          <View className="bg-white rounded-t-3xl p-6">
            <View className="flex-row justify-between items-center mb-4">
              <Text className="text-lg font-black text-neutral-900">Pay Salary — {payoutStaff?.name}</Text>
              <TouchableOpacity onPress={() => setPayoutStaff(null)}><X size={22} color={COLORS.neutral[900]} /></TouchableOpacity>
            </View>
            <TextInput value={payoutAmount} onChangeText={setPayoutAmount} keyboardType="numeric" placeholder="Salary Amount (₹)" className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 mb-5" />
            <TouchableOpacity onPress={handlePayout} disabled={saving} className="bg-primary-600 py-3.5 rounded-xl items-center">
              <Text className="text-white font-bold">{saving ? 'Paying...' : 'Confirm Salary Payout'}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
