import React, { useState } from 'react';
import { View, Text, TouchableOpacity, TextInput, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQueryClient } from '@tanstack/react-query';
import { createManageRoom } from '../../../../src/services/ownerService';
import { extractErrorMessage } from '../../../../src/services/api';
import { ScreenHeader } from '../../../../src/components';
import { COLORS, SHADOWS } from '../../../../src/theme/tokens';

export default function AddRoom() {
  const { id, type: initialType } = useLocalSearchParams();
  const router = useRouter();
  const queryClient = useQueryClient();

  const [name, setName] = useState('');
  const [type, setType] = useState((initialType as string) || 'SINGLE_ROOM');
  const [floor, setFloor] = useState('');
  const [price, setPrice] = useState('');
  const [bedsCount, setBedsCount] = useState(
    initialType === 'DOUBLE_SHARING' ? '2' : initialType === 'TRIPLE_SHARING' ? '3' : initialType === 'DORMITORY' ? '4' : '1'
  );
  const [isLoading, setIsLoading] = useState(false);

  const roomTypes = [
    { label: 'Single Room', value: 'SINGLE_ROOM', beds: '1' },
    { label: 'Double Sharing', value: 'DOUBLE_SHARING', beds: '2' },
    { label: 'Triple Sharing', value: 'TRIPLE_SHARING', beds: '3' },
    { label: 'Dormitory', value: 'DORMITORY', beds: '4' },
  ];

  const handleSave = async () => {
    if (!name.trim() || !price || !bedsCount) {
      Alert.alert('Error', 'Please fill all required fields');
      return;
    }

    setIsLoading(true);
    try {
      await createManageRoom({
        listingId: parseInt(id as string, 10),
        name: name.trim(),
        type,
        floor: floor.trim() || undefined,
        price: parseInt(price, 10),
        bedsCount: parseInt(bedsCount, 10),
      });
      queryClient.invalidateQueries({ queryKey: ['listing-rooms', id] });
      Alert.alert('Success', 'Room added successfully', [{ text: 'OK', onPress: () => router.back() }]);
    } catch (err: any) {
      Alert.alert('Error', extractErrorMessage(err, 'Failed to add room'));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView edges={['top', 'bottom']} className="flex-1 bg-canvas">
      <ScreenHeader title="Add Room" subtitle="Configure room sharing, floor and bed pricing" />

      <ScrollView className="flex-1 px-5 pt-5" showsVerticalScrollIndicator={false}>
        <View className="bg-white rounded-2xl p-4 border border-neutral-200/80 mb-5" style={SHADOWS.card}>
          <View className="mb-4">
            <Text className="text-xs font-bold text-neutral-700 mb-2">Room Name / Number *</Text>
            <TextInput
              className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 text-neutral-900"
              placeholder="e.g. 101 or A-1"
              placeholderTextColor={COLORS.neutral[400]}
              value={name}
              onChangeText={setName}
            />
          </View>

          <View className="mb-4">
            <Text className="text-xs font-bold text-neutral-700 mb-2">Floor (Optional)</Text>
            <TextInput
              className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 text-neutral-900"
              placeholder="e.g. 1st Floor, Ground"
              placeholderTextColor={COLORS.neutral[400]}
              value={floor}
              onChangeText={setFloor}
            />
          </View>

          <View className="mb-4">
            <Text className="text-xs font-bold text-neutral-700 mb-2">Room Type *</Text>
            <View className="flex-row flex-wrap gap-2">
              {roomTypes.map((t) => (
                <TouchableOpacity
                  key={t.value}
                  onPress={() => {
                    setType(t.value);
                    setBedsCount(t.beds);
                  }}
                  className={`px-3.5 py-2 rounded-xl border ${
                    type === t.value ? 'bg-primary-600 border-primary-600' : 'bg-neutral-50 border-neutral-200'
                  }`}
                >
                  <Text className={`font-bold text-xs ${type === t.value ? 'text-white' : 'text-neutral-600'}`}>
                    {t.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View className="flex-row gap-4">
            <View className="flex-1">
              <Text className="text-xs font-bold text-neutral-700 mb-2">Price per Bed (₹) *</Text>
              <TextInput
                className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 text-neutral-900"
                placeholder="6000"
                placeholderTextColor={COLORS.neutral[400]}
                keyboardType="numeric"
                value={price}
                onChangeText={setPrice}
              />
            </View>
            <View className="flex-1">
              <Text className="text-xs font-bold text-neutral-700 mb-2">Number of Beds *</Text>
              <TextInput
                className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 text-neutral-900"
                placeholder="1"
                placeholderTextColor={COLORS.neutral[400]}
                keyboardType="numeric"
                value={bedsCount}
                onChangeText={setBedsCount}
              />
            </View>
          </View>
        </View>
      </ScrollView>

      <View className="p-5 border-t border-neutral-200 bg-white">
        <TouchableOpacity
          className={`px-6 py-4 rounded-xl items-center ${isLoading ? 'bg-neutral-400' : 'bg-primary-600'}`}
          onPress={handleSave}
          disabled={isLoading}
        >
          <Text className="text-white font-bold text-base">{isLoading ? 'Saving...' : 'Save Room'}</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
