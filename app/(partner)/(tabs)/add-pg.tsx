import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useQueryClient } from '@tanstack/react-query';
import { Building2, User, CheckCircle2 } from 'lucide-react-native';
import { createPartnerPg } from '../../../src/services/partnerService';
import { lookupPincode } from '../../../src/services/ownerService';
import { extractErrorMessage } from '../../../src/services/api';
import { ScreenHeader, SearchablePickerField } from '../../../src/components';
import { STATE_NAMES, districtsOf } from '../../../src/data/indiaLocations';
import { LISTING_ROOM_TYPES } from '../../../src/data/listingConstants';
import { COLORS, SHADOWS } from '../../../src/theme/tokens';

export default function PartnerAddPGScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const [ownerName, setOwnerName] = useState('');
  const [ownerPhone, setOwnerPhone] = useState('');
  const [ownerEmail, setOwnerEmail] = useState('');

  const [title, setTitle] = useState('');
  const [pincode, setPincode] = useState('');
  const [cityName, setCityName] = useState('');
  const [stateName, setStateName] = useState('');
  const [address, setAddress] = useState('');
  const [landmark, setLandmark] = useState('');
  const [genderAllowed, setGenderAllowed] = useState<'BOYS' | 'GIRLS' | 'COED'>('BOYS');
  const [roomTypes, setRoomTypes] = useState<string[]>(['SINGLE_ROOM', 'DOUBLE_SHARING']);
  const [rent, setRent] = useState('');
  const [saving, setSaving] = useState(false);

  const handlePincodeChange = async (val: string) => {
    const clean = val.replace(/\D/g, '').slice(0, 6);
    setPincode(clean);
    if (clean.length === 6) {
      try {
        const res = await lookupPincode(clean);
        if (res?.success) {
          if (res.cityName) setCityName(res.cityName);
          if (res.stateName) setStateName(res.stateName);
        }
      } catch {}
    }
  };

  const toggleRoomType = (id: string) => {
    setRoomTypes((prev) => {
      if (prev.includes(id)) return prev.length > 1 ? prev.filter((x) => x !== id) : prev;
      return [...prev, id];
    });
  };

  const handleSubmit = async () => {
    if (ownerName.trim().length < 2 || ownerPhone.replace(/\D/g, '').length !== 10 || !ownerEmail.includes('@')) {
      return Alert.alert('Owner Details Required', 'Enter owner full name, 10-digit phone & valid email.');
    }
    if (title.trim().length < 3 || pincode.length !== 6 || !cityName.trim() || !address.trim() || !rent) {
      return Alert.alert('PG Details Required', 'Enter PG name, 6-digit PIN, city, address, and starting rent.');
    }

    setSaving(true);
    try {
      const res = await createPartnerPg({
        ownerName: ownerName.trim(),
        ownerPhone: ownerPhone.replace(/\D/g, ''),
        ownerEmail: ownerEmail.trim().toLowerCase(),
        title: title.trim(),
        pincode,
        cityName: cityName.trim(),
        stateName: stateName.trim(),
        address: address.trim(),
        landmark: landmark.trim() || undefined,
        genderAllowed,
        rent: parseInt(rent, 10) || 0,
        roomTypes,
      });
      queryClient.invalidateQueries({ queryKey: ['partner-pgs'] });
      queryClient.invalidateQueries({ queryKey: ['partner-owners'] });
      queryClient.invalidateQueries({ queryKey: ['partner-dashboard'] });

      const creds = res.data?.ownerCredentials;
      Alert.alert(
        'PG Registered!',
        creds
          ? `PG added under ${ownerName}!\n\nOwner Login Phone: ${creds.phone}\nTemp Password: ${creds.password}`
          : res.message || 'PG registered successfully.',
        [{ text: 'View My PGs', onPress: () => router.replace('/(partner)/pgs') }]
      );
    } catch (err: any) {
      Alert.alert('Error', extractErrorMessage(err, 'Failed to register PG'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top']}>
      <ScreenHeader title="Register New PG" subtitle="Onboard a property for an owner" showBack={false} />

      <ScrollView className="flex-1 px-5 pt-4" contentContainerStyle={{ paddingBottom: 40 }}>
        {/* Owner Details */}
        <View className="bg-white rounded-3xl p-5 border border-neutral-200/80 mb-4" style={SHADOWS.card}>
          <View className="flex-row items-center gap-2 mb-4">
            <View className="w-8 h-8 rounded-xl bg-primary-50 items-center justify-center">
              <User size={16} color={COLORS.primary[600]} />
            </View>
            <Text className="font-black text-neutral-900 text-base">PG Owner Details</Text>
          </View>

          <Text className="text-xs font-bold text-neutral-500 uppercase tracking-wider mb-1">Owner Name</Text>
          <TextInput
            value={ownerName}
            onChangeText={setOwnerName}
            placeholder="Full Name"
            className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 mb-3 font-medium"
          />

          <Text className="text-xs font-bold text-neutral-500 uppercase tracking-wider mb-1">Owner Phone (10 digits)</Text>
          <TextInput
            value={ownerPhone}
            onChangeText={(t) => setOwnerPhone(t.replace(/\D/g, ''))}
            placeholder="10-digit mobile number"
            keyboardType="numeric"
            maxLength={10}
            className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 mb-3 font-medium"
          />

          <Text className="text-xs font-bold text-neutral-500 uppercase tracking-wider mb-1">Owner Email</Text>
          <TextInput
            value={ownerEmail}
            onChangeText={setOwnerEmail}
            placeholder="owner@example.com"
            autoCapitalize="none"
            keyboardType="email-address"
            className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 font-medium"
          />
        </View>

        {/* PG Details */}
        <View className="bg-white rounded-3xl p-5 border border-neutral-200/80 mb-5" style={SHADOWS.card}>
          <View className="flex-row items-center gap-2 mb-4">
            <View className="w-8 h-8 rounded-xl bg-orange-50 items-center justify-center">
              <Building2 size={16} color={COLORS.secondary} />
            </View>
            <Text className="font-black text-neutral-900 text-base">Property Details</Text>
          </View>

          <Text className="text-xs font-bold text-neutral-500 uppercase tracking-wider mb-1">PG Title</Text>
          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder="e.g. Royal Residency Boys PG"
            className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 mb-3 font-medium"
          />

          <Text className="text-xs font-bold text-neutral-500 uppercase tracking-wider mb-1.5">Gender Allowed</Text>
          <View className="flex-row gap-2 mb-3">
            {(['BOYS', 'GIRLS', 'COED'] as const).map((g) => (
              <TouchableOpacity
                key={g}
                onPress={() => setGenderAllowed(g)}
                className={`flex-1 py-2.5 rounded-xl items-center border ${
                  genderAllowed === g ? 'bg-primary-600 border-primary-600' : 'bg-neutral-50 border-neutral-200'
                }`}
              >
                <Text className={`text-xs font-bold ${genderAllowed === g ? 'text-white' : 'text-neutral-700'}`}>
                  {g === 'BOYS' ? 'Boys' : g === 'GIRLS' ? 'Girls' : 'Co-ed'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <View className="flex-row gap-3 mb-3">
            <View className="flex-1">
              <Text className="text-xs font-bold text-neutral-500 uppercase tracking-wider mb-1">PIN Code</Text>
              <TextInput
                value={pincode}
                onChangeText={handlePincodeChange}
                placeholder="6 digits"
                keyboardType="numeric"
                maxLength={6}
                className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 font-medium"
              />
            </View>
            <View className="flex-1">
              <Text className="text-xs font-bold text-neutral-500 uppercase tracking-wider mb-1">Starting Rent (₹)</Text>
              <TextInput
                value={rent}
                onChangeText={setRent}
                placeholder="e.g. 6500"
                keyboardType="numeric"
                className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 font-medium"
              />
            </View>
          </View>

          <View className="flex-row gap-3 mb-3">
            <View className="flex-1">
              <Text className="text-xs font-bold text-neutral-500 uppercase tracking-wider mb-1">City</Text>
              <TextInput
                value={cityName}
                onChangeText={setCityName}
                placeholder="City (auto-fills from PIN)"
                className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 font-medium"
              />
            </View>
            <View className="flex-1">
              <SearchablePickerField
                label="State"
                value={stateName}
                options={STATE_NAMES}
                placeholder="State"
                onSelect={(v) => setStateName(v)}
              />
            </View>
          </View>

          <Text className="text-xs font-bold text-neutral-500 uppercase tracking-wider mb-1.5">Room Types Offered</Text>
          <View className="flex-row flex-wrap gap-1.5 mb-3">
            {LISTING_ROOM_TYPES.map((rt) => {
              const active = roomTypes.includes(rt.id);
              return (
                <TouchableOpacity
                  key={rt.id}
                  onPress={() => toggleRoomType(rt.id)}
                  className={`px-3 py-1.5 rounded-full border ${
                    active ? 'bg-primary-600 border-primary-600' : 'bg-neutral-50 border-neutral-200'
                  }`}
                >
                  <Text className={`text-[11px] font-bold ${active ? 'text-white' : 'text-neutral-700'}`}>
                    {rt.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text className="text-xs font-bold text-neutral-500 uppercase tracking-wider mb-1">Full Address</Text>
          <TextInput
            value={address}
            onChangeText={setAddress}
            placeholder="Building, street, sector..."
            multiline
            className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 mb-3 min-h-[70px] font-medium"
          />

          <Text className="text-xs font-bold text-neutral-500 uppercase tracking-wider mb-1">Landmark (Optional)</Text>
          <TextInput
            value={landmark}
            onChangeText={setLandmark}
            placeholder="Near Metro / University"
            className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 font-medium"
          />
        </View>

        <TouchableOpacity
          onPress={handleSubmit}
          disabled={saving}
          activeOpacity={0.85}
          className="bg-primary-600 py-4 rounded-2xl flex-row items-center justify-center gap-2"
          style={SHADOWS.elevated}
        >
          <CheckCircle2 size={18} color="#fff" />
          <Text className="text-white font-bold text-base">
            {saving ? 'Registering PG...' : 'Register PG for Owner'}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}
