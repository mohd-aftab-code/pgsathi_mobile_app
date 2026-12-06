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
import {
  Building2,
  MapPin,
  Star,
  IndianRupee,
  Camera,
  X,
  Check,
  Lightbulb,
  ArrowLeft,
  ArrowRight,
  UtensilsCrossed,
  Sparkles,
  Car,
  Shirt,
  ShieldCheck,
} from 'lucide-react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchListingById } from '../../src/services/listingService';
import { updateListing, uploadPgPhoto } from '../../src/services/ownerService';
import { extractErrorMessage, resolveImageUrl } from '../../src/services/api';
import { ScreenHeader } from '../../src/components';
import { COLORS, SHADOWS } from '../../src/theme/tokens';

const STEPS = [
  { id: 1, key: 'Basics', label: 'Basics' },
  { id: 2, key: 'Location', label: 'Location' },
  { id: 3, key: 'Facilities', label: 'Amenities' },
  { id: 4, key: 'Pricing', label: 'Rent & Charges' },
  { id: 5, key: 'Photos', label: 'Photos' },
];

const AMENITY_SLUGS = [
  { slug: 'wifi', label: 'Wi-Fi' },
  { slug: 'ac', label: 'AC' },
  { slug: 'power_backup', label: 'Power Backup' },
  { slug: 'ro_water', label: 'RO Water' },
  { slug: 'attached_bath', label: 'Attached Bath' },
  { slug: 'cctv', label: 'CCTV' },
  { slug: 'fridge', label: 'Fridge' },
  { slug: 'lift', label: 'Lift' },
];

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

  const [step, setStep] = useState(1);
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
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);
  const [noticePeriod, setNoticePeriod] = useState(false);
  const [noticePeriodDays, setNoticePeriodDays] = useState('30');
  const [gateClosingTime, setGateClosingTime] = useState(false);
  const [curfewTime, setCurfewTime] = useState('10:30 PM');
  const [electricityCharge, setElectricityCharge] = useState('');
  const [maintenanceCharge, setMaintenanceCharge] = useState('');
  const [foodCharge, setFoodCharge] = useState('');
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
    setSelectedAmenities(
      Array.isArray(pg.amenities)
        ? pg.amenities.map((a: any) => a.amenity?.slug || a.slug).filter(Boolean)
        : []
    );
    setNoticePeriod(Boolean(pg.noticePeriod));
    setNoticePeriodDays(pg.noticePeriodDays ? String(pg.noticePeriodDays) : '30');
    setGateClosingTime(Boolean(pg.gateClosingTime));
    setCurfewTime(pg.curfewTime || '10:30 PM');
    setElectricityCharge(pg.electricityCharge ? String(pg.electricityCharge) : '');
    setMaintenanceCharge(pg.maintenanceCharge ? String(pg.maintenanceCharge) : '');
    setFoodCharge(pg.foodCharge ? String(pg.foodCharge) : '');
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
        amenities: selectedAmenities,
        noticePeriod,
        noticePeriodDays: noticePeriod && noticePeriodDays ? parseInt(noticePeriodDays, 10) : null,
        gateClosingTime,
        curfewTime: gateClosingTime ? curfewTime.trim() || null : null,
        electricityCharge: electricityCharge ? parseInt(electricityCharge, 10) : null,
        maintenanceCharge: maintenanceCharge ? parseInt(maintenanceCharge, 10) : null,
        foodCharge: foodCharge ? parseInt(foodCharge, 10) : null,
        isActive,
        photos,
      });
      queryClient.invalidateQueries({ queryKey: ['owner-listings'] });
      queryClient.invalidateQueries({ queryKey: ['owner-analytics'] });
      queryClient.invalidateQueries({ queryKey: ['listing', id] });
      Alert.alert('Saved', 'PG profile updated successfully.', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (err: any) {
      Alert.alert('Error', extractErrorMessage(err, 'Failed to update PG'));
    } finally {
      setSaving(false);
    }
  };

  const activeStepMeta = STEPS[step - 1];
  const facilityCount = [foodIncluded, laundryService, roomCleaning, parking].filter(Boolean).length;

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top', 'bottom']}>
      <ScreenHeader
        title="Edit PG Profile"
        subtitle={`Step ${step} of ${STEPS.length} • ${activeStepMeta.label}`}
        onBack={() => (step > 1 ? setStep(step - 1) : router.back())}
      />

      {/* Top Progress Bar + Step Pills matching Screenshots 11-23 */}
      <View className="bg-white border-b border-neutral-200 pb-3">
        <View className="h-1 bg-neutral-100 w-full mb-3">
          <View className="h-full bg-primary-600" style={{ width: `${(step / STEPS.length) * 100}%` }} />
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16 }}>
          {STEPS.map((s) => {
            const active = step === s.id;
            const completed = s.id < step;
            return (
              <TouchableOpacity
                key={s.id}
                onPress={() => setStep(s.id)}
                className={`mr-2 px-3.5 py-2 rounded-full flex-row items-center gap-1.5 border ${
                  active
                    ? 'bg-primary-600 border-primary-600'
                    : completed
                    ? 'bg-primary-50 border-primary-200'
                    : 'bg-neutral-50 border-neutral-200'
                }`}
              >
                {completed && <Check size={13} color={COLORS.primary[700]} />}
                <Text
                  className={`text-xs font-bold ${
                    active ? 'text-white' : completed ? 'text-primary-700' : 'text-neutral-600'
                  }`}
                >
                  {s.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {isLoading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color={COLORS.primary[600]} />
        </View>
      ) : (
        <>
          <ScrollView className="flex-1 px-4 pt-4" contentContainerStyle={{ paddingBottom: 32 }} showsVerticalScrollIndicator={false}>
            {step === 1 && (
              <View>
                <View className="flex-row items-center gap-3 mb-4">
                  <View className="w-12 h-12 rounded-2xl bg-primary-50 border border-primary-100 items-center justify-center">
                    <Building2 size={22} color={COLORS.primary[600]} />
                  </View>
                  <View className="flex-1">
                    <Text className="text-lg font-black text-neutral-900">Basic Information</Text>
                    <Text className="text-xs text-neutral-500">Enter your PG name, category & visibility</Text>
                  </View>
                </View>

                <View className="bg-white rounded-3xl p-5 border border-neutral-200/80 mb-4" style={SHADOWS.card}>
                  <Text className="text-xs font-bold text-neutral-600 mb-1.5">PG / Hostel Name *</Text>
                  <TextInput
                    value={title}
                    onChangeText={setTitle}
                    placeholder="e.g. Sai Krupa Boys PG"
                    placeholderTextColor={COLORS.neutral[400]}
                    className="bg-neutral-50 border border-neutral-200 rounded-2xl px-4 py-3 mb-4 font-bold text-neutral-900"
                  />

                  <View className="bg-primary-50 border border-primary-100 rounded-2xl p-3.5 flex-row items-start gap-2.5 mb-4">
                    <Lightbulb size={16} color={COLORS.primary[700]} />
                    <Text className="text-xs text-primary-900 flex-1 leading-4">
                      This is the name residents see in your listing. Use the name printed on your board so prospects recognise it.
                    </Text>
                  </View>

                  <Text className="text-xs font-bold text-neutral-600 mb-2">Residents Allowed</Text>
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

                  <View className="flex-row items-center justify-between pt-3 border-t border-neutral-100">
                    <View className="flex-1 pr-3">
                      <Text className="text-sm font-bold text-neutral-900">Show PG in Marketplace</Text>
                      <Text className="text-xs text-neutral-500 mt-0.5">Residents can find and enquire about your PG</Text>
                    </View>
                    <Switch
                      value={isActive}
                      onValueChange={setIsActive}
                      trackColor={{ false: COLORS.neutral[200], true: COLORS.primary[500] }}
                    />
                  </View>
                </View>
              </View>
            )}

            {step === 2 && (
              <View>
                <View className="flex-row items-center gap-3 mb-4">
                  <View className="w-12 h-12 rounded-2xl bg-primary-50 border border-primary-100 items-center justify-center">
                    <MapPin size={22} color={COLORS.primary[600]} />
                  </View>
                  <View className="flex-1">
                    <Text className="text-lg font-black text-neutral-900">Location Details</Text>
                    <Text className="text-xs text-neutral-500">Help residents find your PG or hostel easily</Text>
                  </View>
                </View>

                <View className="bg-white rounded-3xl p-5 border border-neutral-200/80 mb-4" style={SHADOWS.card}>
                  <Text className="text-xs font-bold text-neutral-600 mb-1.5">Full Address *</Text>
                  <TextInput
                    value={address}
                    onChangeText={setAddress}
                    multiline
                    placeholder="House/Plot No, Street, Sector..."
                    placeholderTextColor={COLORS.neutral[400]}
                    className="bg-neutral-50 border border-neutral-200 rounded-2xl px-4 py-3 mb-4 font-medium text-neutral-900 min-h-[88px]"
                  />

                  <Text className="text-xs font-bold text-neutral-600 mb-1.5">Nearby Landmark</Text>
                  <TextInput
                    value={landmark}
                    onChangeText={setLandmark}
                    placeholder="Near Metro Station / College Gate"
                    placeholderTextColor={COLORS.neutral[400]}
                    className="bg-neutral-50 border border-neutral-200 rounded-2xl px-4 py-3 mb-4 font-medium text-neutral-900"
                  />

                  <Text className="text-xs font-bold text-neutral-600 mb-1.5">Description</Text>
                  <TextInput
                    value={description}
                    onChangeText={setDescription}
                    multiline
                    placeholder="Highlight atmosphere, security, timings, and connectivity..."
                    placeholderTextColor={COLORS.neutral[400]}
                    className="bg-neutral-50 border border-neutral-200 rounded-2xl px-4 py-3 font-medium text-neutral-900 min-h-[90px]"
                  />
                </View>
              </View>
            )}

            {step === 3 && (
              <View>
                <View className="flex-row items-center gap-3 mb-4">
                  <View className="w-12 h-12 rounded-2xl bg-primary-50 border border-primary-100 items-center justify-center">
                    <Star size={22} color={COLORS.primary[600]} />
                  </View>
                  <View className="flex-1">
                    <Text className="text-lg font-black text-neutral-900">Amenities & Services</Text>
                    <Text className="text-xs text-neutral-500">What does your PG include for residents?</Text>
                  </View>
                </View>

                <View className="bg-white rounded-3xl p-5 border border-neutral-200/80 mb-4" style={SHADOWS.card}>
                  <View className="flex-row items-center justify-between mb-4">
                    <Text className="text-xs text-neutral-500">PG Services &amp; Amenities</Text>
                    <View className="bg-primary-50 border border-primary-200 px-2.5 py-1 rounded-full">
                      <Text className="text-[11px] font-bold text-primary-700">
                        {facilityCount + selectedAmenities.length} active
                      </Text>
                    </View>
                  </View>

                  <View className="flex-row flex-wrap justify-between mb-3">
                    {[
                      { label: 'Food Included', val: foodIncluded, set: setFoodIncluded, icon: <UtensilsCrossed size={16} color={foodIncluded ? COLORS.primary[600] : COLORS.neutral[400]} /> },
                      { label: 'Laundry', val: laundryService, set: setLaundryService, icon: <Shirt size={16} color={laundryService ? COLORS.primary[600] : COLORS.neutral[400]} /> },
                      { label: 'Room Cleaning', val: roomCleaning, set: setRoomCleaning, icon: <Sparkles size={16} color={roomCleaning ? COLORS.primary[600] : COLORS.neutral[400]} /> },
                      { label: 'Parking', val: parking, set: setParking, icon: <Car size={16} color={parking ? COLORS.primary[600] : COLORS.neutral[400]} /> },
                    ].map((item) => (
                      <TouchableOpacity
                        key={item.label}
                        onPress={() => item.set(!item.val)}
                        className={`w-[48%] p-3.5 rounded-2xl border-2 mb-3 flex-row items-center justify-between ${
                          item.val ? 'bg-primary-50/40 border-primary-600' : 'bg-neutral-50 border-neutral-200'
                        }`}
                      >
                        <View className="flex-row items-center gap-2 flex-1 pr-1">
                          {item.icon}
                          <Text className={`text-xs font-bold ${item.val ? 'text-neutral-900' : 'text-neutral-500'}`} numberOfLines={1}>
                            {item.label}
                          </Text>
                        </View>
                        <View
                          className={`w-5 h-5 rounded-full items-center justify-center border ${
                            item.val ? 'bg-primary-600 border-primary-600' : 'bg-white border-neutral-300'
                          }`}
                        >
                          {item.val && <Check size={11} color="#fff" />}
                        </View>
                      </TouchableOpacity>
                    ))}
                  </View>

                  <Text className="text-xs font-bold text-neutral-600 mb-2">Room &amp; Building Amenities</Text>
                  <View className="flex-row flex-wrap justify-between mb-3">
                    {AMENITY_SLUGS.map((am) => {
                      const active = selectedAmenities.includes(am.slug);
                      return (
                        <TouchableOpacity
                          key={am.slug}
                          onPress={() =>
                            setSelectedAmenities((prev) =>
                              prev.includes(am.slug) ? prev.filter((s) => s !== am.slug) : [...prev, am.slug]
                            )
                          }
                          className={`w-[48%] p-3 rounded-2xl border-2 mb-2.5 flex-row items-center justify-between ${
                            active ? 'bg-primary-50/40 border-primary-600' : 'bg-neutral-50 border-neutral-200'
                          }`}
                        >
                          <Text className={`text-xs font-bold ${active ? 'text-neutral-900' : 'text-neutral-500'}`}>
                            {am.label}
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

                  <View className="pt-3 border-t border-neutral-100">
                    <View className="flex-row items-center justify-between py-2">
                      <Text className="text-xs font-bold text-neutral-800">Notice Period Required</Text>
                      <Switch
                        value={noticePeriod}
                        onValueChange={setNoticePeriod}
                        trackColor={{ false: COLORS.neutral[200], true: COLORS.primary[500] }}
                      />
                    </View>
                    {noticePeriod && (
                      <TextInput
                        value={noticePeriodDays}
                        onChangeText={setNoticePeriodDays}
                        keyboardType="numeric"
                        placeholder="Notice days (e.g. 30)"
                        className="bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 py-2.5 mb-2 text-xs font-bold text-neutral-900"
                      />
                    )}
                    <View className="flex-row items-center justify-between py-2">
                      <Text className="text-xs font-bold text-neutral-800">Gate Closing Curfew</Text>
                      <Switch
                        value={gateClosingTime}
                        onValueChange={setGateClosingTime}
                        trackColor={{ false: COLORS.neutral[200], true: COLORS.primary[500] }}
                      />
                    </View>
                    {gateClosingTime && (
                      <TextInput
                        value={curfewTime}
                        onChangeText={setCurfewTime}
                        placeholder="Curfew time (e.g. 10:30 PM)"
                        className="bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 py-2.5 text-xs font-bold text-neutral-900"
                      />
                    )}
                  </View>
                </View>
              </View>
            )}

            {step === 4 && (
              <View>
                <View className="flex-row items-center gap-3 mb-4">
                  <View className="w-12 h-12 rounded-2xl bg-primary-50 border border-primary-100 items-center justify-center">
                    <IndianRupee size={22} color={COLORS.primary[600]} />
                  </View>
                  <View className="flex-1">
                    <Text className="text-lg font-black text-neutral-900">Pricing & Deposit</Text>
                    <Text className="text-xs text-neutral-500">Set monthly rent range and security deposit</Text>
                  </View>
                </View>

                <View className="bg-white rounded-3xl p-5 border border-neutral-200/80 mb-4" style={SHADOWS.card}>
                  <View className="flex-row gap-3 mb-4">
                    <View className="flex-1">
                      <Text className="text-xs font-bold text-neutral-600 mb-1.5">Min Rent (₹/mo) *</Text>
                      <TextInput
                        value={priceMin}
                        onChangeText={setPriceMin}
                        keyboardType="numeric"
                        className="bg-neutral-50 border border-neutral-200 rounded-2xl px-4 py-3 font-bold text-neutral-900"
                      />
                    </View>
                    <View className="flex-1">
                      <Text className="text-xs font-bold text-neutral-600 mb-1.5">Max Rent (₹/mo)</Text>
                      <TextInput
                        value={priceMax}
                        onChangeText={setPriceMax}
                        keyboardType="numeric"
                        className="bg-neutral-50 border border-neutral-200 rounded-2xl px-4 py-3 font-bold text-neutral-900"
                      />
                    </View>
                  </View>

                  <Text className="text-xs font-bold text-neutral-600 mb-1.5">Security Deposit (₹)</Text>
                  <TextInput
                    value={securityDeposit}
                    onChangeText={setSecurityDeposit}
                    keyboardType="numeric"
                    className="bg-neutral-50 border border-neutral-200 rounded-2xl px-4 py-3 mb-4 font-bold text-neutral-900"
                  />

                  <View className="flex-row gap-3 mb-2">
                    <View className="flex-1">
                      <Text className="text-xs font-bold text-neutral-600 mb-1.5">Electricity (₹/mo)</Text>
                      <TextInput
                        value={electricityCharge}
                        onChangeText={setElectricityCharge}
                        keyboardType="numeric"
                        placeholder="0"
                        className="bg-neutral-50 border border-neutral-200 rounded-2xl px-3.5 py-3 font-bold text-neutral-900"
                      />
                    </View>
                    <View className="flex-1">
                      <Text className="text-xs font-bold text-neutral-600 mb-1.5">Maintenance (₹)</Text>
                      <TextInput
                        value={maintenanceCharge}
                        onChangeText={setMaintenanceCharge}
                        keyboardType="numeric"
                        placeholder="0"
                        className="bg-neutral-50 border border-neutral-200 rounded-2xl px-3.5 py-3 font-bold text-neutral-900"
                      />
                    </View>
                    <View className="flex-1">
                      <Text className="text-xs font-bold text-neutral-600 mb-1.5">Food Charge (₹)</Text>
                      <TextInput
                        value={foodCharge}
                        onChangeText={setFoodCharge}
                        keyboardType="numeric"
                        placeholder="0"
                        className="bg-neutral-50 border border-neutral-200 rounded-2xl px-3.5 py-3 font-bold text-neutral-900"
                      />
                    </View>
                  </View>

                  <TouchableOpacity
                    onPress={() => router.push(`/(owner)/manage/${id}/rooms` as any)}
                    className="mt-4 bg-primary-50 border border-primary-200 rounded-2xl p-3.5 flex-row items-center justify-between"
                  >
                    <Text className="text-xs font-bold text-primary-800">Configure individual Room Types & Beds</Text>
                    <ArrowRight size={15} color={COLORS.primary[700]} />
                  </TouchableOpacity>
                </View>
              </View>
            )}

            {step === 5 && (
              <View>
                <View className="flex-row items-center gap-3 mb-4">
                  <View className="w-12 h-12 rounded-2xl bg-primary-50 border border-primary-100 items-center justify-center">
                    <Camera size={22} color={COLORS.primary[600]} />
                  </View>
                  <View className="flex-1">
                    <Text className="text-lg font-black text-neutral-900">PG Photos</Text>
                    <Text className="text-xs text-neutral-500">Upload up to 10 bright photos of your PG</Text>
                  </View>
                </View>

                <View className="bg-primary-50 border border-primary-100 rounded-2xl p-3.5 flex-row items-start gap-2.5 mb-4">
                  <Lightbulb size={16} color={COLORS.primary[700]} />
                  <Text className="text-xs text-primary-900 flex-1 leading-4">
                    Residents see these photos when viewing your PG. Bright photos of rooms, common areas and entrance work best.
                  </Text>
                </View>

                <View className="bg-white rounded-3xl p-5 border border-neutral-200/80 mb-4" style={SHADOWS.card}>
                  {photos.length === 0 ? (
                    <View className="items-center py-6">
                      <View className="w-16 h-16 rounded-full bg-primary-50 items-center justify-center mb-3">
                        <Camera size={28} color={COLORS.primary[600]} />
                      </View>
                      <Text className="text-base font-black text-neutral-900">No photos yet</Text>
                      <Text className="text-xs text-neutral-500 mt-1 text-center">
                        A listing with photos gets far more inquiries.
                      </Text>
                    </View>
                  ) : (
                    <View className="flex-row flex-wrap gap-3 mb-4">
                      {photos.map((p, idx) => (
                        <View key={p.publicId || idx} className="w-24 h-24 rounded-2xl overflow-hidden relative border border-neutral-200">
                          <Image source={{ uri: resolveImageUrl(p.url) }} className="w-full h-full" resizeMode="cover" />
                          <TouchableOpacity
                            onPress={() => setPhotos((prev) => prev.filter((_, i) => i !== idx))}
                            className="absolute top-1 right-1 w-6 h-6 rounded-full bg-black/70 items-center justify-center"
                          >
                            <X size={13} color="#fff" />
                          </TouchableOpacity>
                        </View>
                      ))}
                    </View>
                  )}

                  <TouchableOpacity
                    onPress={handlePickPhoto}
                    disabled={uploadingPhoto}
                    className="border border-primary-300 bg-primary-50/40 rounded-2xl py-3.5 flex-row items-center justify-center gap-2"
                  >
                    {uploadingPhoto ? (
                      <ActivityIndicator size="small" color={COLORS.primary[600]} />
                    ) : (
                      <>
                        <Camera size={18} color={COLORS.primary[600]} />
                        <Text className="text-primary-700 font-bold text-sm">
                          Add Photos ({10 - photos.length} remaining)
                        </Text>
                      </>
                    )}
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </ScrollView>

          {/* Sticky Bottom Navigation matching Screenshots 15-23 */}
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

            {step < STEPS.length ? (
              <TouchableOpacity
                onPress={() => setStep(step + 1)}
                className="flex-1 bg-primary-600 py-3.5 rounded-2xl flex-row items-center justify-center gap-2"
              >
                <Text className="text-white font-bold text-sm">Next: {STEPS[step].label}</Text>
                <ArrowRight size={16} color="#fff" />
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                onPress={handleSave}
                disabled={saving}
                className={`flex-1 py-3.5 rounded-2xl flex-row items-center justify-center gap-2 ${saving ? 'bg-neutral-400' : 'bg-primary-600'}`}
              >
                <ShieldCheck size={16} color="#fff" />
                <Text className="text-white font-bold text-sm">{saving ? 'Saving...' : 'Save PG Profile'}</Text>
              </TouchableOpacity>
            )}
          </View>
        </>
      )}
    </SafeAreaView>
  );
}
