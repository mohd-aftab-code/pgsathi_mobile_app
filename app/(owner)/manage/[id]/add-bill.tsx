import React, { useState } from 'react';
import { View, Text, TouchableOpacity, TextInput, KeyboardAvoidingView, Platform, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, IndianRupee } from 'lucide-react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchManagerTenants, recordManagePayment } from '../../../../src/services/ownerService';
import { extractErrorMessage } from '../../../../src/services/api';

export default function AddBillScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const queryClient = useQueryClient();

  const [selectedTenantId, setSelectedTenantId] = useState<number | null>(null);
  const [month, setMonth] = useState(
    `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}`
  );
  const [amount, setAmount] = useState('');
  const [mode, setMode] = useState('UPI');
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);

  const { data: tenants } = useQuery({
    queryKey: ['manager-tenants', id],
    queryFn: () => fetchManagerTenants(id as string),
  });

  const handleSubmit = async () => {
    if (!selectedTenantId || !amount) {
      return Alert.alert('Required', 'Select a tenant and enter amount.');
    }

    setSaving(true);
    try {
      await recordManagePayment({
        tenantId: selectedTenantId,
        amount: parseInt(amount, 10),
        type: 'RENT',
        mode,
        forMonth: month,
        note: note.trim() || undefined,
      });
      queryClient.invalidateQueries({ queryKey: ['pg-payments', id] });
      queryClient.invalidateQueries({ queryKey: ['pg-bills', id] });
      queryClient.invalidateQueries({ queryKey: ['manager-tenants'] });
      Alert.alert('Payment Recorded', 'Receipt generated successfully.', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (err: any) {
      Alert.alert('Error', extractErrorMessage(err, 'Failed to record payment'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView edges={['top', 'bottom']} className="flex-1 bg-neutral-50">
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} className="flex-1">
        <View className="px-5 pt-6 pb-4 flex-row items-center border-b border-neutral-200 bg-white">
          <TouchableOpacity onPress={() => router.back()} className="mr-3">
            <ArrowLeft size={24} color="#171717" />
          </TouchableOpacity>
          <View>
            <Text className="text-xl font-black text-neutral-900">Record Rent Payment</Text>
            <Text className="text-xs text-neutral-500 font-medium">Create rent receipt for tenant</Text>
          </View>
        </View>

        <ScrollView className="flex-1" contentContainerStyle={{ padding: 20 }}>
          <Text className="text-xs font-bold text-neutral-700 mb-2">Select Tenant *</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-5">
            {(tenants || []).map((t: any) => {
              const active = selectedTenantId === t.id;
              return (
                <TouchableOpacity
                  key={t.id}
                  onPress={() => {
                    setSelectedTenantId(t.id);
                    if (!amount && t.monthlyRent) setAmount(String(t.monthlyRent));
                  }}
                  className={`mr-2 px-4 py-2.5 rounded-xl border ${active ? 'bg-green-600 border-green-600' : 'bg-white border-neutral-200'}`}
                >
                  <Text className={`font-bold text-xs ${active ? 'text-white' : 'text-neutral-800'}`}>
                    {t.name} (₹{t.monthlyRent})
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          <View className="flex-row gap-3 mb-4">
            <View className="flex-1">
              <Text className="text-xs font-bold text-neutral-700 mb-1.5">For Month (YYYY-MM)</Text>
              <TextInput value={month} onChangeText={setMonth} className="bg-white border border-neutral-200 rounded-xl px-4 h-12" />
            </View>
            <View className="flex-1">
              <Text className="text-xs font-bold text-neutral-700 mb-1.5">Amount (₹) *</Text>
              <View className="flex-row items-center bg-white border border-neutral-200 rounded-xl px-3 h-12">
                <IndianRupee size={15} color="#a3a3a3" />
                <TextInput keyboardType="numeric" value={amount} onChangeText={setAmount} placeholder="6000" className="flex-1 ml-1" />
              </View>
            </View>
          </View>

          <Text className="text-xs font-bold text-neutral-700 mb-2">Payment Mode</Text>
          <View className="flex-row gap-2 mb-4">
            {['UPI', 'CASH', 'BANK_TRANSFER'].map((m) => (
              <TouchableOpacity
                key={m}
                onPress={() => setMode(m)}
                className={`flex-1 py-2.5 rounded-xl border items-center ${mode === m ? 'bg-green-600 border-green-600' : 'bg-white border-neutral-200'}`}
              >
                <Text className={`font-bold text-xs ${mode === m ? 'text-white' : 'text-neutral-700'}`}>{m.replace('_', ' ')}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text className="text-xs font-bold text-neutral-700 mb-1.5">Note (Optional)</Text>
          <TextInput value={note} onChangeText={setNote} placeholder="Transaction ref or remarks" className="bg-white border border-neutral-200 rounded-xl px-4 h-12 mb-6" />

          <TouchableOpacity
            onPress={handleSubmit}
            disabled={saving}
            className={`w-full py-4 rounded-xl items-center ${saving ? 'bg-neutral-400' : 'bg-green-600'}`}
          >
            <Text className="text-white font-bold text-base">{saving ? 'Recording...' : 'Record Payment & Receipt'}</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
