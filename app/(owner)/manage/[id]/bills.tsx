import React, { useState } from 'react';
import { View, Text, TouchableOpacity, FlatList, ActivityIndicator, Alert, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter, useSegments } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Receipt, Sparkles, FileText } from 'lucide-react-native';
import { fetchManageBills, generateMonthlyBills } from '../../../../src/services/ownerService';
import { extractErrorMessage } from '../../../../src/services/api';
import { ScreenHeader } from '../../../../src/components';

export default function RentBills() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const segments = useSegments();
  const queryClient = useQueryClient();
  const base = segments[0] === '(manager)' ? '/(manager)' : '/(owner)';
  const [generating, setGenerating] = useState(false);

  const { data: bills, isLoading, error, refetch, isRefetching } = useQuery({
    queryKey: ['pg-bills', id],
    queryFn: () => fetchManageBills(id as string),
    enabled: !!id,
  });

  const handleAutoGenerate = async () => {
    setGenerating(true);
    try {
      const res = await generateMonthlyBills({ listingId: parseInt(id as string, 10) });
      queryClient.invalidateQueries({ queryKey: ['pg-bills', id] });
      Alert.alert('Bills Generated', res.message || 'Monthly rent bills generated.');
    } catch (err: any) {
      Alert.alert('Error', extractErrorMessage(err, 'Failed to generate bills'));
    } finally {
      setGenerating(false);
    }
  };

  const renderBill = ({ item }: { item: any }) => {
    const total = item.rentAmount + (item.electricity || 0) + (item.otherAmount || 0) + (item.lateFee || 0);
    const paid = (item.payments || []).reduce((s: number, p: any) => s + p.amount, 0);
    const isPaid = paid >= total;

    return (
      <View className="bg-white p-4 rounded-2xl mb-3 border border-neutral-100 shadow-sm flex-row items-center justify-between">
        <View className="flex-row items-center flex-1 pr-2">
          <View className="w-11 h-11 rounded-xl bg-green-50 items-center justify-center mr-3">
            <Receipt size={22} color="#16a34a" />
          </View>
          <View className="flex-1">
            <Text className="text-base font-bold text-neutral-900" numberOfLines={1}>
              {item.tenant?.name || 'Tenant'}
            </Text>
            <Text className="text-xs text-neutral-500">
              {item.forMonth} • {item.billNo}
            </Text>
            <Text className="text-sm font-black text-neutral-900 mt-1">₹{total.toLocaleString('en-IN')}</Text>
          </View>
        </View>
        <View className="items-end">
          <View className={`px-2.5 py-1 rounded-md border ${isPaid ? 'bg-green-50 border-green-200' : 'bg-orange-50 border-orange-200'}`}>
            <Text className={`text-[10px] font-bold uppercase ${isPaid ? 'text-green-700' : 'text-orange-700'}`}>
              {isPaid ? 'PAID' : 'PENDING'}
            </Text>
          </View>
          <Text className="text-[11px] text-neutral-400 mt-1.5">
            Due {new Date(item.dueDate).toLocaleDateString('en-IN')}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top']}>
      <ScreenHeader
        title="Rent Bills"
        subtitle="Generate monthly rent bills & receipts"
        rightSlot={
          <View className="flex-row items-center gap-2">
            <TouchableOpacity
              onPress={handleAutoGenerate}
              disabled={generating}
              className="bg-green-50 border border-green-200 px-3 py-2 rounded-xl flex-row items-center gap-1"
            >
              <Sparkles size={14} color="#15803d" />
              <Text className="text-xs font-bold text-green-700">{generating ? '...' : 'Auto-Gen'}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              className="bg-green-600 w-9 h-9 rounded-full items-center justify-center"
              onPress={() => router.push(`${base}/manage/${id}/add-bill` as any)}
            >
              <Plus size={20} color="#ffffff" />
            </TouchableOpacity>
          </View>
        }
      />

      {isLoading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#16a34a" />
        </View>
      ) : error ? (
        <View className="flex-1 justify-center items-center px-6">
          <Text className="text-red-500 text-center font-bold">Failed to load bills.</Text>
        </View>
      ) : (
        <FlatList
          data={bills || []}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderBill}
          refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => { refetch(); }} />}
          contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View className="items-center justify-center mt-10 p-6 bg-white rounded-3xl border border-neutral-100">
              <FileText size={28} color="#9ca3af" />
              <Text className="text-lg font-black text-neutral-900 mt-3 mb-2">No Bills Found</Text>
              <Text className="text-neutral-500 text-center text-sm mb-4">
                Tap "Auto-Gen" above to generate monthly rent bills for all active tenants in one tap.
              </Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}
