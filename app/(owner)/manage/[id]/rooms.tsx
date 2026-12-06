import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  Alert,
  RefreshControl,
  Modal,
  TextInput,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter, useSegments } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, BedDouble, Trash2, ChevronRight, Edit3, X } from 'lucide-react-native';
import { fetchListingRooms, deleteManageRoom, updateManageRoom } from '../../../../src/services/ownerService';
import { extractErrorMessage } from '../../../../src/services/api';
import { ScreenHeader, EmptyState, PropertySwitcher } from '../../../../src/components';
import { COLORS, SHADOWS } from '../../../../src/theme/tokens';
import { useOwnerStore } from '../../../../src/store/ownerStore';

const QUICK_SHARING_TYPES = [
  { label: '+ Single', type: 'SINGLE_ROOM' },
  { label: '+ Double', type: 'DOUBLE_SHARING' },
  { label: '+ Triple', type: 'TRIPLE_SHARING' },
  { label: '+ Dorm', type: 'DORMITORY' },
  { label: '+ Studio', type: 'STUDIO' },
  { label: '+ Flat', type: 'ENTIRE_FLAT' },
];

export default function RoomsManagement() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const segments = useSegments();
  const queryClient = useQueryClient();
  const isManager = segments[0] === '(manager)';
  const base = isManager ? '/(manager)' : '/(owner)';
  const setSelectedListingId = useOwnerStore((s) => s.setSelectedListingId);

  const [editRoom, setEditRoom] = useState<any>(null);
  const [editName, setEditName] = useState('');
  const [editFloor, setEditFloor] = useState('');
  const [editPrice, setEditPrice] = useState('');
  const [editType, setEditType] = useState('SINGLE_ROOM');
  const [savingEdit, setSavingEdit] = useState(false);

  const { data: rooms, isLoading, error, refetch, isRefetching } = useQuery({
    queryKey: ['listing-rooms', id],
    queryFn: () => fetchListingRooms(id as string),
    enabled: !!id,
  });

  const totalBeds = (rooms || []).reduce((sum: number, r: any) => sum + (r.totalBeds || 0), 0);
  const freeBeds = (rooms || []).reduce((sum: number, r: any) => sum + (r.freeBeds || 0), 0);
  const occupiedBeds = Math.max(0, totalBeds - freeBeds);

  const openEditModal = (room: any) => {
    setEditRoom(room);
    setEditName(room.name || '');
    setEditFloor(room.floor || '');
    setEditPrice(String(room.price || 0));
    setEditType(room.type || 'SINGLE_ROOM');
  };

  const handleSaveRoomEdit = async () => {
    if (!editRoom || !editName.trim()) {
      return Alert.alert('Required', 'Room name is required.');
    }
    setSavingEdit(true);
    try {
      await updateManageRoom(editRoom.id, {
        name: editName.trim(),
        floor: editFloor.trim() || null,
        price: parseInt(editPrice || '0', 10) || 0,
        type: editType,
      });
      setEditRoom(null);
      queryClient.invalidateQueries({ queryKey: ['listing-rooms', id] });
      queryClient.invalidateQueries({ queryKey: ['owner-listings'] });
      queryClient.invalidateQueries({ queryKey: ['owner-analytics'] });
      Alert.alert('Updated', 'Room details saved.');
    } catch (err: any) {
      Alert.alert('Error', extractErrorMessage(err, 'Failed to update room'));
    } finally {
      setSavingEdit(false);
    }
  };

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
            queryClient.invalidateQueries({ queryKey: ['owner-listings'] });
            queryClient.invalidateQueries({ queryKey: ['owner-analytics'] });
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
        className="bg-white p-3.5 rounded-2xl mb-3 border border-neutral-200/80"
        style={SHADOWS.card}
      >
        <View className="flex-row justify-between items-start mb-2.5">
          <View className="flex-1 pr-2">
            <Text className="text-[15px] font-black text-neutral-900">Room {item.name}</Text>
            <Text className="text-xs text-neutral-500 font-medium mt-0.5">
              Floor: {item.floor || 'Ground'} • {item.sharing}-Sharing • {item.freeBeds} of {item.totalBeds} free
            </Text>
          </View>
          <View className="items-end">
            <Text className="text-[15px] font-black text-primary-700">₹{(item.price || 0).toLocaleString('en-IN')}/mo</Text>
            <Text className="text-[11px] font-semibold text-neutral-400">{item.totalBeds} beds</Text>
          </View>
        </View>

        <View className="h-1.5 bg-neutral-100 rounded-full overflow-hidden mb-3">
          <View className="h-full bg-primary-600 rounded-full" style={{ width: `${pct}%` }} />
        </View>

        <View className="flex-row justify-between items-center pt-2 border-t border-neutral-100">
          <View className="flex-row items-center gap-1.5">
            <TouchableOpacity
              onPress={() => openEditModal(item)}
              className="bg-neutral-50 border border-neutral-200 px-2.5 py-1.5 rounded-xl flex-row items-center gap-1"
            >
              <Edit3 size={13} color={COLORS.neutral[700]} />
              <Text className="text-[11px] font-bold text-neutral-700">Edit</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => handleDeleteRoom(item)}
              className="bg-red-50 border border-red-100 px-2.5 py-1.5 rounded-xl flex-row items-center gap-1"
            >
              <Trash2 size={13} color="#dc2626" />
              <Text className="text-[11px] font-bold text-red-600">Delete</Text>
            </TouchableOpacity>
          </View>

          <View className="flex-row items-center gap-1 bg-primary-50 border border-primary-100 px-3 py-1.5 rounded-xl">
            <Text className="text-primary-700 text-[11px] font-bold">Manage Beds</Text>
            <ChevronRight size={13} color={COLORS.primary[700]} />
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView edges={['top', 'bottom']} className="flex-1 bg-canvas">
      <ScreenHeader
        title="Rooms & Beds"
        subtitle={`${rooms?.length ?? 0} rooms · ${totalBeds} beds`}
        rightSlot={
          <TouchableOpacity
            className="w-9 h-9 rounded-full items-center justify-center bg-primary-600"
            onPress={() => router.push(`${base}/manage/${id}/add-room` as any)}
          >
            <Plus size={19} color="#ffffff" />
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
          contentContainerStyle={{ padding: 14, paddingBottom: 40 }}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            <View className="mb-3">
              <View
                className="bg-white rounded-2xl p-3.5 mb-3 border border-neutral-200/80 flex-row items-center justify-between"
                style={SHADOWS.card}
              >
                <View className="flex-row items-center flex-1 pr-3">
                  <View className="w-10 h-10 rounded-xl bg-primary-50 border border-primary-100 items-center justify-center mr-3">
                    <BedDouble size={19} color={COLORS.primary[600]} />
                  </View>
                  <View className="flex-1">
                    <Text className="text-sm font-black text-neutral-900">Total beds in PG</Text>
                    <Text className="text-xs text-neutral-500 mt-0.5">
                      {occupiedBeds} occupied · {freeBeds} available
                    </Text>
                  </View>
                </View>
                <View className="bg-neutral-50 border border-neutral-200 px-3.5 py-1.5 rounded-xl">
                  <Text className="text-base font-black text-neutral-900">{totalBeds}</Text>
                </View>
              </View>

              <Text className="text-[11px] font-extrabold text-neutral-700 uppercase tracking-wider mb-2 px-1">
                Quick Add Room
              </Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-3">
                {QUICK_SHARING_TYPES.map((qt) => (
                  <TouchableOpacity
                    key={qt.type}
                    onPress={() => router.push(`${base}/manage/${id}/add-room?type=${qt.type}` as any)}
                    className="bg-white border border-neutral-200 px-3 py-1.5 rounded-full mr-1.5"
                  >
                    <Text className="text-xs font-bold text-neutral-800">{qt.label}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              {(rooms || []).length > 0 && (
                <View className="flex-row justify-between items-center px-1">
                  <Text className="text-sm font-black text-neutral-900">Your Rooms</Text>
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

      {/* Edit Room Modal */}
      <Modal visible={Boolean(editRoom)} animationType="slide" transparent>
        <View className="flex-1 bg-black/50 justify-end">
          <View className="bg-white rounded-t-3xl p-5 pb-8">
            <View className="flex-row items-center justify-between mb-4">
              <Text className="text-lg font-black text-neutral-900">Edit Room {editRoom?.name}</Text>
              <TouchableOpacity onPress={() => setEditRoom(null)}>
                <X size={20} color={COLORS.neutral[700]} />
              </TouchableOpacity>
            </View>

            <Text className="text-[11px] font-bold text-neutral-600 mb-1">Room Name / Number *</Text>
            <TextInput
              value={editName}
              onChangeText={setEditName}
              className="bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 h-11 mb-3 font-bold text-neutral-900"
            />

            <View className="flex-row gap-3 mb-3">
              <View className="flex-1">
                <Text className="text-[11px] font-bold text-neutral-600 mb-1">Floor</Text>
                <TextInput
                  value={editFloor}
                  onChangeText={setEditFloor}
                  placeholder="Ground / 1st"
                  className="bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 h-11 font-semibold text-neutral-900"
                />
              </View>
              <View className="flex-1">
                <Text className="text-[11px] font-bold text-neutral-600 mb-1">Price / Bed (₹)</Text>
                <TextInput
                  value={editPrice}
                  onChangeText={(v) => setEditPrice(v.replace(/\D/g, ''))}
                  keyboardType="numeric"
                  className="bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 h-11 font-bold text-neutral-900"
                />
              </View>
            </View>

            <TouchableOpacity
              onPress={handleSaveRoomEdit}
              disabled={savingEdit}
              className="bg-primary-600 py-3.5 rounded-xl items-center mt-2"
            >
              <Text className="text-white font-bold text-sm">{savingEdit ? 'Saving...' : 'Save Room Changes'}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
