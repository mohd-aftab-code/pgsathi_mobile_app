import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, ActivityIndicator, Alert, RefreshControl, Modal, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter, useSegments } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { UserPlus, BedDouble, User, Lock, Unlock, Plus, Trash2, X, ChevronRight } from 'lucide-react-native';
import { fetchRoomDetails, toggleBedOccupied, updateManageRoom } from '../../../../../../src/services/ownerService';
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
  const [addBedModal, setAddBedModal] = useState(false);
  const [newBedName, setNewBedName] = useState('');
  const [addingBed, setAddingBed] = useState(false);

  const { data: room, isLoading, error, refetch, isRefetching } = useQuery({
    queryKey: ['room-details', roomId],
    queryFn: () => fetchRoomDetails(roomId as string),
    enabled: !!roomId,
  });

  const invalidateAll = () => {
    queryClient.invalidateQueries({ queryKey: ['room-details', roomId] });
    queryClient.invalidateQueries({ queryKey: ['listing-rooms', id] });
    queryClient.invalidateQueries({ queryKey: ['owner-listings'] });
    queryClient.invalidateQueries({ queryKey: ['owner-analytics'] });
  };

  const handleToggle = async (bed: any) => {
    try {
      await toggleBedOccupied(bed.id, !bed.isOccupied);
      setSelectedBed(null);
      invalidateAll();
    } catch (err: any) {
      Alert.alert('Error', extractErrorMessage(err, 'Failed to update bed status'));
    }
  };

  const handleAddBed = async () => {
    setAddingBed(true);
    try {
      await updateManageRoom(roomId as string, {
        action: 'ADD_BED',
        bedName: newBedName.trim() || undefined,
      });
      setAddBedModal(false);
      setNewBedName('');
      invalidateAll();
      Alert.alert('Bed Added', 'New vacant bed added to this room.');
    } catch (err: any) {
      Alert.alert('Error', extractErrorMessage(err, 'Failed to add bed'));
    } finally {
      setAddingBed(false);
    }
  };

  const handleDeleteBed = (bed: any) => {
    Alert.alert('Remove Bed?', `Remove "${bed.name}" from Room ${room?.name || ''}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: async () => {
          try {
            await updateManageRoom(roomId as string, {
              action: 'DELETE_BED',
              bedId: bed.id,
            });
            setSelectedBed(null);
            invalidateAll();
          } catch (err: any) {
            Alert.alert('Cannot Remove', extractErrorMessage(err, 'Failed to remove bed'));
          }
        },
      },
    ]);
  };

  const beds = room?.beds || [];
  const freeCount = beds.filter((b: any) => !b.isOccupied).length;

  return (
    <SafeAreaView edges={['top', 'bottom']} className="flex-1 bg-canvas">
      <ScreenHeader
        title={`Room ${room?.name || ''}`}
        subtitle={`${freeCount} of ${beds.length} beds available`}
        rightSlot={
          <TouchableOpacity
            onPress={() => {
              setNewBedName(`Bed ${beds.length + 1}`);
              setAddBedModal(true);
            }}
            className="bg-primary-600 px-3 h-8 rounded-full flex-row items-center gap-1"
          >
            <Plus size={14} color="#fff" />
            <Text className="text-white text-xs font-bold">Add Bed</Text>
          </TouchableOpacity>
        }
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
            className="flex-1 px-4 pt-3.5"
            contentContainerStyle={{ paddingBottom: 40 }}
            refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => { refetch(); }} />}
          >
            <View className="bg-white rounded-2xl p-4 border border-neutral-200/80 mb-3.5" style={SHADOWS.card}>
              <View className="flex-row items-center justify-between mb-2.5">
                <Text className="text-sm font-black text-neutral-900">Bed Map</Text>
                <Text className="text-xs font-bold text-neutral-500">₹{(room?.price || 0).toLocaleString('en-IN')}/bed</Text>
              </View>

              <View className="flex-row flex-wrap items-center gap-4 pb-3 mb-3 border-b border-neutral-100">
                <View className="flex-row items-center gap-1.5">
                  <View className="w-3.5 h-3.5 rounded border-2 border-primary-400 bg-white" />
                  <Text className="text-xs font-medium text-neutral-600">Vacant</Text>
                </View>
                <View className="flex-row items-center gap-1.5">
                  <View className="w-3.5 h-3.5 rounded bg-primary-600" />
                  <Text className="text-xs font-medium text-neutral-600">Selected</Text>
                </View>
                <View className="flex-row items-center gap-1.5">
                  <View className="w-3.5 h-3.5 rounded bg-green-100 border border-green-300" />
                  <Text className="text-xs font-medium text-neutral-600">Occupied</Text>
                </View>
              </View>

              {beds.length === 0 ? (
                <EmptyState
                  icon={<BedDouble size={28} color={COLORS.primary[600]} />}
                  title="No Beds Found"
                  description="Tap Add Bed above to add beds to this room."
                />
              ) : (
                <View className="flex-row flex-wrap gap-2">
                  {beds.map((item: any) => {
                    const isSelected = selectedBed?.id === item.id;
                    return (
                      <TouchableOpacity
                        key={item.id}
                        activeOpacity={0.85}
                        onPress={() => setSelectedBed(item)}
                        className={`w-[23.2%] py-3 px-1 rounded-xl items-center justify-center border ${
                          isSelected
                            ? 'bg-primary-600 border-primary-600'
                            : item.isOccupied
                            ? 'bg-green-50 border-green-200'
                            : 'bg-white border-primary-300'
                        }`}
                      >
                        {item.isOccupied ? (
                          <User size={15} color={isSelected ? '#fff' : '#15803d'} />
                        ) : (
                          <BedDouble size={15} color={isSelected ? '#fff' : COLORS.primary[600]} />
                        )}
                        <Text
                          className={`text-[11px] font-black mt-1 ${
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

            {beds.map((item: any) => (
              <TouchableOpacity
                key={item.id}
                onPress={() => setSelectedBed(item)}
                className={`bg-white p-3.5 rounded-2xl mb-2.5 border ${
                  selectedBed?.id === item.id ? 'border-primary-600' : 'border-neutral-200/80'
                }`}
                style={SHADOWS.card}
              >
                <View className="flex-row items-center justify-between">
                  <View className="flex-row items-center flex-1 pr-2">
                    <View
                      className={`w-10 h-10 rounded-xl items-center justify-center mr-3 ${
                        item.isOccupied ? 'bg-green-50 border border-green-200' : 'bg-primary-50 border border-primary-100'
                      }`}
                    >
                      {item.isOccupied ? (
                        <User size={18} color="#15803d" />
                      ) : (
                        <BedDouble size={18} color={COLORS.primary[600]} />
                      )}
                    </View>
                    <View className="flex-1">
                      <Text className="text-sm font-black text-neutral-900">{item.name}</Text>
                      <Text className={`text-xs font-semibold mt-0.5 ${item.isOccupied ? 'text-green-700' : 'text-neutral-500'}`}>
                        {item.isOccupied
                          ? `Occupied${item.tenant?.name ? ` • ${item.tenant.name}` : ''}`
                          : 'Vacant & Available'}
                      </Text>
                    </View>
                  </View>

                  <View className="flex-row items-center gap-1.5">
                    {!item.isOccupied && (
                      <TouchableOpacity
                        className="bg-primary-600 px-2.5 py-1.5 rounded-xl flex-row items-center gap-1"
                        onPress={() => router.push(`${base}/manage/${id}/add-tenant?roomId=${roomId}&bedId=${item.id}` as any)}
                      >
                        <UserPlus size={13} color="#fff" />
                        <Text className="text-[11px] font-bold text-white">Assign</Text>
                      </TouchableOpacity>
                    )}
                    {item.tenant?.id && (
                      <TouchableOpacity
                        onPress={() => router.push(`${base}/tenant/${item.tenant.id}` as any)}
                        className="bg-primary-50 border border-primary-200 px-2.5 py-1.5 rounded-xl flex-row items-center gap-0.5"
                      >
                        <Text className="text-[11px] font-bold text-primary-700">Profile</Text>
                        <ChevronRight size={12} color={COLORS.primary[700]} />
                      </TouchableOpacity>
                    )}
                    <TouchableOpacity
                      onPress={() => handleToggle(item)}
                      className="bg-neutral-100 px-2.5 py-1.5 rounded-xl flex-row items-center gap-1"
                    >
                      {item.isOccupied ? <Unlock size={12} color={COLORS.neutral[700]} /> : <Lock size={12} color={COLORS.neutral[700]} />}
                      <Text className="text-[11px] font-bold text-neutral-700">
                        {item.isOccupied ? 'Free' : 'Lock'}
                      </Text>
                    </TouchableOpacity>
                    {!item.isOccupied && beds.length > 1 && (
                      <TouchableOpacity
                        onPress={() => handleDeleteBed(item)}
                        className="bg-red-50 border border-red-100 p-1.5 rounded-xl"
                      >
                        <Trash2 size={13} color="#dc2626" />
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {selectedBed && (
            <View className="px-4 py-3 bg-white border-t border-neutral-200 flex-row items-center justify-between gap-3">
              <View className="flex-1">
                <Text className="text-xs font-black text-neutral-900">{selectedBed.name}</Text>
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
                  <UserPlus size={14} color="#fff" />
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

      {/* Add Bed Modal */}
      <Modal visible={addBedModal} animationType="slide" transparent>
        <View className="flex-1 bg-black/50 justify-end">
          <View className="bg-white rounded-t-3xl p-5 pb-8">
            <View className="flex-row items-center justify-between mb-3">
              <Text className="text-lg font-black text-neutral-900">Add Bed to Room {room?.name}</Text>
              <TouchableOpacity onPress={() => setAddBedModal(false)}>
                <X size={20} color={COLORS.neutral[700]} />
              </TouchableOpacity>
            </View>
            <Text className="text-[11px] font-bold text-neutral-600 mb-1">Bed Name / Label</Text>
            <TextInput
              value={newBedName}
              onChangeText={setNewBedName}
              placeholder={`Bed ${beds.length + 1}`}
              className="bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 h-11 mb-4 font-bold text-neutral-900"
            />
            <TouchableOpacity
              onPress={handleAddBed}
              disabled={addingBed}
              className="bg-primary-600 py-3.5 rounded-xl items-center"
            >
              <Text className="text-white font-bold text-sm">{addingBed ? 'Adding...' : 'Add Bed'}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
