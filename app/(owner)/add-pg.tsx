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
import { ArrowLeft, MapPin, Building2, IndianRupee, CheckCircle2, Camera, X } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useQueryClient } from '@tanstack/react-query';
import { createListing, lookupPincode, uploadPgPhoto } from '../../src/services/ownerService';
import { extractErrorMessage, resolveImageUrl } from '../../src/services/api';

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
    <SafeAreaView className="flex-1 bg-neutral-50">
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} className="flex-1">
        <View className="px-5 pt-6 pb-4 flex-row items-center border-b border-neutral-200 bg-white">
          <TouchableOpacity onPress={() => (step > 1 ? setStep(step - 1) : router.back())} className="mr-3">
            <ArrowLeft size={24} color="#171717" />
          </TouchableOpacity>
          <View>
            <Text className="text-xl font-black text-neutral-900">List New PG</Text>
            <Text className="text-xs text-neutral-500 font-medium">Step {step} of 3</Text>
          </View>
        </View>

        <View className="h-1 bg-neutral-200 w-full">
          <View className="h-full bg-violet-600" style={{ width: `${(step / 3) * 100}%` }} />
        </View>

        <ScrollView className="flex-1" contentContainerStyle={{ padding: 20 }}>
          {step === 1 && (
            <View>
              <Text className="text-2xl font-black text-neutral-900 mb-1">Basic Details</Text>
              <Text className="text-sm text-neutral-500 mb-5">Property name and location</Text>

              <Text className="text-xs font-bold text-neutral-700 mb-1.5">Property Name *</Text>
              <View className="flex-row items-center bg-white border border-neutral-200 rounded-xl px-4 h-12 mb-4">
                <Building2 size={16} color="#a3a3a3" />
                <TextInput value={title} onChangeText={setTitle} placeholder="e.g. Sunrise PG for Boys" className="flex-1 ml-3" />
              </View>

              <View className="flex-row gap-3 mb-4">
                <View className="flex-1">
                  <Text className="text-xs font-bold text-neutral-700 mb-1.5">Pincode *</Text>
                  <TextInput value={pincode} onChangeText={handlePincodeChange} keyboardType="numeric" maxLength={6} placeholder="560034" className="bg-white border border-neutral-200 rounded-xl px-4 h-12" />
                </View>
                <View className="flex-1">
                  <Text className="text-xs font-bold text-neutral-700 mb-1.5">City *</Text>
                  <TextInput value={cityName} onChangeText={setCityName} placeholder="Bangalore" className="bg-white border border-neutral-200 rounded-xl px-4 h-12" />
                </View>
              </View>

              <Text className="text-xs font-bold text-neutral-700 mb-1.5">Locality / Area</Text>
              <View className="flex-row items-center bg-white border border-neutral-200 rounded-xl px-4 h-12 mb-4">
                <MapPin size={16} color="#a3a3a3" />
                <TextInput value={areaLocality} onChangeText={setAreaLocality} placeholder="e.g. Koramangala" className="flex-1 ml-3" />
              </View>

              <Text className="text-xs font-bold text-neutral-700 mb-1.5">Full Street Address *</Text>
              <TextInput value={address} onChangeText={setAddress} placeholder="House/Plot No, Street, Landmark" multiline className="bg-white border border-neutral-200 rounded-xl px-4 py-3 min-h-[80px] mb-4" />
            </View>
          )}

          {step === 2 && (
            <View>
              <Text className="text-2xl font-black text-neutral-900 mb-1">Sharing & Rent</Text>
              <Text className="text-sm text-neutral-500 mb-5">Configure occupancy and pricing</Text>

              <Text className="text-xs font-bold text-neutral-700 mb-2">Gender Allowed *</Text>
              <View className="flex-row gap-3 mb-5">
                {(['BOYS', 'GIRLS', 'COED'] as const).map((g) => (
                  <TouchableOpacity
                    key={g}
                    onPress={() => setGenderAllowed(g)}
                    className={`flex-1 py-3 items-center rounded-xl border ${genderAllowed === g ? 'bg-violet-50 border-violet-600' : 'bg-white border-neutral-200'}`}
                  >
                    <Text className={`font-bold text-sm ${genderAllowed === g ? 'text-violet-700' : 'text-neutral-500'}`}>{g}</Text>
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
                      className={`px-4 py-2 rounded-xl border ${active ? 'bg-violet-600 border-violet-600' : 'bg-white border-neutral-200'}`}
                    >
                      <Text className={`font-bold text-xs ${active ? 'text-white' : 'text-neutral-600'}`}>{rt.label}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <View className="flex-row gap-3 mb-4">
                <View className="flex-1">
                  <Text className="text-xs font-bold text-neutral-700 mb-1.5">Min Rent (₹) *</Text>
                  <View className="flex-row items-center bg-white border border-neutral-200 rounded-xl px-3 h-12">
                    <IndianRupee size={14} color="#a3a3a3" />
                    <TextInput keyboardType="numeric" value={priceMin} onChangeText={setPriceMin} placeholder="5000" className="flex-1 ml-1" />
                  </View>
                </View>
                <View className="flex-1">
                  <Text className="text-xs font-bold text-neutral-700 mb-1.5">Max Rent (₹)</Text>
                  <View className="flex-row items-center bg-white border border-neutral-200 rounded-xl px-3 h-12">
                    <IndianRupee size={14} color="#a3a3a3" />
                    <TextInput keyboardType="numeric" value={priceMax} onChangeText={setPriceMax} placeholder="12000" className="flex-1 ml-1" />
                  </View>
                </View>
              </View>

              <Text className="text-xs font-bold text-neutral-700 mb-1.5">Security Deposit (₹)</Text>
              <TextInput keyboardType="numeric" value={securityDeposit} onChangeText={setSecurityDeposit} placeholder="5000" className="bg-white border border-neutral-200 rounded-xl px-4 h-12 mb-4" />
            </View>
          )}

          {step === 3 && (
            <View>
              <Text className="text-2xl font-black text-neutral-900 mb-1">Amenities & Description</Text>
              <Text className="text-sm text-neutral-500 mb-5">Select what facilities you offer</Text>

              <TouchableOpacity
                onPress={() => setFoodIncluded(!foodIncluded)}
                className={`p-4 rounded-xl border mb-4 flex-row justify-between items-center ${foodIncluded ? 'bg-green-50 border-green-300' : 'bg-white border-neutral-200'}`}
              >
                <Text className="font-bold text-neutral-900">Food Included in Rent</Text>
                <CheckCircle2 size={20} color={foodIncluded ? '#16a34a' : '#d4d4d4'} />
              </TouchableOpacity>

              <Text className="text-xs font-bold text-neutral-700 mb-2">Amenities</Text>
              <View className="flex-row flex-wrap gap-2 mb-5">
                {AMENITY_OPTIONS.map((a) => {
                  const active = selectedAmenities.includes(a.slug);
                  return (
                    <TouchableOpacity
                      key={a.slug}
                      onPress={() => toggleItem(selectedAmenities, setSelectedAmenities, a.slug)}
                      className={`px-3.5 py-2 rounded-xl border ${active ? 'bg-violet-600 border-violet-600' : 'bg-white border-neutral-200'}`}
                    >
                      <Text className={`font-bold text-xs ${active ? 'text-white' : 'text-neutral-700'}`}>{a.label}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <Text className="text-xs font-bold text-neutral-700 mb-2">PG Photos ({photos.length}/5)</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-5">
                <TouchableOpacity
                  onPress={handlePickPhoto}
                  disabled={uploadingPhoto}
                  className="w-24 h-24 rounded-2xl border-2 border-dashed border-violet-300 bg-violet-50 items-center justify-center mr-3"
                >
                  {uploadingPhoto ? (
                    <ActivityIndicator size="small" color="#7c3aed" />
                  ) : (
                    <>
                      <Camera size={22} color="#7c3aed" />
                      <Text className="text-[11px] font-bold text-violet-700 mt-1">Add Photo</Text>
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
                multiline
                className="bg-white border border-neutral-200 rounded-xl px-4 py-3 min-h-[100px]"
              />
            </View>
          )}
        </ScrollView>

        <View className="p-5 border-t border-neutral-200 bg-white">
          <TouchableOpacity
            onPress={handleNext}
            disabled={submitting}
            className={`w-full h-13 py-3.5 rounded-xl items-center justify-center ${submitting ? 'bg-neutral-400' : 'bg-neutral-900'}`}
          >
            <Text className="text-white font-bold text-base">
              {submitting ? 'Publishing...' : step === 3 ? 'Publish Listing' : 'Continue'}
            </Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
