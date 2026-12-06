import React, { useMemo, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, Alert, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchManagerComplaints, updateComplaintStatus } from '../../src/services/ownerService';
import { extractErrorMessage } from '../../src/services/api';
import { Wrench, CheckCircle2, Building2 } from 'lucide-react-native';
import { Skeleton, ScreenHeader, EmptyState, StatusBadge } from '../../src/components';
import { COLORS, SHADOWS } from '../../src/theme/tokens';
import { formatDistanceToNow } from 'date-fns';
import { useAuthStore } from '../../src/store/authStore';

type TabFilter = 'ALL' | 'OPEN' | 'RESOLVED';

export default function ComplaintsScreen() {
  const { listingId } = useLocalSearchParams();
  const queryClient = useQueryClient();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [tab, setTab] = useState<TabFilter>('ALL');

  const { data: complaints, isLoading, error, refetch, isRefetching } = useQuery({
    queryKey: ['manager-complaints', listingId],
    queryFn: () => fetchManagerComplaints(listingId as string | undefined),
    enabled: isAuthenticated,
  });

  const filtered = useMemo(() => {
    const list = complaints || [];
    if (tab === 'OPEN') return list.filter((c: any) => c.status === 'OPEN' || c.status === 'IN_PROGRESS');
    if (tab === 'RESOLVED') return list.filter((c: any) => c.status === 'RESOLVED');
    return list;
  }, [complaints, tab]);

  const handleResolve = async (id: number) => {
    setUpdatingId(id);
    try {
      await updateComplaintStatus(id, { status: 'RESOLVED' });
      queryClient.invalidateQueries({ queryKey: ['manager-complaints'] });
      Alert.alert('Resolved', 'Complaint marked as resolved and tenant notified.');
    } catch (err: any) {
      Alert.alert('Error', extractErrorMessage(err, 'Failed to resolve complaint'));
    } finally {
      setUpdatingId(null);
    }
  };

  const renderComplaint = ({ item }: { item: any }) => {
    const isUrgent = item.priority === 'URGENT' || item.priority === 'HIGH';
    const isOpen = item.status === 'OPEN' || item.status === 'IN_PROGRESS';

    return (
      <View
        className={`bg-white rounded-3xl border p-4 mb-3.5 ${
          isOpen && isUrgent ? 'border-red-300' : 'border-neutral-200/80'
        }`}
        style={SHADOWS.card}
      >
        <View className="flex-row items-start justify-between mb-3">
          <View className="flex-1 pr-3">
            <Text className="font-black text-neutral-900 text-base" numberOfLines={1}>
              {item.title}
            </Text>
            <View className="flex-row items-center gap-1 mt-1">
              <Building2 size={12} color={COLORS.primary[600]} />
              <Text className="text-xs text-neutral-500" numberOfLines={1}>
                {item.listing?.title || 'PG Property'}
              </Text>
            </View>
          </View>
          <StatusBadge label={item.status || 'OPEN'} />
        </View>

        {item.description ? (
          <View className="bg-neutral-50 p-3 rounded-2xl border border-neutral-100 mb-3.5">
            <Text className="text-xs text-neutral-600 italic" numberOfLines={3}>
              "{item.description}"
            </Text>
          </View>
        ) : null}

        <View className="flex-row items-center justify-between pt-3 border-t border-neutral-100">
          <View>
            <Text className="text-xs font-bold text-neutral-900">{item.tenant?.name || 'Tenant'}</Text>
            <Text className="text-[10px] text-neutral-500 mt-0.5">
              {formatDistanceToNow(new Date(item.createdAt), { addSuffix: true })}
            </Text>
          </View>

          {isOpen ? (
            <TouchableOpacity
              onPress={() => handleResolve(item.id)}
              disabled={updatingId === item.id}
              className="bg-primary-600 px-4 py-2 rounded-full"
            >
              <Text className="text-white font-bold text-xs">
                {updatingId === item.id ? 'Saving...' : 'Mark Resolved'}
              </Text>
            </TouchableOpacity>
          ) : (
            <View className="flex-row items-center gap-1 bg-green-50 border border-green-200 px-3 py-1 rounded-full">
              <CheckCircle2 size={14} color="#16a34a" />
              <Text className="text-xs font-bold text-green-700">Resolved</Text>
            </View>
          )}
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top']}>
      <ScreenHeader title="Complaints" subtitle={`${filtered.length} ticket${filtered.length === 1 ? '' : 's'}`} />

      <View className="bg-white border-b border-neutral-200 flex-row px-5">
        {(['ALL', 'OPEN', 'RESOLVED'] as TabFilter[]).map((t) => {
          const active = tab === t;
          return (
            <TouchableOpacity
              key={t}
              onPress={() => setTab(t)}
              className={`flex-1 py-3 items-center border-b-2 ${active ? 'border-primary-600' : 'border-transparent'}`}
            >
              <Text className={`text-xs font-bold ${active ? 'text-primary-700' : 'text-neutral-500'}`}>
                {t === 'ALL' ? 'All' : t === 'OPEN' ? 'Open' : 'Resolved'}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {isLoading ? (
        <View className="px-4 pt-4">
          {[1, 2, 3].map((k) => (
            <View key={k} className="bg-white rounded-3xl mb-4 p-4">
              <Skeleton width="100%" height={100} borderRadius={16} />
            </View>
          ))}
        </View>
      ) : error ? (
        <View className="flex-1 justify-center items-center px-6">
          <Text className="text-red-500 text-center font-bold">Failed to load complaints.</Text>
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderComplaint}
          refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => { refetch(); }} />}
          contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 16, paddingBottom: 32 }}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <EmptyState
              icon={<Wrench size={28} color={COLORS.primary[600]} />}
              title="No Complaints"
              description="Everything is running smoothly across your properties."
            />
          }
        />
      )}
    </SafeAreaView>
  );
}
