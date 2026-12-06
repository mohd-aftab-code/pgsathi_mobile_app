import React, { useMemo, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, ActivityIndicator, Alert, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Star, Check, X } from 'lucide-react-native';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchOwnerReviews, moderateOwnerReview } from '../../src/services/ownerService';
import { extractErrorMessage } from '../../src/services/api';
import { EmptyState, PropertySwitcher, ScreenHeader, StatusBadge } from '../../src/components';
import { COLORS, SHADOWS } from '../../src/theme/tokens';
import { useOwnerStore } from '../../src/store/ownerStore';

export default function Reviews() {
  const queryClient = useQueryClient();
  const { selectedListingId } = useOwnerStore();
  const [busyId, setBusyId] = useState<number | null>(null);

  const { data: reviews, isLoading, error, refetch, isRefetching } = useQuery({
    queryKey: ['owner-reviews'],
    queryFn: fetchOwnerReviews,
  });

  const filteredReviews = useMemo(() => {
    const list = reviews || [];
    if (!selectedListingId) return list;
    return list.filter((r: any) => Number(r.listingId || r.listing?.id) === selectedListingId);
  }, [reviews, selectedListingId]);

  const handleModerate = async (reviewId: number, action: 'APPROVE' | 'REJECT') => {
    setBusyId(reviewId);
    try {
      await moderateOwnerReview(reviewId, action);
      queryClient.invalidateQueries({ queryKey: ['owner-reviews'] });
    } catch (err: any) {
      Alert.alert('Error', extractErrorMessage(err, 'Failed to moderate review'));
    } finally {
      setBusyId(null);
    }
  };

  const renderReview = ({ item }: { item: any }) => (
    <View className="bg-white p-4 rounded-2xl mb-4 border border-neutral-200/80" style={SHADOWS.card}>
      <View className="flex-row justify-between items-center mb-2">
        <Text className="text-sm font-bold text-neutral-900">{item.user?.name || 'Tenant'}</Text>
        <View className="flex-row items-center bg-orange-50 px-2 py-1 rounded-md border border-orange-100">
          <Star size={12} color="#f59e0b" fill="#f59e0b" />
          <Text className="text-xs font-bold text-orange-700 ml-1">{item.rating}</Text>
        </View>
      </View>
      <Text className="text-xs text-neutral-500 font-medium mb-2">at {item.listing?.title}</Text>
      {item.comment ? <Text className="text-sm text-neutral-700 leading-relaxed mb-3">{item.comment}</Text> : null}

      <View className="flex-row justify-between items-center pt-3 border-t border-neutral-100">
        <Text className="text-[10px] text-neutral-400">{new Date(item.createdAt).toLocaleDateString('en-IN')}</Text>
        {!item.isApproved ? (
          <View className="flex-row gap-2">
            <TouchableOpacity
              disabled={busyId === item.id}
              onPress={() => handleModerate(item.id, 'APPROVE')}
              className="bg-green-100 px-3 py-1.5 rounded-lg flex-row items-center gap-1"
            >
              <Check size={12} color="#15803d" />
              <Text className="text-xs font-bold text-green-700">Approve</Text>
            </TouchableOpacity>
            <TouchableOpacity
              disabled={busyId === item.id}
              onPress={() => handleModerate(item.id, 'REJECT')}
              className="bg-red-100 px-3 py-1.5 rounded-lg flex-row items-center gap-1"
            >
              <X size={12} color="#b91c1c" />
              <Text className="text-xs font-bold text-red-700">Reject</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <StatusBadge label="PUBLISHED" />
        )}
      </View>
    </View>
  );

  return (
    <SafeAreaView edges={['top', 'bottom']} className="flex-1 bg-canvas">
      <ScreenHeader title="Tenant Reviews" subtitle="Approve or moderate resident feedback" />
      <PropertySwitcher variant="bar" />

      {isLoading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color={COLORS.primary[600]} />
        </View>
      ) : error ? (
        <View className="flex-1 justify-center items-center px-6">
          <Text className="text-red-500 text-center font-bold">Failed to load reviews.</Text>
        </View>
      ) : (
        <FlatList
          data={filteredReviews}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderReview}
          refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => { refetch(); }} />}
          contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <EmptyState
              icon={<Star size={28} color={COLORS.primary[600]} />}
              title="No Reviews Yet"
              description="Reviews from your tenants will appear here once submitted."
            />
          }
        />
      )}
    </SafeAreaView>
  );
}
