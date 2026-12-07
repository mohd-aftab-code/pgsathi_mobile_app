import React, { useState } from 'react';
import { View, Text, TouchableOpacity, FlatList, ActivityIndicator, Linking, RefreshControl, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams } from 'expo-router';
import { BellRing, MessageCircle, Send } from 'lucide-react-native';
import { useQuery } from '@tanstack/react-query';
import { fetchManageReminders, sendManageRentReminderPush } from '../../../../src/services/ownerService';
import { extractErrorMessage } from '../../../../src/services/api';
import { ScreenHeader, EmptyState } from '../../../../src/components';
import { COLORS, SHADOWS } from '../../../../src/theme/tokens';

export default function RemindersScreen() {
  const { id } = useLocalSearchParams();
  const listingIdStr = id ? String(id) : undefined;
  const [sendingId, setSendingId] = useState<number | 'all' | null>(null);

  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['pg-reminders', listingIdStr],
    queryFn: () => fetchManageReminders(undefined, listingIdStr),
  });

  const pending = data?.data || [];
  const totalPending = data?.totalPending || 0;

  const sendWhatsAppReminder = (tenant: any) => {
    const cleanPhone = String(tenant.phone || '').replace(/\D/g, '').slice(-10);
    const msg = `Hi ${tenant.name}, gentle reminder that your PG rent of ₹${tenant.due} for ${data?.month} is due. Kindly clear it at your earliest. - PGSathi`;
    Linking.openURL(`https://wa.me/91${cleanPhone.slice(-10)}?text=${encodeURIComponent(msg)}`);
  };

  const handlePushReminder = async (tenantId?: number) => {
    setSendingId(tenantId ?? 'all');
    try {
      const res = await sendManageRentReminderPush({
        month: data?.month,
        listingId: listingIdStr,
        tenantId,
      });
      Alert.alert('Rent Reminder', res?.message || 'Push reminder processed.');
    } catch (err: any) {
      Alert.alert('Error', extractErrorMessage(err, 'Failed to send push reminder'));
    } finally {
      setSendingId(null);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top']}>
      <ScreenHeader
        title="Rent Reminders"
        subtitle={`Pending Total: ₹${totalPending.toLocaleString('en-IN')}`}
        rightSlot={
          pending.length > 0 ? (
            <TouchableOpacity
              onPress={() => handlePushReminder()}
              disabled={sendingId !== null}
              className="bg-primary-600 px-3 py-1.5 rounded-lg flex-row items-center gap-1"
            >
              <Send size={12} color="#fff" />
              <Text className="text-xs font-bold text-white">
                {sendingId === 'all' ? 'Sending...' : 'Push All'}
              </Text>
            </TouchableOpacity>
          ) : undefined
        }
      />

      {isLoading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#059669" />
        </View>
      ) : (
        <FlatList
          data={pending}
          keyExtractor={(item) => item.id.toString()}
          refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => { refetch(); }} />}
          contentContainerStyle={{ padding: 16 }}
          ListHeaderComponent={() => (
            <View className="bg-white p-4 rounded-2xl mb-4 border border-neutral-200 flex-row items-start">
              <BellRing size={20} color={COLORS.primary[600]} />
              <Text className="text-xs text-neutral-600 flex-1 ml-3 leading-5">
                Tenants with unpaid rent for {data?.month}. Send an instant App Push alert (works even if app is closed) or tap WhatsApp.
              </Text>
            </View>
          )}
          ListEmptyComponent={
            <EmptyState
              icon={<BellRing size={28} color="#16a34a" />}
              title="All Caught Up"
              description="All tenants have paid their rent for this month!"
            />
          }
          renderItem={({ item }) => (
            <View
              className="bg-white p-4 rounded-2xl mb-3 border border-neutral-200/80 flex-row items-center justify-between"
              style={SHADOWS.card}
            >
              <View className="flex-1 pr-3">
                <Text className="font-bold text-neutral-900 text-base">{item.name}</Text>
                <Text className="text-xs text-neutral-500">
                  {item.listing?.title} • Due: ₹{Number(item.due || 0).toLocaleString('en-IN')}
                </Text>
              </View>
              <View className="flex-row items-center gap-1.5">
                <TouchableOpacity
                  onPress={() => handlePushReminder(item.id)}
                  disabled={sendingId !== null}
                  className="bg-primary-50 border border-primary-200 px-2.5 py-2 rounded-xl flex-row items-center gap-1"
                >
                  <Send size={13} color={COLORS.primary[700]} />
                  <Text className="text-xs font-bold text-primary-700">
                    {sendingId === item.id ? '...' : 'Push'}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => sendWhatsAppReminder(item)}
                  className="bg-green-50 border border-green-200 px-2.5 py-2 rounded-xl flex-row items-center gap-1"
                >
                  <MessageCircle size={13} color="#15803d" />
                  <Text className="text-xs font-bold text-green-700">WA</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
}
