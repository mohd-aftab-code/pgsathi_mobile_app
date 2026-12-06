import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, ActivityIndicator, Alert, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter, useSegments } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { UserPlus, BedDouble, User, Lock, Unlock } from 'lucide-react-native';
import { fetchRoomDetails, toggleBedOccupied } from '../../../../../../src/services/ownerService';
import { extractErrorMessage } from '../../../../../../src/services/api';
import { ScreenHeader, EmptyState } from '../../../../../../src/components';
import { COLORS, SHADOWS } from '../../../../../../src/theme/tokens';

export default function BedsManagement() {
  const { id, roomId } = useLocalSearchParams();
  const router = useRouter();
  const segments = useSegments();
  const queryClient = useQueryClient();
  const base = segments[0] === '(manager)' ? '/(manager)' : '/(owner)';
  const [selectedBed, setSelectedBed] = useState<any>(null);

  const { data: room, isLoading, error, refetch, isRefetching } = useQuery({
    queryKey: ['room-details', roomId],
    queryFn: () => fetchRoomDetails(roomId as string),
    enabled: !!roomId,
  });

  const handleToggle = async (bed: any) => {
    try {
      await toggleBedOccupied(bed.id, !bed.isOccupied);
      setSelectedBed(null);
      queryClient.invalidateQueries({ queryKey: ['room-details', roomId] });
      queryClient.invalidateQueries({ queryKey: ['listing-rooms', id] });
    } catch (err: any) {
      Alert.alert('Error', extractErrorMessage(err, 'Failed to update bed status'));
    }
  };

  const beds = room?.beds || [];
  const freeCount = beds.filter((b: any) => !b.isOccupied).length;

  return (
    <SafeAreaView edges={['top', 'bottom']} className="flex-1 bg-canvas">
      <ScreenHeader
        title={`Room ${room?.name || ''}`}
        subtitle={`${freeCount} of ${beds.length} beds available`}
      />

      {isLoading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color={COLORS.primary[600]} />
        </View>
      ) : error ? (
        <View className="flex-1 justify-center items-center px-6">
          <Text className="text-red-500 text-center font-bold">Failed to load beds.</Text>
        </View>
      ) : (
        <>
          <ScrollView
            className="flex-1 px-4 pt-4"
            contentContainerStyle={{ paddingBottom: 40 }}
            refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => { refetch(); }} />}
          >
            {/* Visual Bed Map Card matching Screenshot 32-34 */}
            <View className="bg-white rounded-3xl p-5 border border-neutral-200/80 mb-4" style={SHADOWS.card}>
              <View className="flex-row items-center justify-between mb-3">
                <Text className="text-base font-black text-neutral-900">Bed Map</Text>
                <Text className="text-xs font-bold text-neutral-500">₹{(room?.price || 0).toLocaleString('en-IN')}/bed</Text>
              </View>

              <View className="flex-row flex-wrap items-center gap-4 pb-3.5 mb-4 border-b border-neutral-100">
                <View className="flex-row items-center gap-1.5">
                  <View className="w-4 h-4 rounded border-2 border-primary-400 bg-white" />
                  <Text className="text-xs font-medium text-neutral-600">Vacant</Text>
                </View>
                <View className="flex-row items-center gap-1.5">
                  <View className="w-4 h-4 rounded bg-primary-600" />
                  <Text className="text-xs font-medium text-neutral-600">Selected</Text>
                </View>
                <View className="flex-row items-center gap-1.5">
                  <View className="w-4 h-4 rounded bg-green-100 border border-green-300" />
                  <Text className="text-xs font-medium text-neutral-600">Occupied</Text>
                </View>
              </View>

              {beds.length === 0 ? (
                <EmptyState
                  icon={<BedDouble size={28} color={COLORS.primary[600]} />}
                  title="No Beds Found"
                  description="Beds configured for this room will appear here."
                />
              ) : (
                <View className="flex-row flex-wrap gap-2.5">
                  {beds.map((item: any) => {
                    const isSelected = selectedBed?.id === item.id;
                    return (
                      <TouchableOpacity
                        key={item.id}
                        activeOpacity={0.85}
                        onPress={() => setSelectedBed(item)}
                        className={`w-[23%] py-3.5 px-1 rounded-2xl items-center justify-center border ${
                          isSelected
                            ? 'bg-primary-600 border-primary-600'
                            : item.isOccupied
                            ? 'bg-green-50 border-green-200'
                            : 'bg-white border-primary-300'
                        }`}
                      >
                        {item.isOccupied ? (
                          <User size={16} color={isSelected ? '#fff' : '#15803d'} />
                        ) : (
                          <BedDouble size={16} color={isSelected ? '#fff' : COLORS.primary[600]} />
                        )}
                        <Text
                          className={`text-xs font-black mt-1 ${
                            isSelected ? 'text-white' : item.isOccupied ? 'text-green-800' : 'text-primary-800'
                          }`}
                          numberOfLines={1}
                        >
                          {item.name}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              )}
            </View>

            {/* Bed List Details */}
            {beds.map((item: any) => (
              <TouchableOpacity
                key={item.id}
                onPress={() => setSelectedBed(item)}
                className={`bg-white p-4 rounded-2xl mb-3 border flex-row items-center justify-between ${
                  selectedBed?.id === item.id ? 'border-primary-600' : 'border-neutral-200/80'
                }`}
                style={SHADOWS.card}
              >
                <View className="flex-row items-center flex-1 pr-2">
                  <View
                    className={`w-11 h-11 rounded-xl items-center justify-center mr-3.5 ${
                      item.isOccupied ? 'bg-green-50 border border-green-200' : 'bg-primary-50 border border-primary-100'
                    }`}
                  >
                    {item.isOccupied ? (
                      <User size={20} color="#15803d" />
                    ) : (
                      <BedDouble size={20} color={COLORS.primary[600]} />
                    )}
                  </View>
                  <View className="flex-1">
                    <Text className="text-sm font-black text-neutral-900">Bed {item.name}</Text>
                    <Text className={`text-xs font-semibold mt-0.5 ${item.isOccupied ? 'text-green-700' : 'text-neutral-500'}`}>
                      {item.isOccupied ? `Occupied${item.tenant?.name ? ` by ${item.tenant.name}` : ''}` : 'Vacant & Available'}
                    </Text>
                  </View>
                </View>

                <View className="flex-row gap-2">
                  {!item.isOccupied && (
                    <TouchableOpacity
                      className="bg-primary-600 px-3 py-2 rounded-xl flex-row items-center gap-1"
                      onPress={() => router.push(`${base}/manage/${id}/add-tenant?roomId=${roomId}&bedId=${item.id}` as any)}
                    >
                      <UserPlus size={14} color="#fff" />
                      <Text className="text-xs font-bold text-white">Assign</Text>
                    </TouchableOpacity>
                  )}
                  <TouchableOpacity
                    onPress={() => handleToggle(item)}
                    className="bg-neutral-100 px-3 py-2 rounded-xl flex-row items-center gap-1"
                  >
                    {item.isOccupied ? <Unlock size={13} color={COLORS.neutral[700]} /> : <Lock size={13} color={COLORS.neutral[700]} />}
                    <Text className="text-xs font-bold text-neutral-700">
                      {item.isOccupied ? 'Free' : 'Lock'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {selectedBed && (
            <View className="px-5 py-3.5 bg-white border-t border-neutral-200 flex-row items-center justify-between gap-3">
              <View className="flex-1">
                <Text className="text-xs font-black text-neutral-900">Bed {selectedBed.name}</Text>
                <Text className="text-[11px] text-neutral-500">
                  {selectedBed.isOccupied
                    ? `Occupied${selectedBed.tenant?.name ? ` • ${selectedBed.tenant.name}` : ''}`
                    : 'Ready to assign resident'}
                </Text>
              </View>
              {!selectedBed.isOccupied ? (
                <TouchableOpacity
                  onPress={() =>
                    router.push(`${base}/manage/${id}/add-tenant?roomId=${roomId}&bedId=${selectedBed.id}` as any)
                  }
                  className="bg-primary-600 px-4 py-2.5 rounded-xl flex-row items-center gap-1.5"
                >
                  <UserPlus size={15} color="#fff" />
                  <Text className="text-white text-xs font-bold">Assign Resident</Text>
                </TouchableOpacity>
              ) : (
                <TouchableOpacity
                  onPress={() => handleToggle(selectedBed)}
                  className="bg-neutral-900 px-4 py-2.5 rounded-xl"
                >
                  <Text className="text-white text-xs font-bold">Mark Vacant</Text>
                </TouchableOpacity>
              )}
            </View>
          )}
        </>
      )}
    </SafeAreaView>
  );
}
