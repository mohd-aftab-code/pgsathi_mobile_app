import React, { useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, Alert, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchManagerComplaints, updateComplaintStatus } from '../../src/services/ownerService';
import { extractErrorMessage } from '../../src/services/api';
import { Wrench, CheckCircle2 } from 'lucide-react-native';
import { Skeleton, ScreenHeader, EmptyState } from '../../src/components';
import { COLORS } from '../../src/theme/tokens';
import { formatDistanceToNow } from 'date-fns';
import { useAuthStore } from '../../src/store/authStore';

export default function ComplaintsScreen() {
  const { listingId } = useLocalSearchParams();
  const queryClient = useQueryClient();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  const { data: complaints, isLoading, error, refetch, isRefetching } = useQuery({
    queryKey: ['manager-complaints', listingId],
    queryFn: () => fetchManagerComplaints(listingId as string | undefined),
    enabled: isAuthenticated,
  });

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
        className={`bg-white rounded-2xl shadow-sm border p-4 mb-4 ${
          isOpen ? (isUrgent ? 'border-red-200' : 'border-orange-200') : 'border-neutral-100'
        }`}
      >
        <View className="flex-row items-start justify-between mb-3">
          <View className="flex-1 pr-4">
            <Text className="font-extrabold text-neutral-900 text-base" numberOfLines={1}>
              {item.title}
            </Text>
            <Text className="text-xs text-neutral-500 mt-1">{item.listing?.title}</Text>
          </View>
          <View className={`px-2 py-1 rounded border ${isOpen ? 'bg-orange-50 border-orange-200' : 'bg-green-50 border-green-200'}`}>
            <Text className={`text-[10px] font-bold uppercase ${isOpen ? 'text-orange-700' : 'text-green-700'}`}>
              {item.status}
            </Text>
          </View>
        </View>

        {item.description ? (
          <View className="bg-neutral-50 p-3 rounded-xl border border-neutral-100 mb-4">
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
              className="bg-violet-600 px-4 py-2 rounded-xl"
            >
              <Text className="text-white font-bold text-xs">
                {updatingId === item.id ? 'Saving...' : 'Mark Resolved'}
              </Text>
            </TouchableOpacity>
          ) : (
            <View className="flex-row items-center gap-1">
              <CheckCircle2 size={16} color="#16a34a" />
              <Text className="text-xs font-bold text-green-600">Resolved</Text>
            </View>
          )}
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top']}>
      <ScreenHeader title="Complaints" subtitle="Manage tenant issues and requests" />

      {isLoading ? (
        <View className="px-5 pt-4">
          {[1, 2, 3].map((k) => (
            <View key={k} className="bg-white rounded-2xl mb-4 p-4">
              <Skeleton width="100%" height={100} borderRadius={12} />
            </View>
          ))}
        </View>
      ) : error ? (
        <View className="flex-1 justify-center items-center px-6">
          <Text className="text-red-500 text-center font-bold">Failed to load complaints.</Text>
        </View>
      ) : (
        <FlatList
          data={complaints}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderComplaint}
          refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => { refetch(); }} />}
          contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 16, paddingBottom: 24 }}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <EmptyState
              icon={<Wrench size={28} color={COLORS.primary[600]} />}
              title="No complaints!"
              description="Everything is running smoothly across your properties."
            />
          }
        />
      )}
    </SafeAreaView>
  );
}
