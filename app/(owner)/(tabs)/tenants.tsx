import React, { useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Linking,
  Modal,
  Alert,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchManagerTenants, updateManageTenant } from '../../../src/services/ownerService';
import { extractErrorMessage } from '../../../src/services/api';
import { Phone, MessageCircle, User, X } from 'lucide-react-native';
import { Skeleton, ScreenHeader, EmptyState } from '../../../src/components';
import { COLORS, SHADOWS } from '../../../src/theme/tokens';
import { format } from 'date-fns';
import { useAuthStore } from '../../../src/store/authStore';

export default function TenantsScreen() {
  const { listingId } = useLocalSearchParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const [selectedTenant, setSelectedTenant] = useState<any>(null);
  const [saving, setSaving] = useState(false);

  const { data: tenants, isLoading, error, refetch, isRefetching } = useQuery({
    queryKey: ['manager-tenants', listingId],
    queryFn: () => fetchManagerTenants(listingId as string | undefined),
    enabled: isAuthenticated,
  });

  const handleCall = (phone: string) => Linking.openURL(`tel:${phone}`);

  const handleWhatsApp = (phone: string, name: string) => {
    const text = `Hi ${name}, this is your PG Manager.`;
    Linking.openURL(`https://wa.me/91${String(phone || '').replace(/\D/g, '').slice(-10)}?text=${encodeURIComponent(text)}`);
  };

  const handleVacateTenant = async () => {
    if (!selectedTenant) return;
    Alert.alert('Mark as Vacated?', `This will vacate ${selectedTenant.name} and free their bed.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Confirm Vacate',
        style: 'destructive',
        onPress: async () => {
          setSaving(true);
          try {
            await updateManageTenant(selectedTenant.id, { status: 'VACATED', checkOutDate: new Date().toISOString() });
            setSelectedTenant(null);
            queryClient.invalidateQueries({ queryKey: ['manager-tenants'] });
            Alert.alert('Updated', 'Tenant marked as vacated.');
          } catch (err: any) {
            Alert.alert('Error', extractErrorMessage(err, 'Failed to vacate tenant'));
          } finally {
            setSaving(false);
          }
        },
      },
    ]);
  };

  const renderTenant = ({ item }: { item: any }) => {
    const currentMonthStr = format(new Date(), 'yyyy-MM');
    const hasPaidThisMonth = item.payments?.some((p: any) => p.forMonth === currentMonthStr && p.type === 'RENT');
    const roomLabel = item.bed?.room?.name || item.room?.name;
    const bedLabel = item.bed?.name;

    return (
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={() => router.push(`/(owner)/tenant/${item.id}` as any)}
        className="bg-white rounded-2xl border border-neutral-200/80 p-4 mb-4"
        style={SHADOWS.card}
      >
        <View className="flex-row items-start justify-between mb-3">
          <View className="flex-row items-center gap-3 flex-1">
            <View className="w-12 h-12 rounded-full bg-violet-100 items-center justify-center border border-violet-200">
              <Text className="font-bold text-violet-700 text-lg">
                {(item.name || 'T').charAt(0).toUpperCase()}
              </Text>
            </View>
            <View className="flex-1 pr-2">
              <Text className="font-extrabold text-neutral-900 text-base" numberOfLines={1}>
                {item.name}
              </Text>
              <Text className="text-xs text-neutral-500 font-medium mt-0.5" numberOfLines={1}>
                {item.listing?.title}
              </Text>
            </View>
          </View>

          <View className={`px-2.5 py-1 rounded border ${hasPaidThisMonth ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
            <Text className={`text-[10px] font-bold uppercase ${hasPaidThisMonth ? 'text-green-700' : 'text-red-700'}`}>
              {hasPaidThisMonth ? 'Paid' : 'Due'}
            </Text>
          </View>
        </View>

        <View className="flex-row items-center gap-4 bg-neutral-50 p-3 rounded-xl border border-neutral-100 mb-3">
          <View className="flex-1">
            <Text className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest mb-1">Room / Bed</Text>
            <Text className="text-sm font-bold text-neutral-900">
              {roomLabel ? `${roomLabel}${bedLabel ? ` - ${bedLabel}` : ''}` : 'Unassigned'}
            </Text>
          </View>
          <View className="w-px h-8 bg-neutral-200" />
          <View className="flex-1">
            <Text className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest mb-1">Rent</Text>
            <Text className="text-sm font-bold text-neutral-900">₹{item.monthlyRent}</Text>
          </View>
        </View>

        <View className="pt-3 border-t border-neutral-100 flex-row items-center justify-between">
          <View className="flex-row items-center gap-2">
            <TouchableOpacity
              onPress={() => handleCall(item.phone)}
              className="w-10 h-10 items-center justify-center bg-blue-50 border border-blue-100 rounded-xl"
            >
              <Phone size={16} color="#1d4ed8" />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => handleWhatsApp(item.phone, item.name)}
              className="w-10 h-10 items-center justify-center bg-green-50 border border-green-100 rounded-xl"
            >
              <MessageCircle size={16} color="#15803d" />
            </TouchableOpacity>
          </View>

          <TouchableOpacity onPress={() => router.push(`/(owner)/tenant/${item.id}` as any)} className="bg-neutral-900 px-4 py-2 rounded-xl">
            <Text className="text-white font-bold text-xs">View Details</Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top']}>
      <ScreenHeader title="Tenants" subtitle="Manage all your active PG tenants" showBack={Boolean(listingId)} />

      {isLoading ? (
        <View className="px-5 pt-4">
          {[1, 2, 3].map((k) => (
            <View key={k} className="bg-white rounded-2xl mb-4 p-4">
              <Skeleton width="100%" height={110} borderRadius={12} />
            </View>
          ))}
        </View>
      ) : error ? (
        <View className="flex-1 justify-center items-center px-6">
          <Text className="text-red-500 text-center font-bold">Failed to load tenants.</Text>
        </View>
      ) : (
        <FlatList
          data={tenants}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderTenant}
          refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => { refetch(); }} />}
          contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 16, paddingBottom: 24 }}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <EmptyState
              icon={<User size={28} color={COLORS.primary[600]} />}
              title="No active tenants"
              description="Add tenants from Manage PG → Add Tenant."
            />
          }
        />
      )}

      <Modal visible={!!selectedTenant} animationType="slide" transparent>
        <View className="flex-1 bg-black/50 justify-end">
          <View className="bg-white rounded-t-3xl p-6">
            <View className="flex-row justify-between items-center mb-4">
              <Text className="text-lg font-black text-neutral-900">{selectedTenant?.name}</Text>
              <TouchableOpacity onPress={() => setSelectedTenant(null)}>
                <X size={22} color="#171717" />
              </TouchableOpacity>
            </View>
            <Text className="text-sm text-neutral-600 mb-1">Phone: {selectedTenant?.phone}</Text>
            <Text className="text-sm text-neutral-600 mb-1">PG: {selectedTenant?.listing?.title}</Text>
            <Text className="text-sm text-neutral-600 mb-1">Monthly Rent: ₹{selectedTenant?.monthlyRent}</Text>
            <Text className="text-sm text-neutral-600 mb-5">Security Deposit: ₹{selectedTenant?.securityDeposit || 0}</Text>

            <TouchableOpacity
              onPress={handleVacateTenant}
              disabled={saving}
              className="bg-red-600 py-3.5 rounded-xl items-center"
            >
              <Text className="text-white font-bold">{saving ? 'Processing...' : 'Mark Tenant Vacated'}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
