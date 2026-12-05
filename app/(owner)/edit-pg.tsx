import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Switch,
  Alert,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { Camera, X } from 'lucide-react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchListingById } from '../../src/services/listingService';
import { updateListing, uploadPgPhoto } from '../../src/services/ownerService';
import { extractErrorMessage, resolveImageUrl } from '../../src/services/api';
import { ScreenHeader } from '../../src/components';
import { COLORS, SHADOWS } from '../../src/theme/tokens';

export default function OwnerEditPGScreen() {
  const { listingId } = useLocalSearchParams();
  const router = useRouter();
  const queryClient = useQueryClient();

  const id = String(listingId || '');
  const { data: pg, isLoading } = useQuery({
    queryKey: ['listing', id],
    queryFn: () => fetchListingById(id),
    enabled: Boolean(id),
  });

  const [title, setTitle] = useState('');
  const [priceMin, setPriceMin] = useState('');
  const [priceMax, setPriceMax] = useState('');
  const [securityDeposit, setSecurityDeposit] = useState('');
  const [genderAllowed, setGenderAllowed] = useState<'BOYS' | 'GIRLS' | 'COED'>('BOYS');
  const [address, setAddress] = useState('');
  const [landmark, setLandmark] = useState('');
  const [description, setDescription] = useState('');
  const [foodIncluded, setFoodIncluded] = useState(false);
  const [laundryService, setLaundryService] = useState(false);
  const [roomCleaning, setRoomCleaning] = useState(false);
  const [parking, setParking] = useState(false);
  const [isActive, setIsActive] = useState(true);
  const [photos, setPhotos] = useState<Array<{ url: string; publicId?: string }>>([]);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!pg) return;
    setTitle(pg.title || '');
    setPriceMin(String(pg.priceMin || ''));
    setPriceMax(String(pg.priceMax || pg.priceMin || ''));
    setSecurityDeposit(String(pg.securityDeposit || '0'));
    setGenderAllowed(pg.genderAllowed || 'BOYS');
    setAddress(pg.address || '');
    setLandmark(pg.landmark || '');
    setDescription(pg.description || '');
    setFoodIncluded(Boolean(pg.foodIncluded));
    setLaundryService(Boolean(pg.laundryService));
    setRoomCleaning(Boolean(pg.roomCleaning));
    setParking(Boolean(pg.parking));
    setIsActive(Boolean(pg.isActive));
    setPhotos(
      Array.isArray(pg.photos)
        ? pg.photos.map((p: any) => ({ url: p.url, publicId: p.publicId }))
        : []
    );
  }, [pg]);

  const handlePickPhoto = async () => {
    if (photos.length >= 10) {
      return Alert.alert('Photo Limit', 'Maximum 10 photos allowed.');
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

  const handleSave = async () => {
    if (!title.trim() || !priceMin) {
      return Alert.alert('Invalid Input', 'PG title and minimum monthly rent are required.');
    }
    setSaving(true);
    try {
      await updateListing(id, {
        title: title.trim(),
        priceMin: parseInt(priceMin, 10) || 0,
        priceMax: parseInt(priceMax || priceMin, 10) || 0,
        securityDeposit: parseInt(securityDeposit || '0', 10) || 0,
        genderAllowed,
        address: address.trim(),
        landmark: landmark.trim() || null,
        description: description.trim(),
        foodIncluded,
        laundryService,
        roomCleaning,
        parking,
        isActive,
        photos,
      });
      queryClient.invalidateQueries({ queryKey: ['owner-listings'] });
      queryClient.invalidateQueries({ queryKey: ['owner-analytics'] });
      queryClient.invalidateQueries({ queryKey: ['listing', id] });
      Alert.alert('Saved', 'PG listing updated successfully.', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (err: any) {
      Alert.alert('Error', extractErrorMessage(err, 'Failed to update PG'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top']}>
      <ScreenHeader title="Edit PG Details" subtitle={pg?.title || `Listing #${id}`} />

      {isLoading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color={COLORS.primary[600]} />
        </View>
      ) : (
        <ScrollView className="flex-1 px-5 pt-4" contentContainerStyle={{ paddingBottom: 40 }}>
          <View className="bg-white rounded-3xl p-5 border border-neutral-200/80 mb-4" style={SHADOWS.card}>
            <Text className="text-xs font-bold text-neutral-500 uppercase tracking-wider mb-1.5">PG Title</Text>
            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder="e.g. Sai Krupa Boys PG"
              className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 mb-4 font-semibold text-neutral-900"
            />

            <Text className="text-xs font-bold text-neutral-500 uppercase tracking-wider mb-1.5">Gender Allowed</Text>
            <View className="flex-row gap-2 mb-4">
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

            <View className="flex-row gap-3 mb-4">
              <View className="flex-1">
                <Text className="text-xs font-bold text-neutral-500 uppercase tracking-wider mb-1.5">Min Rent (₹)</Text>
                <TextInput
                  value={priceMin}
                  onChangeText={setPriceMin}
                  keyboardType="numeric"
                  className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 font-semibold text-neutral-900"
                />
              </View>
              <View className="flex-1">
                <Text className="text-xs font-bold text-neutral-500 uppercase tracking-wider mb-1.5">Max Rent (₹)</Text>
                <TextInput
                  value={priceMax}
                  onChangeText={setPriceMax}
                  keyboardType="numeric"
                  className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 font-semibold text-neutral-900"
                />
              </View>
            </View>

            <Text className="text-xs font-bold text-neutral-500 uppercase tracking-wider mb-1.5">Security Deposit (₹)</Text>
            <TextInput
              value={securityDeposit}
              onChangeText={setSecurityDeposit}
              keyboardType="numeric"
              className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 mb-4 font-semibold text-neutral-900"
            />

            <Text className="text-xs font-bold text-neutral-500 uppercase tracking-wider mb-1.5">Full Address</Text>
            <TextInput
              value={address}
              onChangeText={setAddress}
              multiline
              className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 mb-4 font-medium text-neutral-900 min-h-[70px]"
            />

            <Text className="text-xs font-bold text-neutral-500 uppercase tracking-wider mb-1.5">Landmark</Text>
            <TextInput
              value={landmark}
              onChangeText={setLandmark}
              placeholder="Near Metro / College"
              className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 mb-4 font-medium text-neutral-900"
            />

            <Text className="text-xs font-bold text-neutral-500 uppercase tracking-wider mb-1.5">Description</Text>
            <TextInput
              value={description}
              onChangeText={setDescription}
              multiline
              className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 font-medium text-neutral-900 min-h-[90px]"
            />
          </View>

          <View className="bg-white rounded-3xl p-5 border border-neutral-200/80 mb-4" style={SHADOWS.card}>
            <Text className="text-sm font-black text-neutral-900 mb-3">PG Photos ({photos.length})</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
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
          </View>

          <View className="bg-white rounded-3xl p-5 border border-neutral-200/80 mb-5" style={SHADOWS.card}>
            <Text className="text-sm font-black text-neutral-900 mb-3">Facilities & Listing Visibility</Text>
            {[
              { label: 'Listing Live / Active', val: isActive, set: setIsActive },
              { label: 'Food Included', val: foodIncluded, set: setFoodIncluded },
              { label: 'Laundry Service', val: laundryService, set: setLaundryService },
              { label: 'Room Cleaning', val: roomCleaning, set: setRoomCleaning },
              { label: 'Parking Available', val: parking, set: setParking },
            ].map((item) => (
              <View key={item.label} className="flex-row items-center justify-between py-2.5 border-b border-neutral-100">
                <Text className="text-sm font-semibold text-neutral-800">{item.label}</Text>
                <Switch
                  value={item.val}
                  onValueChange={item.set}
                  trackColor={{ false: COLORS.neutral[200], true: COLORS.primary[500] }}
                />
              </View>
            ))}
          </View>

          <TouchableOpacity
            onPress={handleSave}
            disabled={saving}
            activeOpacity={0.85}
            className="bg-primary-600 py-4 rounded-2xl items-center"
            style={SHADOWS.elevated}
          >
            <Text className="text-white font-bold text-base">{saving ? 'Saving Changes...' : 'Save Changes'}</Text>
          </TouchableOpacity>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
