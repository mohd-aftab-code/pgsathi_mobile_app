import React from 'react';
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
import { ScreenHeader, EmptyState } from '../../../src/components';
import { COLORS, SHADOWS } from '../../../src/theme/tokens';

export default function ManagerTasks() {
  const router = useRouter();
  const queryClient = useQueryClient();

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
      title: `Collect ₹${t.due} rent from ${t.name}`,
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

  const handleResolveComplaint = async (rawId: number) => {
    try {
      await updateComplaintStatus(rawId, { status: 'RESOLVED' });
      queryClient.invalidateQueries({ queryKey: ['manager-complaints'] });
      Alert.alert('Done', 'Complaint resolved.');
    } catch {}
  };

  const handleWhatsAppRemind = (t: any) => {
    const cleanPhone = String(t.phone || '').replace(/\D/g, '').slice(-10);
    const msg = `Hi ${t.name}, gentle reminder that your PG rent of ₹${t.due} for ${reminders?.month} is due. Kindly clear it at your earliest. - PGSathi`;
    Linking.openURL(`https://wa.me/91${cleanPhone.slice(-10)}?text=${encodeURIComponent(msg)}`);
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
        subtitle={`Open complaints, pending rents & unread leads (${tasks.length})`}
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
          contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
          ListEmptyComponent={
            <EmptyState
              icon={<ClipboardList size={28} color={COLORS.primary[600]} />}
              title="All caught up!"
              description="No pending tasks across your assigned PGs."
            />
          }
          renderItem={({ item }) => (
            <View
              className="bg-white p-4 rounded-2xl mb-3 border border-neutral-200/80 flex-row items-center justify-between"
              style={SHADOWS.card}
            >
              <View className="flex-row items-center flex-1 pr-3">
                <View className="w-11 h-11 rounded-xl bg-violet-50 items-center justify-center mr-3">
                  {item.kind === 'COMPLAINT' ? (
                    <AlertTriangle size={20} color="#dc2626" />
                  ) : item.kind === 'RENT_DUE' ? (
                    <IndianRupee size={20} color="#16a34a" />
                  ) : (
                    <Mail size={20} color="#db2777" />
                  )}
                </View>
                <View className="flex-1">
                  <Text className="text-sm font-bold text-neutral-900 mb-0.5">{item.title}</Text>
                  <Text className="text-xs text-neutral-500">{item.subtitle}</Text>
                </View>
              </View>
              {item.kind === 'COMPLAINT' ? (
                <TouchableOpacity
                  onPress={() => handleResolveComplaint(item.rawId)}
                  className="bg-violet-600 px-3 py-1.5 rounded-lg"
                >
                  <Text className="text-white text-xs font-bold">Resolve</Text>
                </TouchableOpacity>
              ) : item.kind === 'RENT_DUE' ? (
                <TouchableOpacity
                  onPress={() => handleWhatsAppRemind(item)}
                  className="bg-green-50 border border-green-200 px-2.5 py-1.5 rounded-lg flex-row items-center gap-1"
                >
                  <MessageCircle size={12} color="#15803d" />
                  <Text className="text-green-700 text-xs font-bold">Remind</Text>
                </TouchableOpacity>
              ) : item.listingId ? (
                <TouchableOpacity
                  onPress={() => router.push(`/(manager)/manage/${item.listingId}/enquiries` as any)}
                  className="bg-pink-50 border border-pink-200 px-2.5 py-1.5 rounded-lg flex-row items-center gap-1"
                >
                  <Text className="text-pink-700 text-xs font-bold">Open</Text>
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
