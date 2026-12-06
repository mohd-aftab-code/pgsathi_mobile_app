import React from 'react';
import { View, Text, TouchableOpacity, FlatList, ActivityIndicator, Alert, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter, useSegments } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, BedDouble, Trash2, ChevronRight } from 'lucide-react-native';
import { fetchListingRooms, deleteManageRoom } from '../../../../src/services/ownerService';
import { extractErrorMessage } from '../../../../src/services/api';
import { ScreenHeader, EmptyState, PropertySwitcher } from '../../../../src/components';
import { COLORS, SHADOWS } from '../../../../src/theme/tokens';
import { useOwnerStore } from '../../../../src/store/ownerStore';

const QUICK_SHARING_TYPES = [
  { label: '+ Single sharing', type: 'SINGLE_ROOM' },
  { label: '+ Double sharing', type: 'DOUBLE_SHARING' },
  { label: '+ Triple sharing', type: 'TRIPLE_SHARING' },
  { label: '+ Dormitory', type: 'DORMITORY' },
];

export default function RoomsManagement() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const segments = useSegments();
  const queryClient = useQueryClient();
  const isManager = segments[0] === '(manager)';
  const base = isManager ? '/(manager)' : '/(owner)';
  const setSelectedListingId = useOwnerStore((s) => s.setSelectedListingId);

  const { data: rooms, isLoading, error, refetch, isRefetching } = useQuery({
    queryKey: ['listing-rooms', id],
    queryFn: () => fetchListingRooms(id as string),
    enabled: !!id,
  });

  const totalBeds = (rooms || []).reduce((sum: number, r: any) => sum + (r.totalBeds || 0), 0);
  const freeBeds = (rooms || []).reduce((sum: number, r: any) => sum + (r.freeBeds || 0), 0);
  const occupiedBeds = Math.max(0, totalBeds - freeBeds);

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

  const renderRoom = ({ item }: { item: any }) => {
    const occupied = Math.max(0, (item.totalBeds || 0) - (item.freeBeds || 0));
    const pct = item.totalBeds > 0 ? Math.round((occupied / item.totalBeds) * 100) : 0;

    return (
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={() => router.push(`${base}/manage/${id}/room/${item.id}/beds` as any)}
        className="bg-white p-4 rounded-3xl mb-3.5 border border-neutral-200/80"
        style={SHADOWS.card}
      >
        <View className="flex-row justify-between items-start mb-3">
          <View className="flex-1 pr-2">
            <Text className="text-base font-black text-neutral-900">Room {item.name}</Text>
            <Text className="text-xs text-neutral-500 font-medium mt-0.5">
              Floor: {item.floor || 'Ground'} • {item.sharing}-Sharing • {item.freeBeds} of {item.totalBeds} free
            </Text>
          </View>
          <View className="items-end">
            <Text className="text-base font-black text-primary-700">₹{(item.price || 0).toLocaleString('en-IN')}/mo</Text>
            <Text className="text-[11px] font-semibold text-neutral-400">{item.totalBeds} beds</Text>
          </View>
        </View>

        <View className="h-2 bg-neutral-100 rounded-full overflow-hidden mb-3.5">
          <View className="h-full bg-primary-600 rounded-full" style={{ width: `${pct}%` }} />
        </View>

        <View className="flex-row justify-between items-center pt-2.5 border-t border-neutral-100">
          <TouchableOpacity
            onPress={() => handleDeleteRoom(item)}
            className="bg-red-50 border border-red-100 px-3 py-2 rounded-xl flex-row items-center gap-1"
          >
            <Trash2 size={14} color="#dc2626" />
            <Text className="text-xs font-bold text-red-600">Delete</Text>
          </TouchableOpacity>

          <View className="flex-row items-center gap-1 bg-primary-50 border border-primary-100 px-3.5 py-2 rounded-xl">
            <Text className="text-primary-700 text-xs font-bold">Manage Beds</Text>
            <ChevronRight size={14} color={COLORS.primary[700]} />
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView edges={['top', 'bottom']} className="flex-1 bg-canvas">
      <ScreenHeader
        title="Room Types & Rent"
        subtitle={`${rooms?.length ?? 0} rooms · ${totalBeds} beds`}
        rightSlot={
          <TouchableOpacity
            className="w-10 h-10 rounded-full items-center justify-center bg-primary-600"
            onPress={() => router.push(`${base}/manage/${id}/add-room` as any)}
          >
            <Plus size={20} color="#ffffff" />
          </TouchableOpacity>
        }
      />

      {!isManager && (
        <PropertySwitcher
          variant="bar"
          allowAll={false}
          valueId={Number(id) || undefined}
          onSelectProperty={(pg) => {
            if (pg && String(pg.id) !== String(id)) {
              setSelectedListingId(pg.id);
              router.replace(`/(owner)/manage/${pg.id}/rooms` as any);
            }
          }}
        />
      )}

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
          contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            <View className="mb-4">
              {/* Total Beds Summary Card matching Screenshot 41 */}
              <View
                className="bg-white rounded-3xl p-4 mb-4 border border-neutral-200/80 flex-row items-center justify-between"
                style={SHADOWS.card}
              >
                <View className="flex-row items-center flex-1 pr-3">
                  <View className="w-11 h-11 rounded-2xl bg-primary-50 border border-primary-100 items-center justify-center mr-3">
                    <BedDouble size={20} color={COLORS.primary[600]} />
                  </View>
                  <View className="flex-1">
                    <Text className="text-sm font-black text-neutral-900">Total beds in PG</Text>
                    <Text className="text-xs text-neutral-500 mt-0.5">
                      {occupiedBeds} occupied · {freeBeds} available
                    </Text>
                  </View>
                </View>
                <View className="bg-neutral-50 border border-neutral-200 px-4 py-2 rounded-2xl">
                  <Text className="text-lg font-black text-neutral-900">{totalBeds}</Text>
                </View>
              </View>

              {/* Quick Add Sharing Pills matching Screenshot 41 */}
              <Text className="text-xs font-extrabold text-neutral-900 mb-2.5 px-1">Add a room type</Text>
              <View className="flex-row flex-wrap gap-2 mb-4">
                {QUICK_SHARING_TYPES.map((qt) => (
                  <TouchableOpacity
                    key={qt.type}
                    onPress={() => router.push(`${base}/manage/${id}/add-room?type=${qt.type}` as any)}
                    className="bg-white border border-neutral-200 px-3.5 py-2 rounded-full"
                    style={SHADOWS.card}
                  >
                    <Text className="text-xs font-bold text-neutral-800">{qt.label}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              {(rooms || []).length > 0 && (
                <View className="flex-row justify-between items-center px-1">
                  <Text className="text-sm font-black text-neutral-900">Your rooms</Text>
                  <Text className="text-xs font-semibold text-neutral-500">
                    {rooms?.length} room{rooms?.length === 1 ? '' : 's'} · {totalBeds} beds
                  </Text>
                </View>
              )}
            </View>
          }
          ListEmptyComponent={
            <EmptyState
              icon={<BedDouble size={28} color={COLORS.primary[600]} />}
              title="No Rooms Added"
              description="Tap any room type above to create your first room and generate beds."
              actionLabel="Add First Room"
              onAction={() => router.push(`${base}/manage/${id}/add-room` as any)}
            />
          }
        />
      )}
    </SafeAreaView>
  );
}
