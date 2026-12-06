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
import { Plus, UserSquare2, PhoneCall, IndianRupee, X, Edit3, Trash2 } from 'lucide-react-native';
import { fetchManageStaff, payoutManageStaff, updateManageStaff, deleteManageStaff } from '../../../../src/services/ownerService';
import { extractErrorMessage } from '../../../../src/services/api';
import { ScreenHeader, EmptyState } from '../../../../src/components';
import { COLORS, SHADOWS } from '../../../../src/theme/tokens';

export default function Staff() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const queryClient = useQueryClient();

  const [payoutStaff, setPayoutStaff] = useState<any>(null);
  const [payoutAmount, setPayoutAmount] = useState('');
  const [editingStaff, setEditingStaff] = useState<any>(null);
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editSalary, setEditSalary] = useState('');
  const [editPassword, setEditPassword] = useState('');
  const [saving, setSaving] = useState(false);

  const openEditStaff = (item: any) => {
    setEditingStaff(item);
    setEditName(item.name || '');
    setEditPhone(item.phone || '');
    setEditSalary(String(item.salary || 0));
    setEditPassword('');
  };

  const handleSaveEditStaff = async () => {
    if (!editingStaff || !editName.trim()) return;
    setSaving(true);
    try {
      await updateManageStaff(editingStaff.id, {
        name: editName.trim(),
        phone: editPhone.trim() || undefined,
        salary: parseInt(editSalary || '0', 10) || 0,
        password: editPassword.trim().length >= 6 ? editPassword.trim() : undefined,
        loginEmail: editingStaff.loginEmail,
      });
      setEditingStaff(null);
      queryClient.invalidateQueries({ queryKey: ['pg-staff', id] });
      Alert.alert('Updated', 'Staff details updated.');
    } catch (err: any) {
      Alert.alert('Error', extractErrorMessage(err, 'Failed to update staff'));
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteStaff = (item: any) => {
    Alert.alert('Remove Staff?', `Deactivate ${item.name}?${item.role === 'MANAGER' ? ' Manager app access will be revoked.' : ''}`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Deactivate',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteManageStaff(item.id);
            queryClient.invalidateQueries({ queryKey: ['pg-staff', id] });
          } catch (err: any) {
            Alert.alert('Error', extractErrorMessage(err, 'Failed to deactivate staff'));
          }
        },
      },
    ]);
  };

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
        <View className="flex-row gap-1.5">
          {item.phone && (
            <TouchableOpacity onPress={() => Linking.openURL(`tel:${item.phone}`)} className="bg-neutral-100 p-2 rounded-xl">
              <PhoneCall size={14} color={COLORS.neutral[600]} />
            </TouchableOpacity>
          )}
          <TouchableOpacity onPress={() => openEditStaff(item)} className="bg-neutral-100 p-2 rounded-xl">
            <Edit3 size={14} color={COLORS.neutral[700]} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => handleDeleteStaff(item)} className="bg-red-50 p-2 rounded-xl">
            <Trash2 size={14} color="#dc2626" />
          </TouchableOpacity>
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
      {/* Edit Staff Modal */}
      <Modal visible={!!editingStaff} animationType="slide" transparent>
        <View className="flex-1 bg-black/50 justify-end">
          <View className="bg-white rounded-t-3xl p-6 pb-8">
            <View className="flex-row justify-between items-center mb-4">
              <Text className="text-lg font-black text-neutral-900">Edit Staff — {editingStaff?.name}</Text>
              <TouchableOpacity onPress={() => setEditingStaff(null)}>
                <X size={22} color={COLORS.neutral[900]} />
              </TouchableOpacity>
            </View>
            <Text className="text-xs font-bold text-neutral-600 mb-1">Full Name</Text>
            <TextInput value={editName} onChangeText={setEditName} className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 mb-3 text-neutral-900" />
            <Text className="text-xs font-bold text-neutral-600 mb-1">Phone</Text>
            <TextInput value={editPhone} onChangeText={setEditPhone} keyboardType="numeric" maxLength={10} className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 mb-3 text-neutral-900" />
            <Text className="text-xs font-bold text-neutral-600 mb-1">Monthly Salary (₹)</Text>
            <TextInput value={editSalary} onChangeText={setEditSalary} keyboardType="numeric" className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 mb-3 text-neutral-900" />
            {editingStaff?.role === 'MANAGER' && (
              <>
                <Text className="text-xs font-bold text-neutral-600 mb-1">Reset Password (Optional, min 6 chars)</Text>
                <TextInput value={editPassword} onChangeText={setEditPassword} secureTextEntry placeholder="Leave blank to keep unchanged" className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 mb-4 text-neutral-900" />
              </>
            )}
            <TouchableOpacity onPress={handleSaveEditStaff} disabled={saving} className="bg-primary-600 py-3.5 rounded-2xl items-center mt-1">
              <Text className="text-white font-bold">{saving ? 'Saving...' : 'Save Changes'}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
