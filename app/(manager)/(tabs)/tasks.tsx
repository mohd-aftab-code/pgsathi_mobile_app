import React, { useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, ActivityIndicator, Alert, RefreshControl, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ClipboardList, AlertTriangle, IndianRupee, Mail, MessageCircle, ChevronRight } from 'lucide-react-native';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  fetchManagerComplaints,
  fetchManageReminders,
  fetchManagerLeads,
  updateComplaintStatus,
} from '../../../src/services/ownerService';
import { buildWhatsAppUrl, extractErrorMessage } from '../../../src/services/api';
import { ScreenHeader, EmptyState } from '../../../src/components';
import { COLORS, SHADOWS } from '../../../src/theme/tokens';

export default function ManagerTasks() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [busyId, setBusyId] = useState<string | null>(null);

  const { data: complaints, isLoading: l1, isRefetching: r1f, refetch: r1 } = useQuery({
    queryKey: ['manager-complaints'],
    queryFn: () => fetchManagerComplaints(),
  });

  const { data: reminders, isLoading: l2, isRefetching: r2f, refetch: r2 } = useQuery({
    queryKey: ['pg-reminders'],
    queryFn: () => fetchManageReminders(),
  });

  const { data: leads, isLoading: l3, isRefetching: r3f, refetch: r3 } = useQuery({
    queryKey: ['manager-leads'],
    queryFn: () => fetchManagerLeads(),
  });

  const tasks = [
    ...(complaints || [])
      .filter((c: any) => c.status === 'OPEN' || c.status === 'IN_PROGRESS')
      .map((c: any) => ({
        id: `c-${c.id}`,
        rawId: c.id,
        listingId: c.listingId,
        kind: 'COMPLAINT',
        title: c.title,
        subtitle: `${c.listing?.title || 'PG'} • Complaint from ${c.tenant?.name || 'Tenant'}`,
      })),
    ...(reminders?.data || []).slice(0, 12).map((t: any) => ({
      id: `r-${t.id}`,
      rawId: t.id,
      listingId: t.listingId,
      name: t.name,
      phone: t.phone,
      due: t.due,
      kind: 'RENT_DUE',
      title: `Collect ₹${t.due.toLocaleString('en-IN')} rent from ${t.name}`,
      subtitle: `${t.listing?.title || 'PG'} • Pending for ${reminders?.month}`,
    })),
    ...(leads || [])
      .filter((l: any) => !l.isRead)
      .map((l: any) => ({
        id: `l-${l.id}`,
        rawId: l.id,
        listingId: l.listingId,
        kind: 'LEAD',
        title: `Follow up with ${l.name}`,
        subtitle: `${l.listing?.title || 'PG'} • Unread enquiry`,
      })),
  ];

  const handleResolveComplaint = async (idKey: string, rawId: number) => {
    setBusyId(idKey);
    try {
      await updateComplaintStatus(rawId, { status: 'RESOLVED' });
      queryClient.invalidateQueries({ queryKey: ['manager-complaints'] });
      Alert.alert('Done', 'Complaint marked as resolved.');
    } catch (err: any) {
      Alert.alert('Error', extractErrorMessage(err, 'Failed to resolve complaint'));
    } finally {
      setBusyId(null);
    }
  };

  const handleWhatsAppRemind = (t: any) => {
    const msg = `Hi ${t.name}, gentle reminder that your PG rent of ₹${t.due} for ${reminders?.month} is due. Kindly clear it at your earliest. - PGSathi`;
    const waUrl = buildWhatsAppUrl(t.phone, msg);
    if (waUrl) Linking.openURL(waUrl);
  };

  const refetchAll = () => {
    r1();
    r2();
    r3();
  };

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top']}>
      <ScreenHeader
        title="Action Items"
        subtitle={`${tasks.length} pending across assigned PGs`}
        showBack={false}
      />

      {l1 || l2 || l3 ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color={COLORS.primary[600]} />
        </View>
      ) : (
        <FlatList
          data={tasks}
          keyExtractor={(item) => item.id}
          refreshControl={<RefreshControl refreshing={r1f || r2f || r3f} onRefresh={refetchAll} />}
          contentContainerStyle={{ padding: 14, paddingBottom: 32 }}
          ListEmptyComponent={
            <EmptyState
              icon={<ClipboardList size={28} color={COLORS.primary[600]} />}
              title="All caught up!"
              description="No pending tasks across your assigned PGs."
            />
          }
          renderItem={({ item }) => (
            <View
              className="bg-white p-3.5 rounded-2xl mb-2.5 border border-neutral-200/80 flex-row items-center justify-between"
              style={SHADOWS.card}
            >
              <View className="flex-row items-center flex-1 pr-2.5">
                <View className="w-9 h-9 rounded-xl bg-violet-50 items-center justify-center mr-2.5">
                  {item.kind === 'COMPLAINT' ? (
                    <AlertTriangle size={17} color="#dc2626" />
                  ) : item.kind === 'RENT_DUE' ? (
                    <IndianRupee size={17} color="#16a34a" />
                  ) : (
                    <Mail size={17} color="#db2777" />
                  )}
                </View>
                <View className="flex-1">
                  <Text className="text-[13px] font-bold text-neutral-900" numberOfLines={1}>{item.title}</Text>
                  <Text className="text-[11px] text-neutral-500 mt-0.5" numberOfLines={1}>{item.subtitle}</Text>
                </View>
              </View>
              {item.kind === 'COMPLAINT' ? (
                <TouchableOpacity
                  disabled={busyId === item.id}
                  onPress={() => handleResolveComplaint(item.id, item.rawId)}
                  className="bg-primary-600 px-3 py-1.5 rounded-full"
                >
                  <Text className="text-white text-[11px] font-bold">
                    {busyId === item.id ? '...' : 'Resolve'}
                  </Text>
                </TouchableOpacity>
              ) : item.kind === 'RENT_DUE' ? (
                <TouchableOpacity
                  onPress={() => handleWhatsAppRemind(item)}
                  className="bg-green-50 border border-green-200 px-2.5 py-1.5 rounded-full flex-row items-center gap-1"
                >
                  <MessageCircle size={12} color="#15803d" />
                  <Text className="text-green-700 text-[11px] font-bold">Remind</Text>
                </TouchableOpacity>
              ) : item.listingId ? (
                <TouchableOpacity
                  onPress={() => router.push(`/(manager)/manage/${item.listingId}/enquiries` as any)}
                  className="bg-pink-50 border border-pink-200 px-2.5 py-1.5 rounded-full flex-row items-center gap-1"
                >
                  <Text className="text-pink-700 text-[11px] font-bold">Open</Text>
                  <ChevronRight size={12} color="#be185d" />
                </TouchableOpacity>
              ) : null}
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
}
