import React from 'react';
import { View, Text, TouchableOpacity, FlatList, ActivityIndicator, Alert, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter, useSegments } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, BedDouble, Trash2 } from 'lucide-react-native';
import { fetchListingRooms, deleteManageRoom } from '../../../../src/services/ownerService';
import { extractErrorMessage } from '../../../../src/services/api';
import { ScreenHeader, EmptyState } from '../../../../src/components';
import { COLORS, SHADOWS } from '../../../../src/theme/tokens';

export default function RoomsManagement() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const segments = useSegments();
  const queryClient = useQueryClient();
  const base = segments[0] === '(manager)' ? '/(manager)' : '/(owner)';

  const { data: rooms, isLoading, error, refetch, isRefetching } = useQuery({
    queryKey: ['listing-rooms', id],
    queryFn: () => fetchListingRooms(id as string),
    enabled: !!id,
  });

  const handleDeleteRoom = (room: any) => {
    Alert.alert('Delete Room?', `Delete Room ${room.name}? Only vacant rooms can be deleted.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteManageRoom(room.id);
            queryClient.invalidateQueries({ queryKey: ['listing-rooms', id] });
          } catch (err: any) {
            Alert.alert('Cannot Delete', extractErrorMessage(err, 'Failed to delete room'));
          }
        },
      },
    ]);
  };

  const renderRoom = ({ item }: { item: any }) => (
    <View className="bg-white p-4 rounded-2xl mb-4 border border-neutral-200/80" style={SHADOWS.card}>
      <View className="flex-row justify-between items-start mb-2">
        <View>
          <Text className="text-lg font-bold text-neutral-900">Room {item.name}</Text>
          <Text className="text-xs text-neutral-500 font-medium">
            Floor: {item.floor || 'N/A'} • {item.sharing}-Sharing
          </Text>
        </View>
        <TouchableOpacity onPress={() => handleDeleteRoom(item)} className="bg-red-50 border border-red-100 p-2 rounded-xl">
          <Trash2 size={16} color="#dc2626" />
        </TouchableOpacity>
      </View>

      <View className="flex-row justify-between items-end mt-4">
        <View className="flex-row items-center gap-2">
          <View className="bg-primary-50 border border-primary-100 p-2 rounded-xl">
            <BedDouble size={20} color={COLORS.primary[600]} />
          </View>
          <View>
            <Text className="text-sm font-bold text-neutral-900">
              {item.freeBeds} / {item.totalBeds} Beds Free
            </Text>
            <Text className="text-xs text-neutral-500">₹{item.price}/bed</Text>
          </View>
        </View>

        <TouchableOpacity
          className="bg-neutral-900 px-4 py-2 rounded-xl"
          onPress={() => router.push(`${base}/manage/${id}/room/${item.id}/beds` as any)}
        >
          <Text className="text-white text-xs font-bold">Manage Beds</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView edges={['top', 'bottom']} className="flex-1 bg-canvas">
      <ScreenHeader
        title="Rooms & Beds"
        subtitle={`${rooms?.length ?? 0} rooms configured`}
        rightSlot={
          <TouchableOpacity
            className="w-10 h-10 rounded-xl items-center justify-center bg-primary-600"
            onPress={() => router.push(`${base}/manage/${id}/add-room` as any)}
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
          <Text className="text-red-500 text-center font-bold">Failed to load rooms.</Text>
        </View>
      ) : (
        <FlatList
          data={rooms}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderRoom}
          refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => { refetch(); }} />}
          contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <EmptyState
              icon={<BedDouble size={28} color={COLORS.primary[600]} />}
              title="No Rooms Added"
              description="Add rooms to this property to start managing beds and tenants."
              actionLabel="Add First Room"
              onAction={() => router.push(`${base}/manage/${id}/add-room` as any)}
            />
          }
        />
      )}
    </SafeAreaView>
  );
}
