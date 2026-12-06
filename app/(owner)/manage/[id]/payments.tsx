import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  Modal,
  TextInput,
  ScrollView,
  Alert,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter, useSegments } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, IndianRupee, Trash2, X, Wallet, Landmark, Banknote, RefreshCw } from 'lucide-react-native';
import {
  fetchManagePayments,
  fetchManagerTenants,
  recordManagePayment,
  voidManagePayment,
} from '../../../../src/services/ownerService';
import { extractErrorMessage } from '../../../../src/services/api';
import { ScreenHeader, PropertySwitcher } from '../../../../src/components';
import { COLORS, SHADOWS } from '../../../../src/theme/tokens';
import { useOwnerStore } from '../../../../src/store/ownerStore';

type ModeTab = 'ALL' | 'UPI' | 'CASH' | 'BANK_TRANSFER';

export default function Payments() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const segments = useSegments();
  const isManager = segments[0] === '(manager)';
  const setSelectedListingId = useOwnerStore((s) => s.setSelectedListingId);
  const queryClient = useQueryClient();

  const [activeModeTab, setActiveModeTab] = useState<ModeTab>('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [tenantId, setTenantId] = useState<number | null>(null);
  const [amount, setAmount] = useState('');
  const [mode, setMode] = useState('UPI');
  const [type, setType] = useState('RENT');
  const [saving, setSaving] = useState(false);

  const { data: payments, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['pg-payments', id],
    queryFn: () => fetchManagePayments(id as string),
    enabled: !!id,
  });

  const { data: tenants } = useQuery({
    queryKey: ['manager-tenants', id],
    queryFn: () => fetchManagerTenants(id as string),
    enabled: modalOpen,
  });

  const summary = useMemo(() => {
    const list = payments || [];
    const total = list.reduce((s: number, p: any) => s + (p.amount || 0), 0);
    const upiCount = list.filter((p: any) => p.mode === 'UPI').length;
    const cashCount = list.filter((p: any) => p.mode === 'CASH').length;
    const bankCount = list.filter((p: any) => p.mode === 'BANK_TRANSFER').length;
    return { total, count: list.length, upiCount, cashCount, bankCount };
  }, [payments]);

  const filteredPayments = useMemo(() => {
    const list = payments || [];
    if (activeModeTab === 'ALL') return list;
    return list.filter((p: any) => p.mode === activeModeTab);
  }, [payments, activeModeTab]);

  const handleRecord = async () => {
    if (!tenantId || !amount) return Alert.alert('Required', 'Select tenant and enter amount.');
    setSaving(true);
    try {
      const now = new Date();
      const forMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
      await recordManagePayment({
        tenantId,
        amount: parseInt(amount, 10),
        type,
        mode,
        forMonth,
      });
      setModalOpen(false);
      setAmount('');
      queryClient.invalidateQueries({ queryKey: ['pg-payments', id] });
      Alert.alert('Recorded', 'Payment recorded successfully.');
    } catch (err: any) {
      Alert.alert('Error', extractErrorMessage(err, 'Failed to record payment'));
    } finally {
      setSaving(false);
    }
  };

  const handleVoid = (paymentId: number) => {
    Alert.alert('Void Payment?', 'Mark this payment as voided?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Void',
        style: 'destructive',
        onPress: async () => {
          try {
            await voidManagePayment(paymentId);
            queryClient.invalidateQueries({ queryKey: ['pg-payments', id] });
          } catch (err: any) {
            Alert.alert('Error', extractErrorMessage(err, 'Failed to void payment'));
          }
        },
      },
    ]);
  };

  const renderPayment = ({ item }: { item: any }) => (
    <View
      className="bg-white p-3 rounded-2xl mb-2.5 border border-neutral-200/80 flex-row items-center justify-between"
      style={SHADOWS.card}
    >
      <View className="flex-row items-center flex-1 pr-2">
        <View className="w-9 h-9 rounded-xl bg-primary-50 border border-primary-100 items-center justify-center mr-2.5">
          {item.mode === 'CASH' ? (
            <Banknote size={17} color={COLORS.primary[600]} />
          ) : (
            <Landmark size={17} color={COLORS.primary[600]} />
          )}
        </View>
        <View className="flex-1">
          <Text className="text-sm font-bold text-neutral-900" numberOfLines={1}>
            {item.tenant?.name || 'Tenant'}
          </Text>
          <Text className="text-[11px] text-neutral-500">
            {item.type} • {item.mode} {item.receiptNo ? `• ${item.receiptNo}` : ''}
          </Text>
          <Text className="text-[10px] text-neutral-400 mt-0.5">
            {new Date(item.paidOn).toLocaleDateString('en-IN')}
          </Text>
        </View>
      </View>
      <View className="items-end">
        <Text className="text-sm font-black text-green-600">+₹{(item.amount || 0).toLocaleString('en-IN')}</Text>
        <TouchableOpacity onPress={() => handleVoid(item.id)} className="mt-1 p-1">
          <Trash2 size={13} color="#dc2626" />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView edges={['top', 'bottom']} className="flex-1 bg-canvas">
      <ScreenHeader
        title="Payments"
        subtitle="Rent, deposit & utility ledger"
        rightSlot={
          <TouchableOpacity
            onPress={() => setModalOpen(true)}
            className="bg-primary-600 w-10 h-10 rounded-full items-center justify-center"
          >
            <Plus size={20} color="#fff" />
          </TouchableOpacity>
        }
      />

      {!isManager && (
        <PropertySwitcher
          variant="bar"
          allowAll={false}
          valueId={Number(id) || undefined}
          onSelectProperty={(pg) => {
            if (pg && String(pg.id) !== String(id)) {
              setSelectedListingId(pg.id);
              router.replace(`/(owner)/manage/${pg.id}/payments` as any);
            }
          }}
        />
      )}

      {/* Summary & UPI/Cash Underline Tabs matching Screenshots 45-47 */}
      <View className="bg-white border-b border-neutral-200 px-5 pt-4">
        <Text className="text-[10px] font-bold uppercase tracking-widest text-neutral-400 mb-1">
          TOTAL COLLECTED
        </Text>
        <View className="flex-row items-center justify-between mb-4">
          <Text className="text-3xl font-black text-neutral-900">
            ₹{summary.total.toLocaleString('en-IN')}
          </Text>
          <View className="bg-primary-50 border border-primary-100 px-3 py-1 rounded-full">
            <Text className="text-xs font-bold text-primary-700">{summary.count} transactions</Text>
          </View>
        </View>

        <View className="flex-row">
          {[
            { key: 'ALL' as ModeTab, label: `All (${summary.count})` },
            { key: 'UPI' as ModeTab, label: `UPI (${summary.upiCount})` },
            { key: 'CASH' as ModeTab, label: `Cash (${summary.cashCount})` },
            { key: 'BANK_TRANSFER' as ModeTab, label: `Bank (${summary.bankCount})` },
          ].map((t) => {
            const active = activeModeTab === t.key;
            return (
              <TouchableOpacity
                key={t.key}
                onPress={() => setActiveModeTab(t.key)}
                className={`flex-1 pb-3 items-center border-b-2 ${active ? 'border-primary-600' : 'border-transparent'}`}
              >
                <Text className={`text-xs font-bold ${active ? 'text-primary-700' : 'text-neutral-500'}`}>
                  {t.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {isLoading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color={COLORS.primary[600]} />
        </View>
      ) : (
        <FlatList
          data={filteredPayments}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderPayment}
          refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => { refetch(); }} />}
          contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
          ListEmptyComponent={
            <View className="items-center justify-center py-14 px-6">
              <View className="w-20 h-20 rounded-full bg-primary-50 border border-primary-100 items-center justify-center mb-4">
                {activeModeTab === 'CASH' ? (
                  <Banknote size={30} color={COLORS.primary[600]} />
                ) : (
                  <Landmark size={30} color={COLORS.primary[600]} />
                )}
              </View>
              <Text className="text-lg font-black text-neutral-900 mb-1">
                No {activeModeTab === 'ALL' ? '' : `${activeModeTab.replace('_', ' ')} `}payments yet
              </Text>
              <Text className="text-xs text-neutral-500 text-center mb-5">
                Recorded rent, deposit, or UPI payments will appear here.
              </Text>
              <TouchableOpacity
                onPress={() => refetch()}
                className="border border-primary-600 px-5 py-2.5 rounded-full flex-row items-center gap-1.5"
              >
                <RefreshCw size={14} color={COLORS.primary[600]} />
                <Text className="text-primary-700 text-xs font-bold">Refresh</Text>
              </TouchableOpacity>
            </View>
          }
        />
      )}

      <Modal visible={modalOpen} animationType="slide" transparent>
        <View className="flex-1 bg-black/50 justify-end">
          <View className="bg-white rounded-t-3xl p-6">
            <View className="flex-row justify-between items-center mb-4">
              <Text className="text-lg font-black text-neutral-900">Record Payment</Text>
              <TouchableOpacity onPress={() => setModalOpen(false)}><X size={22} color="#171717" /></TouchableOpacity>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-3">
              {(tenants || []).map((t: any) => (
                <TouchableOpacity
                  key={t.id}
                  onPress={() => {
                    setTenantId(t.id);
                    if (!amount && t.monthlyRent) setAmount(String(t.monthlyRent));
                  }}
                  className={`mr-2 px-3.5 py-2 rounded-xl border ${tenantId === t.id ? 'bg-primary-600 border-primary-600' : 'bg-neutral-50 border-neutral-200'}`}
                >
                  <Text className={`text-xs font-bold ${tenantId === t.id ? 'text-white' : 'text-neutral-800'}`}>{t.name}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <TextInput value={amount} onChangeText={setAmount} keyboardType="numeric" placeholder="Amount (₹)" placeholderTextColor={COLORS.neutral[400]} className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 mb-3 text-neutral-900" />
            <View className="flex-row gap-2 mb-3">
              {['RENT', 'DEPOSIT', 'ELECTRICITY'].map((t) => (
                <TouchableOpacity key={t} onPress={() => setType(t)} className={`flex-1 py-2 rounded-lg border items-center ${type === t ? 'bg-primary-50 border-primary-600' : 'border-neutral-200 bg-neutral-50'}`}>
                  <Text className={`text-xs font-bold ${type === t ? 'text-primary-700' : 'text-neutral-700'}`}>{t}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <View className="flex-row gap-2 mb-5">
              {['UPI', 'CASH', 'BANK_TRANSFER'].map((m) => (
                <TouchableOpacity key={m} onPress={() => setMode(m)} className={`flex-1 py-2 rounded-lg border items-center ${mode === m ? 'bg-neutral-900 border-neutral-900' : 'border-neutral-200 bg-neutral-50'}`}>
                  <Text className={`text-xs font-bold ${mode === m ? 'text-white' : 'text-neutral-700'}`}>{m.replace('_', ' ')}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <TouchableOpacity onPress={handleRecord} disabled={saving} className="bg-primary-600 py-3.5 rounded-xl items-center">
              <Text className="text-white font-bold">{saving ? 'Saving...' : 'Save Payment'}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
