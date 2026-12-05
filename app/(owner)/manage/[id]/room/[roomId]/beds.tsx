import React from 'react';
import { View, Text, TouchableOpacity, FlatList, ActivityIndicator, Alert, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter, useSegments } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, UserPlus, UserCircle } from 'lucide-react-native';
import { fetchRoomDetails, toggleBedOccupied } from '../../../../../../src/services/ownerService';
import { extractErrorMessage } from '../../../../../../src/services/api';

export default function BedsManagement() {
  const { id, roomId } = useLocalSearchParams();
  const router = useRouter();
  const segments = useSegments();
  const queryClient = useQueryClient();
  const base = segments[0] === '(manager)' ? '/(manager)' : '/(owner)';

  const { data: room, isLoading, error, refetch, isRefetching } = useQuery({
    queryKey: ['room-details', roomId],
    queryFn: () => fetchRoomDetails(roomId as string),
    enabled: !!roomId,
  });

  const handleToggle = async (bed: any) => {
    try {
      await toggleBedOccupied(bed.id, !bed.isOccupied);
      queryClient.invalidateQueries({ queryKey: ['room-details', roomId] });
      queryClient.invalidateQueries({ queryKey: ['listing-rooms', id] });
    } catch (err: any) {
      Alert.alert('Error', extractErrorMessage(err, 'Failed to update bed status'));
    }
  };

  const renderBed = ({ item }: { item: any }) => (
    <View className="bg-white p-4 rounded-2xl mb-4 border border-neutral-100 shadow-sm flex-row items-center justify-between">
      <View className="flex-row items-center flex-1 pr-2">
        <View className={`w-12 h-12 rounded-xl items-center justify-center mr-4 ${item.isOccupied ? 'bg-green-50' : 'bg-neutral-100'}`}>
          <UserCircle size={24} color={item.isOccupied ? '#16a34a' : '#9ca3af'} />
        </View>
        <View className="flex-1">
          <Text className="text-lg font-bold text-neutral-900">{item.name}</Text>
          {item.isOccupied ? (
            <Text className="text-xs font-semibold text-green-600">
              Occupied {item.tenant?.name ? `by ${item.tenant.name}` : ''}
            </Text>
          ) : (
            <Text className="text-xs font-medium text-neutral-500">Available</Text>
          )}
        </View>
      </View>

      <View className="flex-row gap-2">
        {!item.isOccupied && (
          <TouchableOpacity
            className="bg-violet-50 px-3 py-2 rounded-xl flex-row items-center gap-1"
            onPress={() => router.push(`${base}/manage/${id}/add-tenant?roomId=${roomId}&bedId=${item.id}` as any)}
          >
            <UserPlus size={16} color="#7c3aed" />
            <Text className="text-xs font-bold text-violet-700">Assign</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity
          onPress={() => handleToggle(item)}
          className="bg-neutral-100 px-3 py-2 rounded-xl"
        >
          <Text className="text-xs font-bold text-neutral-700">
            {item.isOccupied ? 'Free' : 'Lock'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView edges={['top', 'bottom']} className="flex-1 bg-neutral-50">
      <View className="px-5 pt-6 pb-4 flex-row justify-between items-center border-b border-neutral-200 bg-white">
        <View className="flex-row items-center">
          <TouchableOpacity onPress={() => router.back()} className="mr-3">
            <ArrowLeft size={24} color="#171717" />
          </TouchableOpacity>
          <View>
            <Text className="text-xl font-black text-neutral-900">Manage Beds</Text>
            <Text className="text-xs text-neutral-500 font-medium">Room {room?.name || ''}</Text>
          </View>
        </View>
      </View>

      {isLoading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#7c3aed" />
        </View>
      ) : error ? (
        <View className="flex-1 justify-center items-center px-6">
          <Text className="text-red-500 text-center font-bold">Failed to load beds.</Text>
        </View>
      ) : (
        <FlatList
          data={room?.beds || []}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderBed}
          refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => { refetch(); }} />}
          contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View className="items-center justify-center mt-10 p-6 bg-white rounded-3xl border border-neutral-100">
              <Text className="text-lg font-black text-neutral-900 mb-2">No Beds Found</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}
