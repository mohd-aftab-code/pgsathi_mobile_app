import React, { useState } from 'react';
import { View, Text, TouchableOpacity, TextInput, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchListingRooms, fetchRoomBeds, createManageTenant } from '../../../../src/services/ownerService';
import { extractErrorMessage } from '../../../../src/services/api';
import { ScreenHeader } from '../../../../src/components';
import { COLORS, SHADOWS } from '../../../../src/theme/tokens';

export default function AddTenant() {
  const { id, roomId: initialRoomId, bedId: initialBedId } = useLocalSearchParams();
  const router = useRouter();
  const queryClient = useQueryClient();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [roomId, setRoomId] = useState((initialRoomId as string) || '');
  const [bedId, setBedId] = useState((initialBedId as string) || '');
  const [monthlyRent, setMonthlyRent] = useState('');
  const [securityDeposit, setSecurityDeposit] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const { data: rooms } = useQuery({
    queryKey: ['listing-rooms', id],
    queryFn: () => fetchListingRooms(id as string),
    enabled: !!id,
  });

  const { data: bedsRes } = useQuery({
    queryKey: ['room-beds', roomId],
    queryFn: () => fetchRoomBeds(roomId),
    enabled: !!roomId,
  });

  const beds = bedsRes?.data || [];

  const handleSelectRoom = (r: any) => {
    setRoomId(r.id.toString());
    setBedId('');
    if (!monthlyRent && r.price) {
      setMonthlyRent(String(r.price));
    }
  };

  const handleSave = async () => {
    if (!name.trim() || phone.replace(/\D/g, '').length !== 10 || !monthlyRent) {
      Alert.alert('Error', 'Name, 10-digit phone number, and monthly rent are required.');
      return;
    }

    setIsLoading(true);
    try {
      await createManageTenant({
        listingId: parseInt(id as string, 10),
        roomId: roomId ? parseInt(roomId, 10) : undefined,
        bedId: bedId ? parseInt(bedId, 10) : undefined,
        name: name.trim(),
        phone: phone.replace(/\D/g, ''),
        email: email.trim() || undefined,
        monthlyRent: parseInt(monthlyRent, 10),
        securityDeposit: parseInt(securityDeposit || '0', 10),
      });
      queryClient.invalidateQueries({ queryKey: ['manager-tenants'] });
      queryClient.invalidateQueries({ queryKey: ['listing-rooms', id] });
      queryClient.invalidateQueries({ queryKey: ['room-details', roomId] });
      Alert.alert('Success', 'Tenant onboarded successfully', [{ text: 'OK', onPress: () => router.back() }]);
    } catch (err: any) {
      Alert.alert('Error', extractErrorMessage(err, 'Failed to add tenant'));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView edges={['top', 'bottom']} className="flex-1 bg-canvas">
      <ScreenHeader title="Add Tenant" subtitle="Onboard resident & assign bed" />

      <ScrollView className="flex-1 px-5 pt-5" showsVerticalScrollIndicator={false}>
        <View className="bg-white rounded-2xl p-4 border border-neutral-200/80 mb-5" style={SHADOWS.card}>
          <Text className="text-base font-black text-neutral-900 mb-3">Personal Details</Text>

          <Text className="text-xs font-bold text-neutral-700 mb-1.5">Full Name *</Text>
          <TextInput
            className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 text-neutral-900 mb-3"
            placeholder="e.g. Amit Sharma"
            placeholderTextColor={COLORS.neutral[400]}
            value={name}
            onChangeText={setName}
          />

          <Text className="text-xs font-bold text-neutral-700 mb-1.5">10-Digit Phone *</Text>
          <TextInput
            className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 text-neutral-900 mb-3"
            placeholder="9876543210"
            placeholderTextColor={COLORS.neutral[400]}
            keyboardType="numeric"
            maxLength={10}
            value={phone}
            onChangeText={(t) => setPhone(t.replace(/\D/g, ''))}
          />

          <Text className="text-xs font-bold text-neutral-700 mb-1.5">Email (Optional)</Text>
          <TextInput
            className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 text-neutral-900"
            placeholder="amit@example.com"
            placeholderTextColor={COLORS.neutral[400]}
            keyboardType="email-address"
            autoCapitalize="none"
            value={email}
            onChangeText={setEmail}
          />
        </View>

        <View className="bg-white rounded-2xl p-4 border border-neutral-200/80 mb-8" style={SHADOWS.card}>
          <Text className="text-base font-black text-neutral-900 mb-3">Select Room & Bed</Text>
          <Text className="text-xs font-bold text-neutral-700 mb-2">Room</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-4">
            {(rooms || []).map((r: any) => {
              const active = roomId === r.id.toString();
              return (
                <TouchableOpacity
                  key={r.id}
                  onPress={() => handleSelectRoom(r)}
                  className={`mr-2 px-4 py-2.5 rounded-xl border ${active ? 'bg-primary-600 border-primary-600' : 'bg-neutral-50 border-neutral-200'}`}
                >
                  <Text className={`font-bold text-xs ${active ? 'text-white' : 'text-neutral-800'}`}>
                    Room {r.name} ({r.freeBeds} free)
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {roomId ? (
            <>
              <Text className="text-xs font-bold text-neutral-700 mb-2">Bed</Text>
              <View className="flex-row flex-wrap gap-2 mb-5">
                {beds.map((b: any) => {
                  const active = bedId === b.id.toString();
                  return (
                    <TouchableOpacity
                      key={b.id}
                      disabled={b.isOccupied && !active}
                      onPress={() => setBedId(b.id.toString())}
                      className={`px-4 py-2.5 rounded-xl border ${
                        active
                          ? 'bg-primary-600 border-primary-600'
                          : b.isOccupied
                          ? 'bg-neutral-100 border-neutral-200 opacity-50'
                          : 'bg-white border-neutral-200'
                      }`}
                    >
                      <Text className={`font-bold text-xs ${active ? 'text-white' : 'text-neutral-800'}`}>
                        {b.name} {b.isOccupied ? '(Occupied)' : ''}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </>
          ) : null}

          <View className="flex-row gap-4">
            <View className="flex-1">
              <Text className="text-xs font-bold text-neutral-700 mb-1.5">Monthly Rent (₹) *</Text>
              <TextInput
                className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 text-neutral-900"
                placeholder="6000"
                placeholderTextColor={COLORS.neutral[400]}
                keyboardType="numeric"
                value={monthlyRent}
                onChangeText={setMonthlyRent}
              />
            </View>
            <View className="flex-1">
              <Text className="text-xs font-bold text-neutral-700 mb-1.5">Security Deposit (₹)</Text>
              <TextInput
                className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 text-neutral-900"
                placeholder="5000"
                placeholderTextColor={COLORS.neutral[400]}
                keyboardType="numeric"
                value={securityDeposit}
                onChangeText={setSecurityDeposit}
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
          <Text className="text-white font-bold text-base">{isLoading ? 'Saving...' : 'Onboard Tenant'}</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
