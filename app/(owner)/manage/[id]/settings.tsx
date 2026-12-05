import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Switch,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Save } from 'lucide-react-native';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchListingById } from '../../../../src/services/listingService';
import { api, extractErrorMessage } from '../../../../src/services/api';
import { ScreenHeader } from '../../../../src/components';

export default function SettingsScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const queryClient = useQueryClient();

  const { data: pg, isLoading } = useQuery({
    queryKey: ['listing', id],
    queryFn: () => fetchListingById(id as string),
    enabled: !!id,
  });

  const [foodIncluded, setFoodIncluded] = useState(false);
  const [laundryService, setLaundryService] = useState(false);
  const [roomCleaning, setRoomCleaning] = useState(false);
  const [electricityCharge, setElectricityCharge] = useState('');
  const [noticePeriod, setNoticePeriod] = useState(false);
  const [noticePeriodDays, setNoticePeriodDays] = useState('');
  const [gateClosingTime, setGateClosingTime] = useState(false);
  const [curfewTime, setCurfewTime] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (pg) {
      setFoodIncluded(!!pg.foodIncluded);
      setLaundryService(!!pg.laundryService);
      setRoomCleaning(!!pg.roomCleaning);
      setElectricityCharge(pg.electricityCharge ? String(pg.electricityCharge) : '');
      setNoticePeriod(Boolean(pg.noticePeriod));
      setNoticePeriodDays(pg.noticePeriodDays ? String(pg.noticePeriodDays) : '');
      setGateClosingTime(Boolean(pg.gateClosingTime));
      setCurfewTime(pg.curfewTime || '');
    }
  }, [pg]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.put(`/listings/${id}`, {
        foodIncluded,
        laundryService,
        roomCleaning,
        electricityCharge: electricityCharge ? parseInt(electricityCharge, 10) : null,
        noticePeriod,
        noticePeriodDays: noticePeriod && noticePeriodDays ? parseInt(noticePeriodDays, 10) : null,
        gateClosingTime,
        curfewTime: gateClosingTime ? curfewTime.trim() || null : null,
      });
      queryClient.invalidateQueries({ queryKey: ['listing', id] });
      Alert.alert('Saved', 'PG rules and charges updated.', [{ text: 'OK', onPress: () => router.back() }]);
    } catch (err: any) {
      Alert.alert('Error', extractErrorMessage(err, 'Failed to save settings'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top']}>
      <ScreenHeader title="PG Settings" subtitle={pg?.title || 'Configure rules & charges'} />

      {isLoading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#7c3aed" />
        </View>
      ) : (
        <>
          <ScrollView className="flex-1" contentContainerStyle={{ padding: 20 }}>
            <View className="bg-white rounded-2xl p-4 border border-neutral-200 mb-3 flex-row items-center justify-between">
              <Text className="font-bold text-neutral-900">Food Included</Text>
              <Switch value={foodIncluded} onValueChange={setFoodIncluded} />
            </View>
            <View className="bg-white rounded-2xl p-4 border border-neutral-200 mb-3 flex-row items-center justify-between">
              <Text className="font-bold text-neutral-900">Laundry Service</Text>
              <Switch value={laundryService} onValueChange={setLaundryService} />
            </View>
            <View className="bg-white rounded-2xl p-4 border border-neutral-200 mb-3 flex-row items-center justify-between">
              <Text className="font-bold text-neutral-900">Room Cleaning</Text>
              <Switch value={roomCleaning} onValueChange={setRoomCleaning} />
            </View>
            <View className="bg-white rounded-2xl p-4 border border-neutral-200 mb-3 flex-row items-center justify-between">
              <Text className="font-bold text-neutral-900">Notice Period Required</Text>
              <Switch value={noticePeriod} onValueChange={setNoticePeriod} />
            </View>
            <View className="bg-white rounded-2xl p-4 border border-neutral-200 mb-5 flex-row items-center justify-between">
              <Text className="font-bold text-neutral-900">Gate Closing Curfew</Text>
              <Switch value={gateClosingTime} onValueChange={setGateClosingTime} />
            </View>

            <Text className="text-xs font-bold text-neutral-700 mb-1.5">Electricity Charge (₹/mo)</Text>
            <TextInput
              value={electricityCharge}
              onChangeText={setElectricityCharge}
              keyboardType="numeric"
              placeholder="e.g. 500"
              className="bg-white border border-neutral-200 rounded-xl px-4 h-12 mb-4"
            />

            {noticePeriod ? (
              <>
                <Text className="text-xs font-bold text-neutral-700 mb-1.5">Notice Period (Days)</Text>
                <TextInput
                  value={noticePeriodDays}
                  onChangeText={setNoticePeriodDays}
                  keyboardType="numeric"
                  placeholder="e.g. 30"
                  className="bg-white border border-neutral-200 rounded-xl px-4 h-12 mb-4"
                />
              </>
            ) : null}

            {gateClosingTime ? (
              <>
                <Text className="text-xs font-bold text-neutral-700 mb-1.5">Curfew Time</Text>
                <TextInput
                  value={curfewTime}
                  onChangeText={setCurfewTime}
                  placeholder="e.g. 10:30 PM"
                  className="bg-white border border-neutral-200 rounded-xl px-4 h-12 mb-4"
                />
              </>
            ) : null}
          </ScrollView>

          <View className="p-5 border-t border-neutral-200 bg-white">
            <TouchableOpacity
              disabled={saving}
              onPress={handleSave}
              className="w-full h-14 bg-neutral-900 rounded-xl items-center justify-center flex-row"
            >
              <Save size={18} color="#ffffff" />
              <Text className="text-white font-bold text-base ml-2">{saving ? 'Saving...' : 'Save Settings'}</Text>
            </TouchableOpacity>
          </View>
        </>
      )}
    </SafeAreaView>
  );
}
