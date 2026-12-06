import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  Modal,
  TextInput,
  Alert,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter, useSegments } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, TrendingDown, X, Trash2 } from 'lucide-react-native';
import { fetchManageExpenses, createManageExpense, deleteManageExpense } from '../../../../src/services/ownerService';
import { extractErrorMessage } from '../../../../src/services/api';
import { ScreenHeader, EmptyState, PropertySwitcher } from '../../../../src/components';
import { COLORS, SHADOWS } from '../../../../src/theme/tokens';
import { useOwnerStore } from '../../../../src/store/ownerStore';

const CATEGORIES = ['MAINTENANCE', 'ELECTRICITY', 'WATER', 'FOOD', 'SALARY', 'OTHER'];

export default function Expenses() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const segments = useSegments();
  const isManager = segments[0] === '(manager)';
  const setSelectedListingId = useOwnerStore((s) => s.setSelectedListingId);
  const queryClient = useQueryClient();

  const [modalOpen, setModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('MAINTENANCE');
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);

  const { data: resData, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['pg-expenses', id],
    queryFn: () => fetchManageExpenses(id as string),
    enabled: !!id,
  });

  const expenses = resData?.data || [];
  const totalAmount = resData?.totalAmount || 0;

  const handleSave = async () => {
    if (!title.trim() || !amount) return Alert.alert('Required', 'Title and amount are required.');
    setSaving(true);
    try {
      await createManageExpense({
        listingId: parseInt(id as string, 10),
        title: title.trim(),
        amount: parseInt(amount, 10),
        category,
        note: note.trim() || undefined,
      });
      setModalOpen(false);
      setTitle('');
      setAmount('');
      setNote('');
      queryClient.invalidateQueries({ queryKey: ['pg-expenses', id] });
    } catch (err: any) {
      Alert.alert('Error', extractErrorMessage(err, 'Failed to add expense'));
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteExpense = (exp: any) => {
    Alert.alert('Delete Expense?', `Remove "${exp.title}" (₹${exp.amount})?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteManageExpense(exp.id);
            queryClient.invalidateQueries({ queryKey: ['pg-expenses', id] });
          } catch (err: any) {
            Alert.alert('Error', extractErrorMessage(err, 'Failed to delete expense'));
          }
        },
      },
    ]);
  };

  return (
    <SafeAreaView edges={['top', 'bottom']} className="flex-1 bg-canvas">
      <ScreenHeader
        title="Expenses"
        subtitle={`Total: ₹${totalAmount.toLocaleString('en-IN')}`}
        rightSlot={
          <TouchableOpacity
            onPress={() => setModalOpen(true)}
            className="bg-primary-600 w-10 h-10 rounded-xl items-center justify-center"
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
              router.replace(`/(owner)/manage/${pg.id}/expenses` as any);
            }
          }}
        />
      )}

      {isLoading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color={COLORS.primary[600]} />
        </View>
      ) : (
        <FlatList
          data={expenses}
          keyExtractor={(item) => item.id.toString()}
          refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => { refetch(); }} />}
          contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
          ListEmptyComponent={
            <EmptyState
              icon={<TrendingDown size={28} color={COLORS.primary[600]} />}
              title="No Expenses Logged"
              description="Tap + above to track maintenance, electricity, water, or food expenses."
            />
          }
          renderItem={({ item }) => (
            <View
              className="bg-white p-4 rounded-2xl mb-3 border border-neutral-200/80 flex-row items-center justify-between"
              style={SHADOWS.card}
            >
              <View className="flex-row items-center flex-1 pr-2">
                <View className="w-11 h-11 rounded-xl bg-red-50 border border-red-100 items-center justify-center mr-3">
                  <TrendingDown size={20} color="#dc2626" />
                </View>
                <View className="flex-1">
                  <Text className="text-base font-bold text-neutral-900" numberOfLines={1}>{item.title}</Text>
                  <Text className="text-xs text-neutral-500">{item.category} • {new Date(item.spentOn).toLocaleDateString('en-IN')}</Text>
                </View>
              </View>
              <View className="flex-row items-center gap-2.5">
                <Text className="text-base font-black text-red-600">-₹{item.amount}</Text>
                <TouchableOpacity onPress={() => handleDeleteExpense(item)} className="bg-red-50 p-1.5 rounded-lg">
                  <Trash2 size={14} color="#dc2626" />
                </TouchableOpacity>
              </View>
            </View>
          )}
        />
      )}

      <Modal visible={modalOpen} animationType="slide" transparent>
        <View className="flex-1 bg-black/50 justify-end">
          <View className="bg-white rounded-t-3xl p-6">
            <View className="flex-row justify-between items-center mb-4">
              <Text className="text-lg font-black text-neutral-900">Add Expense</Text>
              <TouchableOpacity onPress={() => setModalOpen(false)}><X size={22} color="#171717" /></TouchableOpacity>
            </View>
            <TextInput value={title} onChangeText={setTitle} placeholder="Expense Title (e.g. Plumber repair)" placeholderTextColor={COLORS.neutral[400]} className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 mb-3 text-neutral-900" />
            <TextInput value={amount} onChangeText={setAmount} keyboardType="numeric" placeholder="Amount (₹)" placeholderTextColor={COLORS.neutral[400]} className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 mb-3 text-neutral-900" />
            <View className="flex-row flex-wrap gap-2 mb-3">
              {CATEGORIES.map((c) => (
                <TouchableOpacity key={c} onPress={() => setCategory(c)} className={`px-3 py-1.5 rounded-lg border ${category === c ? 'bg-primary-600 border-primary-600' : 'border-neutral-200 bg-neutral-50'}`}>
                  <Text className={`text-xs font-bold ${category === c ? 'text-white' : 'text-neutral-700'}`}>{c}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <TextInput value={note} onChangeText={setNote} placeholder="Note (Optional)" placeholderTextColor={COLORS.neutral[400]} className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 mb-5 text-neutral-900" />
            <TouchableOpacity onPress={handleSave} disabled={saving} className="bg-primary-600 py-3.5 rounded-xl items-center">
              <Text className="text-white font-bold">{saving ? 'Saving...' : 'Save Expense'}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
