import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Alert,
  Image,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import {
  MapPin,
  Building2,
  IndianRupee,
  CheckCircle2,
  Camera,
  X,
  Check,
  ArrowLeft,
  ArrowRight,
  Lightbulb,
} from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useQueryClient } from '@tanstack/react-query';
import { createListing, lookupPincode, uploadPgPhoto } from '../../src/services/ownerService';
import { extractErrorMessage, resolveImageUrl } from '../../src/services/api';
import { ScreenHeader } from '../../src/components';
import { COLORS, SHADOWS } from '../../src/theme/tokens';

const AMENITY_OPTIONS = [
  { slug: 'wifi', label: 'WiFi' },
  { slug: 'ac', label: 'AC' },
  { slug: 'food', label: 'Food Included' },
  { slug: 'laundry', label: 'Laundry' },
  { slug: 'parking', label: 'Parking' },
  { slug: 'power_backup', label: 'Power Backup' },
  { slug: 'cctv', label: 'CCTV' },
  { slug: 'cleaning', label: 'Housekeeping' },
];

const ROOM_TYPE_OPTIONS = [
  { value: 'SINGLE_ROOM', label: 'Single' },
  { value: 'DOUBLE_SHARING', label: 'Double' },
  { value: 'TRIPLE_SHARING', label: 'Triple' },
  { value: 'DORMITORY', label: 'Dorm' },
];

const STEP_LABELS = [
  { id: 1, label: 'Basics' },
  { id: 2, label: 'Sharing & Rent' },
  { id: 3, label: 'Amenities & Photos' },
];

export default function AddPGScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);

  const [title, setTitle] = useState('');
  const [pincode, setPincode] = useState('');
  const [cityName, setCityName] = useState('');
  const [stateName, setStateName] = useState('');
  const [areaLocality, setAreaLocality] = useState('');
  const [address, setAddress] = useState('');
  const [description, setDescription] = useState('');

  const [genderAllowed, setGenderAllowed] = useState<'BOYS' | 'GIRLS' | 'COED'>('BOYS');
  const [roomTypes, setRoomTypes] = useState<string[]>(['DOUBLE_SHARING']);
  const [priceMin, setPriceMin] = useState('');
  const [priceMax, setPriceMax] = useState('');
  const [securityDeposit, setSecurityDeposit] = useState('');
  const [foodIncluded, setFoodIncluded] = useState(true);
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>(['wifi', 'food']);
  const [photos, setPhotos] = useState<Array<{ url: string; publicId: string }>>([]);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  const handlePickPhoto = async () => {
    if (photos.length >= 5) {
      return Alert.alert('Photo Limit', 'You can upload up to 5 photos while creating a listing.');
    }
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      return Alert.alert('Permission Needed', 'Please allow photo library access to upload PG photos.');
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.75,
    });
    if (result.canceled || !result.assets?.[0]?.uri) return;

    setUploadingPhoto(true);
    try {
      const uploaded = await uploadPgPhoto(result.assets[0].uri);
      setPhotos((prev) => [...prev, uploaded]);
    } catch (err: any) {
      Alert.alert('Upload Failed', extractErrorMessage(err, 'Could not upload photo.'));
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handlePincodeChange = async (val: string) => {
    const clean = val.replace(/\D/g, '').slice(0, 6);
    setPincode(clean);
    if (clean.length === 6) {
      try {
        const res = await lookupPincode(clean);
        if (res.success && res.data) {
          if (res.data.city) setCityName(res.data.city);
          if (res.data.state) setStateName(res.data.state);
          if (res.data.area) setAreaLocality(res.data.area);
        }
      } catch {}
    }
  };

  const toggleItem = (list: string[], setList: (v: string[]) => void, val: string) => {
    setList(list.includes(val) ? list.filter((i) => i !== val) : [...list, val]);
  };

  const handleNext = async () => {
    if (step === 1) {
      if (!title.trim() || !pincode || !cityName.trim() || !address.trim()) {
        return Alert.alert('Required Fields', 'Please enter Property Name, Pincode, City, and Full Address.');
      }
      setStep(2);
    } else if (step === 2) {
      if (!priceMin) return Alert.alert('Required', 'Please enter minimum monthly rent.');
      setStep(3);
    } else {
      setSubmitting(true);
      try {
        await createListing({
          title: title.trim(),
          description: description.trim() || `${title.trim()} located in ${areaLocality || cityName}`,
          pincode,
          cityName: cityName.trim(),
          stateName: stateName.trim() || undefined,
          areaLocality: areaLocality.trim() || undefined,
          address: address.trim(),
          genderAllowed,
          roomTypes: roomTypes.length > 0 ? roomTypes : ['SINGLE_ROOM'],
          priceMin: parseInt(priceMin, 10) || 0,
          priceMax: parseInt(priceMax || priceMin, 10) || 0,
          securityDeposit: securityDeposit ? parseInt(securityDeposit, 10) : 0,
          foodIncluded,
          amenities: selectedAmenities,
          photos,
        });
        queryClient.invalidateQueries({ queryKey: ['owner-listings'] });
        queryClient.invalidateQueries({ queryKey: ['owner-analytics'] });
        Alert.alert('Listing Created!', 'Your PG has been submitted and is now visible in My PGs.', [
          { text: 'OK', onPress: () => router.back() },
        ]);
      } catch (err: any) {
        Alert.alert('Error', extractErrorMessage(err, 'Failed to create PG listing'));
      } finally {
        setSubmitting(false);
      }
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top', 'bottom']}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} className="flex-1">
        <ScreenHeader
          title="List New PG"
          subtitle={`Step ${step} of 3 • ${STEP_LABELS[step - 1].label}`}
          onBack={() => (step > 1 ? setStep(step - 1) : router.back())}
        />

        {/* Progress Track + Step Pills */}
        <View className="bg-white border-b border-neutral-200 pb-3">
          <View className="h-1 bg-neutral-100 w-full mb-3">
            <View className="h-full bg-primary-600" style={{ width: `${(step / 3) * 100}%` }} />
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16 }}>
            {STEP_LABELS.map((s) => {
              const active = step === s.id;
              const completed = s.id < step;
              return (
                <View
                  key={s.id}
                  className={`mr-2 px-3.5 py-1.5 rounded-full flex-row items-center gap-1.5 border ${
                    active
                      ? 'bg-primary-600 border-primary-600'
                      : completed
                      ? 'bg-primary-50 border-primary-200'
                      : 'bg-neutral-50 border-neutral-200'
                  }`}
                >
                  {completed && <Check size={12} color={COLORS.primary[700]} />}
                  <Text
                    className={`text-xs font-bold ${
                      active ? 'text-white' : completed ? 'text-primary-700' : 'text-neutral-600'
                    }`}
                  >
                    {s.label}
                  </Text>
                </View>
              );
            })}
          </ScrollView>
        </View>

        <ScrollView className="flex-1 px-4 pt-4" contentContainerStyle={{ paddingBottom: 32 }} showsVerticalScrollIndicator={false}>
          {step === 1 && (
            <View>
              <View className="flex-row items-center gap-3 mb-4">
                <View className="w-12 h-12 rounded-2xl bg-primary-50 border border-primary-100 items-center justify-center">
                  <Building2 size={22} color={COLORS.primary[600]} />
                </View>
                <View className="flex-1">
                  <Text className="text-lg font-black text-neutral-900">Basic Information</Text>
                  <Text className="text-xs text-neutral-500">Property name and exact address</Text>
                </View>
              </View>

              <View className="bg-white rounded-3xl p-5 border border-neutral-200/80 mb-4" style={SHADOWS.card}>
                <Text className="text-xs font-bold text-neutral-700 mb-1.5">Property Name *</Text>
                <View className="flex-row items-center bg-neutral-50 border border-neutral-200 rounded-2xl px-4 h-12 mb-4">
                  <Building2 size={16} color={COLORS.neutral[400]} />
                  <TextInput
                    value={title}
                    onChangeText={setTitle}
                    placeholder="e.g. Sunrise PG for Boys"
                    placeholderTextColor={COLORS.neutral[400]}
                    className="flex-1 ml-3 text-neutral-900 font-semibold"
                  />
                </View>

                <View className="flex-row gap-3 mb-4">
                  <View className="flex-1">
                    <Text className="text-xs font-bold text-neutral-700 mb-1.5">Pincode *</Text>
                    <TextInput
                      value={pincode}
                      onChangeText={handlePincodeChange}
                      keyboardType="numeric"
                      maxLength={6}
                      placeholder="560034"
                      placeholderTextColor={COLORS.neutral[400]}
                      className="bg-neutral-50 border border-neutral-200 rounded-2xl px-4 h-12 text-neutral-900 font-semibold"
                    />
                  </View>
                  <View className="flex-1">
                    <Text className="text-xs font-bold text-neutral-700 mb-1.5">City *</Text>
                    <TextInput
                      value={cityName}
                      onChangeText={setCityName}
                      placeholder="Bangalore"
                      placeholderTextColor={COLORS.neutral[400]}
                      className="bg-neutral-50 border border-neutral-200 rounded-2xl px-4 h-12 text-neutral-900 font-semibold"
                    />
                  </View>
                </View>

                <Text className="text-xs font-bold text-neutral-700 mb-1.5">Locality / Area</Text>
                <View className="flex-row items-center bg-neutral-50 border border-neutral-200 rounded-2xl px-4 h-12 mb-4">
                  <MapPin size={16} color={COLORS.neutral[400]} />
                  <TextInput
                    value={areaLocality}
                    onChangeText={setAreaLocality}
                    placeholder="e.g. Koramangala"
                    placeholderTextColor={COLORS.neutral[400]}
                    className="flex-1 ml-3 text-neutral-900 font-semibold"
                  />
                </View>

                <Text className="text-xs font-bold text-neutral-700 mb-1.5">Full Street Address *</Text>
                <TextInput
                  value={address}
                  onChangeText={setAddress}
                  placeholder="House/Plot No, Street, Landmark"
                  placeholderTextColor={COLORS.neutral[400]}
                  multiline
                  className="bg-neutral-50 border border-neutral-200 rounded-2xl px-4 py-3 min-h-[84px] text-neutral-900"
                />
              </View>
            </View>
          )}

          {step === 2 && (
            <View>
              <View className="flex-row items-center gap-3 mb-4">
                <View className="w-12 h-12 rounded-2xl bg-primary-50 border border-primary-100 items-center justify-center">
                  <IndianRupee size={22} color={COLORS.primary[600]} />
                </View>
                <View className="flex-1">
                  <Text className="text-lg font-black text-neutral-900">Sharing & Rent</Text>
                  <Text className="text-xs text-neutral-500">Configure occupancy and monthly rent</Text>
                </View>
              </View>

              <View className="bg-white rounded-3xl p-5 border border-neutral-200/80 mb-4" style={SHADOWS.card}>
                <Text className="text-xs font-bold text-neutral-700 mb-2">Gender Allowed *</Text>
                <View className="flex-row gap-2.5 mb-5">
                  {(['BOYS', 'GIRLS', 'COED'] as const).map((g) => (
                    <TouchableOpacity
                      key={g}
                      onPress={() => setGenderAllowed(g)}
                      className={`flex-1 py-3 items-center rounded-2xl border-2 ${
                        genderAllowed === g ? 'bg-primary-600 border-primary-600' : 'bg-neutral-50 border-neutral-200'
                      }`}
                    >
                      <Text className={`font-bold text-xs ${genderAllowed === g ? 'text-white' : 'text-neutral-600'}`}>
                        {g === 'BOYS' ? 'Boys' : g === 'GIRLS' ? 'Girls' : 'Co-ed'}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <Text className="text-xs font-bold text-neutral-700 mb-2">Room Types</Text>
                <View className="flex-row flex-wrap gap-2 mb-5">
                  {ROOM_TYPE_OPTIONS.map((rt) => {
                    const active = roomTypes.includes(rt.value);
                    return (
                      <TouchableOpacity
                        key={rt.value}
                        onPress={() => toggleItem(roomTypes, setRoomTypes, rt.value)}
                        className={`px-4 py-2.5 rounded-full border ${
                          active ? 'bg-primary-600 border-primary-600' : 'bg-neutral-50 border-neutral-200'
                        }`}
                      >
                        <Text className={`font-bold text-xs ${active ? 'text-white' : 'text-neutral-600'}`}>{rt.label}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                <View className="flex-row gap-3 mb-4">
                  <View className="flex-1">
                    <Text className="text-xs font-bold text-neutral-700 mb-1.5">Min Rent (₹) *</Text>
                    <View className="flex-row items-center bg-neutral-50 border border-neutral-200 rounded-2xl px-3 h-12">
                      <IndianRupee size={14} color={COLORS.neutral[400]} />
                      <TextInput
                        keyboardType="numeric"
                        value={priceMin}
                        onChangeText={setPriceMin}
                        placeholder="5000"
                        placeholderTextColor={COLORS.neutral[400]}
                        className="flex-1 ml-1 text-neutral-900 font-bold"
                      />
                    </View>
                  </View>
                  <View className="flex-1">
                    <Text className="text-xs font-bold text-neutral-700 mb-1.5">Max Rent (₹)</Text>
                    <View className="flex-row items-center bg-neutral-50 border border-neutral-200 rounded-2xl px-3 h-12">
                      <IndianRupee size={14} color={COLORS.neutral[400]} />
                      <TextInput
                        keyboardType="numeric"
                        value={priceMax}
                        onChangeText={setPriceMax}
                        placeholder="12000"
                        placeholderTextColor={COLORS.neutral[400]}
                        className="flex-1 ml-1 text-neutral-900 font-bold"
                      />
                    </View>
                  </View>
                </View>

                <Text className="text-xs font-bold text-neutral-700 mb-1.5">Security Deposit (₹)</Text>
                <TextInput
                  keyboardType="numeric"
                  value={securityDeposit}
                  onChangeText={setSecurityDeposit}
                  placeholder="5000"
                  placeholderTextColor={COLORS.neutral[400]}
                  className="bg-neutral-50 border border-neutral-200 rounded-2xl px-4 h-12 text-neutral-900 font-bold"
                />
              </View>
            </View>
          )}

          {step === 3 && (
            <View>
              <View className="bg-white rounded-3xl p-5 border border-neutral-200/80 mb-4" style={SHADOWS.card}>
                <View className="flex-row items-center justify-between mb-3">
                  <Text className="text-base font-black text-neutral-900">Amenities</Text>
                  <View className="bg-primary-50 border border-primary-200 px-2.5 py-0.5 rounded-full">
                    <Text className="text-[11px] font-bold text-primary-700">
                      {selectedAmenities.length} of {AMENITY_OPTIONS.length} selected
                    </Text>
                  </View>
                </View>

                <TouchableOpacity
                  onPress={() => setFoodIncluded(!foodIncluded)}
                  className={`p-3.5 rounded-2xl border mb-4 flex-row justify-between items-center ${
                    foodIncluded ? 'bg-green-50 border-green-300' : 'bg-neutral-50 border-neutral-200'
                  }`}
                >
                  <Text className="font-bold text-sm text-neutral-900">Food Included in Monthly Rent</Text>
                  <CheckCircle2 size={20} color={foodIncluded ? '#16a34a' : '#d4d4d4'} />
                </TouchableOpacity>

                <View className="flex-row flex-wrap justify-between">
                  {AMENITY_OPTIONS.map((a) => {
                    const active = selectedAmenities.includes(a.slug);
                    return (
                      <TouchableOpacity
                        key={a.slug}
                        onPress={() => toggleItem(selectedAmenities, setSelectedAmenities, a.slug)}
                        className={`w-[48%] px-3 py-3 rounded-2xl border-2 mb-2.5 flex-row items-center justify-between ${
                          active ? 'bg-primary-50/40 border-primary-600' : 'bg-neutral-50 border-neutral-200'
                        }`}
                      >
                        <Text className={`font-bold text-xs ${active ? 'text-neutral-900' : 'text-neutral-600'}`} numberOfLines={1}>
                          {a.label}
                        </Text>
                        <View
                          className={`w-5 h-5 rounded-full items-center justify-center border ${
                            active ? 'bg-primary-600 border-primary-600' : 'bg-white border-neutral-300'
                          }`}
                        >
                          {active && <Check size={11} color="#fff" />}
                        </View>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

              <View className="bg-white rounded-3xl p-5 border border-neutral-200/80 mb-4" style={SHADOWS.card}>
                <Text className="text-sm font-black text-neutral-900 mb-2">PG Photos ({photos.length}/5)</Text>
                <View className="bg-primary-50 border border-primary-100 rounded-2xl p-3 flex-row items-start gap-2 mb-3.5">
                  <Lightbulb size={15} color={COLORS.primary[700]} />
                  <Text className="text-[11px] text-primary-900 flex-1">
                    A listing with bright room & common area photos receives far more student enquiries.
                  </Text>
                </View>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-4">
                  <TouchableOpacity
                    onPress={handlePickPhoto}
                    disabled={uploadingPhoto}
                    className="w-24 h-24 rounded-2xl border-2 border-dashed border-primary-300 bg-primary-50 items-center justify-center mr-3"
                  >
                    {uploadingPhoto ? (
                      <ActivityIndicator size="small" color={COLORS.primary[600]} />
                    ) : (
                      <>
                        <Camera size={22} color={COLORS.primary[600]} />
                        <Text className="text-[11px] font-bold text-primary-700 mt-1">Add Photo</Text>
                      </>
                    )}
                  </TouchableOpacity>
                  {photos.map((p, idx) => (
                    <View key={p.publicId || idx} className="w-24 h-24 rounded-2xl overflow-hidden mr-3 relative border border-neutral-200">
                      <Image source={{ uri: resolveImageUrl(p.url) }} className="w-full h-full" resizeMode="cover" />
                      <TouchableOpacity
                        onPress={() => setPhotos((prev) => prev.filter((_, i) => i !== idx))}
                        className="absolute top-1 right-1 w-6 h-6 rounded-full bg-black/70 items-center justify-center"
                      >
                        <X size={13} color="#fff" />
                      </TouchableOpacity>
                    </View>
                  ))}
                </ScrollView>

                <Text className="text-xs font-bold text-neutral-700 mb-1.5">Description</Text>
                <TextInput
                  value={description}
                  onChangeText={setDescription}
                  placeholder="Highlight nearby colleges/IT parks, house rules, food quality..."
                  placeholderTextColor={COLORS.neutral[400]}
                  multiline
                  className="bg-neutral-50 border border-neutral-200 rounded-2xl px-4 py-3 min-h-[90px] text-neutral-900"
                />
              </View>
            </View>
          )}
        </ScrollView>

        <View className="px-5 py-3.5 border-t border-neutral-200 bg-white flex-row gap-3">
          {step > 1 && (
            <TouchableOpacity
              onPress={() => setStep(step - 1)}
              className="px-5 py-3.5 rounded-2xl border border-neutral-200 flex-row items-center justify-center gap-1.5"
            >
              <ArrowLeft size={16} color={COLORS.neutral[700]} />
              <Text className="text-neutral-800 font-bold text-sm">Back</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity
            onPress={handleNext}
            disabled={submitting}
            className={`flex-1 py-3.5 rounded-2xl flex-row items-center justify-center gap-2 ${
              submitting ? 'bg-neutral-400' : 'bg-primary-600'
            }`}
          >
            <Text className="text-white font-bold text-base">
              {submitting ? 'Publishing...' : step === 3 ? 'Publish Listing' : 'Continue'}
            </Text>
            {step < 3 && !submitting && <ArrowRight size={16} color="#fff" />}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
