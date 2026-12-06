import React, { useState } from 'react';
import { View, Text, TouchableOpacity, TextInput, ScrollView, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQueryClient } from '@tanstack/react-query';
import { createManageRoom } from '../../../../src/services/ownerService';
import { extractErrorMessage } from '../../../../src/services/api';
import { ScreenHeader } from '../../../../src/components';
import { COLORS, SHADOWS } from '../../../../src/theme/tokens';

const ROOM_TYPES = [
  { label: 'Single Room', value: 'SINGLE_ROOM', beds: '1' },
  { label: 'Double Sharing', value: 'DOUBLE_SHARING', beds: '2' },
  { label: 'Triple Sharing', value: 'TRIPLE_SHARING', beds: '3' },
  { label: 'Dormitory', value: 'DORMITORY', beds: '4' },
  { label: 'Studio', value: 'STUDIO', beds: '1' },
  { label: 'Entire Flat', value: 'ENTIRE_FLAT', beds: '1' },
];

export default function AddRoom() {
  const { id, type: initialType } = useLocalSearchParams();
  const router = useRouter();
  const queryClient = useQueryClient();

  const startType = (initialType as string) || 'SINGLE_ROOM';
  const matched = ROOM_TYPES.find((t) => t.value === startType);

  const [name, setName] = useState('');
  const [type, setType] = useState(startType);
  const [floor, setFloor] = useState('');
  const [price, setPrice] = useState('');
  const [bedsCount, setBedsCount] = useState(matched?.beds || '1');
  const [isLoading, setIsLoading] = useState(false);

  const handleSave = async () => {
    const parsedPrice = parseInt(price || '0', 10);
    const parsedBeds = parseInt(bedsCount || '0', 10);

    if (!name.trim() || !price.trim() || Number.isNaN(parsedPrice) || parsedPrice < 0) {
      Alert.alert('Required Fields', 'Please enter Room Name and valid Price per Bed.');
      return;
    }
    if (Number.isNaN(parsedBeds) || parsedBeds < 1 || parsedBeds > 20) {
      Alert.alert('Invalid Beds', 'Number of beds must be between 1 and 20.');
      return;
    }

    setIsLoading(true);
    try {
      await createManageRoom({
        listingId: parseInt(id as string, 10),
        name: name.trim(),
        type,
        floor: floor.trim() || undefined,
        price: parsedPrice,
        bedsCount: parsedBeds,
      });
      queryClient.invalidateQueries({ queryKey: ['listing-rooms', id] });
      queryClient.invalidateQueries({ queryKey: ['owner-listings'] });
      queryClient.invalidateQueries({ queryKey: ['owner-analytics'] });
      Alert.alert('Room Added!', `Room ${name.trim()} with ${parsedBeds} bed(s) created.`, [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (err: any) {
      Alert.alert('Error', extractErrorMessage(err, 'Failed to add room'));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView edges={['top', 'bottom']} className="flex-1 bg-canvas">
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} className="flex-1">
        <ScreenHeader title="Add Room & Beds" subtitle="Configure room sharing, floor & bed pricing" />

        <ScrollView className="flex-1 px-4 pt-4" contentContainerStyle={{ paddingBottom: 32 }} showsVerticalScrollIndicator={false}>
          <View className="bg-white rounded-2xl p-4 border border-neutral-200/80 mb-5" style={SHADOWS.card}>
            <View className="mb-3.5">
              <Text className="text-[11px] font-bold text-neutral-600 mb-1">Room Name / Number *</Text>
              <TextInput
                className="bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 h-11 text-neutral-900 font-semibold"
                placeholder="e.g. 101 or A-1"
                placeholderTextColor={COLORS.neutral[400]}
                value={name}
                onChangeText={setName}
              />
            </View>

            <View className="mb-3.5">
              <Text className="text-[11px] font-bold text-neutral-600 mb-1">Floor (Optional)</Text>
              <TextInput
                className="bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 h-11 text-neutral-900 font-semibold"
                placeholder="e.g. Ground, 1st Floor"
                placeholderTextColor={COLORS.neutral[400]}
                value={floor}
                onChangeText={setFloor}
              />
            </View>

            <View className="mb-3.5">
              <Text className="text-[11px] font-bold text-neutral-600 mb-1.5">Room Type *</Text>
              <View className="flex-row flex-wrap gap-2">
                {ROOM_TYPES.map((t) => (
                  <TouchableOpacity
                    key={t.value}
                    onPress={() => {
                      setType(t.value);
                      setBedsCount(t.beds);
                    }}
                    className={`px-3 py-2 rounded-xl border ${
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

            <View className="flex-row gap-3">
              <View className="flex-1">
                <Text className="text-[11px] font-bold text-neutral-600 mb-1">Price per Bed (₹) *</Text>
                <TextInput
                  className="bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 h-11 text-neutral-900 font-bold"
                  placeholder="6000"
                  placeholderTextColor={COLORS.neutral[400]}
                  keyboardType="numeric"
                  value={price}
                  onChangeText={(v) => setPrice(v.replace(/\D/g, ''))}
                />
              </View>
              <View className="flex-1">
                <Text className="text-[11px] font-bold text-neutral-600 mb-1">Number of Beds (1-20) *</Text>
                <TextInput
                  className="bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 h-11 text-neutral-900 font-bold"
                  placeholder="1"
                  placeholderTextColor={COLORS.neutral[400]}
                  keyboardType="numeric"
                  value={bedsCount}
                  onChangeText={(v) => setBedsCount(v.replace(/\D/g, ''))}
                />
              </View>
            </View>
          </View>
        </ScrollView>

        <View className="px-4 py-3 border-t border-neutral-200 bg-white">
          <TouchableOpacity
            className={`py-3.5 rounded-xl items-center ${isLoading ? 'bg-neutral-400' : 'bg-primary-600'}`}
            onPress={handleSave}
            disabled={isLoading}
          >
            <Text className="text-white font-bold text-sm">{isLoading ? 'Saving Room...' : 'Save Room & Create Beds'}</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
