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
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Plus, TrendingDown, X } from 'lucide-react-native';
import { fetchManageExpenses, createManageExpense } from '../../../../src/services/ownerService';
import { extractErrorMessage } from '../../../../src/services/api';

const CATEGORIES = ['MAINTENANCE', 'ELECTRICITY', 'WATER', 'FOOD', 'SALARY', 'OTHER'];

export default function Expenses() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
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

  return (
    <SafeAreaView edges={['top', 'bottom']} className="flex-1 bg-neutral-50">
      <View className="px-5 pt-6 pb-4 flex-row justify-between items-center border-b border-neutral-200 bg-white">
        <View className="flex-row items-center">
          <TouchableOpacity onPress={() => router.back()} className="mr-3">
            <ArrowLeft size={24} color="#171717" />
          </TouchableOpacity>
          <View>
            <Text className="text-xl font-black text-neutral-900">Expenses</Text>
            <Text className="text-xs text-neutral-500">Total: ₹{totalAmount.toLocaleString('en-IN')}</Text>
          </View>
        </View>
        <TouchableOpacity
          onPress={() => setModalOpen(true)}
          className="bg-cyan-600 w-10 h-10 rounded-full items-center justify-center"
        >
          <Plus size={22} color="#fff" />
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#0891b2" />
        </View>
      ) : (
        <FlatList
          data={expenses}
          keyExtractor={(item) => item.id.toString()}
          refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => { refetch(); }} />}
          contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
          ListEmptyComponent={
            <View className="bg-white p-8 rounded-3xl border border-neutral-100 items-center mt-8">
              <Text className="text-neutral-500 font-medium">No expenses logged yet.</Text>
            </View>
          }
          renderItem={({ item }) => (
            <View className="bg-white p-4 rounded-2xl mb-3 border border-neutral-100 shadow-sm flex-row items-center justify-between">
              <View className="flex-row items-center flex-1 pr-2">
                <View className="w-11 h-11 rounded-xl bg-cyan-50 items-center justify-center mr-3">
                  <TrendingDown size={20} color="#0891b2" />
                </View>
                <View className="flex-1">
                  <Text className="text-base font-bold text-neutral-900" numberOfLines={1}>{item.title}</Text>
                  <Text className="text-xs text-neutral-500">{item.category} • {new Date(item.spentOn).toLocaleDateString('en-IN')}</Text>
                </View>
              </View>
              <Text className="text-base font-black text-red-600">-₹{item.amount}</Text>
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
            <TextInput value={title} onChangeText={setTitle} placeholder="Expense Title (e.g. Plumber repair)" className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 mb-3" />
            <TextInput value={amount} onChangeText={setAmount} keyboardType="numeric" placeholder="Amount (₹)" className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 mb-3" />
            <View className="flex-row flex-wrap gap-2 mb-3">
              {CATEGORIES.map((c) => (
                <TouchableOpacity key={c} onPress={() => setCategory(c)} className={`px-3 py-1.5 rounded-lg border ${category === c ? 'bg-cyan-600 border-cyan-600' : 'border-neutral-200'}`}>
                  <Text className={`text-xs font-bold ${category === c ? 'text-white' : 'text-neutral-700'}`}>{c}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <TextInput value={note} onChangeText={setNote} placeholder="Note (Optional)" className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 mb-5" />
            <TouchableOpacity onPress={handleSave} disabled={saving} className="bg-cyan-600 py-3.5 rounded-xl items-center">
              <Text className="text-white font-bold">{saving ? 'Saving...' : 'Save Expense'}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
