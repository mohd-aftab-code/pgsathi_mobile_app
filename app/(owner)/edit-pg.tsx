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
  KeyboardAvoidingView,
  Platform,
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
  CheckCircle2,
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
import { geocodeListingAddress, lookupPincode, updateListing, uploadPgPhoto } from '../../src/services/ownerService';
import { extractErrorMessage, resolveImageUrl } from '../../src/services/api';
import { ScreenHeader, SearchablePickerField } from '../../src/components';
import { STATE_NAMES, districtsOf } from '../../src/data/indiaLocations';
import {
  LISTING_ROOM_TYPES,
  PG_AMENITIES_LIST,
  PREFERRED_GUEST_OPTIONS,
  ROOM_AMENITIES_LIST,
} from '../../src/data/listingConstants';
import { COLORS, SHADOWS } from '../../src/theme/tokens';

const STEPS = [
  { id: 1, key: 'Basics', label: 'Basics' },
  { id: 2, key: 'Location', label: 'Location' },
  { id: 3, key: 'Facilities', label: 'Rules & Amenities' },
  { id: 4, key: 'Pricing', label: 'Rent & Charges' },
  { id: 5, key: 'Photos', label: 'Photos' },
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
  const [description, setDescription] = useState('');
  const [genderAllowed, setGenderAllowed] = useState<'BOYS' | 'GIRLS' | 'COED'>('BOYS');
  const [roomTypes, setRoomTypes] = useState<string[]>(['SINGLE_ROOM']);
  const [preferredGuest, setPreferredGuest] = useState('Both');
  const [isActive, setIsActive] = useState(true);

  const [stateName, setStateName] = useState('');
  const [cityName, setCityName] = useState('');
  const [pincode, setPincode] = useState('');
  const [areaLocality, setAreaLocality] = useState('');
  const [localityId, setLocalityId] = useState('');
  const [address, setAddress] = useState('');
  const [landmark, setLandmark] = useState('');
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [pinLoading, setPinLoading] = useState(false);
  const [areas, setAreas] = useState<Array<{ id: number | null; name: string }>>([]);
  const [geoLoading, setGeoLoading] = useState(false);

  const [foodIncluded, setFoodIncluded] = useState(false);
  const [laundryService, setLaundryService] = useState(false);
  const [roomCleaning, setRoomCleaning] = useState(false);
  const [parking, setParking] = useState(false);
  const [rentLockIn, setRentLockIn] = useState(false);
  const [noGuardiansStay, setNoGuardiansStay] = useState(false);
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);
  const [noticePeriod, setNoticePeriod] = useState(false);
  const [noticePeriodDays, setNoticePeriodDays] = useState('30');
  const [gateClosingTime, setGateClosingTime] = useState(false);
  const [curfewTime, setCurfewTime] = useState('10:30 PM');

  const [priceMin, setPriceMin] = useState('');
  const [priceMax, setPriceMax] = useState('');
  const [securityDeposit, setSecurityDeposit] = useState('');
  const [electricityCharge, setElectricityCharge] = useState('');
  const [maintenanceCharge, setMaintenanceCharge] = useState('');
  const [foodCharge, setFoodCharge] = useState('');
  const [setupFee, setSetupFee] = useState('');

  const [photos, setPhotos] = useState<Array<{ url: string; publicId?: string }>>([]);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!pg) return;
    setTitle(pg.title || '');
    setDescription(pg.description || '');
    setGenderAllowed(pg.genderAllowed || 'BOYS');
    setRoomTypes(Array.isArray(pg.roomTypes) && pg.roomTypes.length > 0 ? pg.roomTypes : ['SINGLE_ROOM']);
    setPreferredGuest(pg.preferredGuest || 'Both');
    setIsActive(Boolean(pg.isActive));

    setStateName(pg.city?.state || '');
    setCityName(pg.city?.name || '');
    setPincode(pg.pincode || '');
    setAreaLocality(pg.areaLocality || pg.locality?.name || '');
    setLocalityId(pg.localityId ? String(pg.localityId) : '');
    setAddress(pg.address || '');
    setLandmark(pg.landmark || '');
    setLatitude(pg.latitude ? Number(pg.latitude) : null);
    setLongitude(pg.longitude ? Number(pg.longitude) : null);

    setFoodIncluded(Boolean(pg.foodIncluded));
    setLaundryService(Boolean(pg.laundryService));
    setRoomCleaning(Boolean(pg.roomCleaning));
    setParking(Boolean(pg.parking));
    setRentLockIn(Boolean(pg.rentLockIn));
    setNoGuardiansStay(Boolean(pg.noGuardiansStay));
    setSelectedAmenities(
      Array.isArray(pg.amenities)
        ? pg.amenities.map((a: any) => a.amenity?.slug || a.slug).filter(Boolean)
        : []
    );
    setNoticePeriod(Boolean(pg.noticePeriod));
    setNoticePeriodDays(pg.noticePeriodDays ? String(pg.noticePeriodDays) : '30');
    setGateClosingTime(Boolean(pg.gateClosingTime));
    setCurfewTime(pg.curfewTime || '10:30 PM');

    setPriceMin(String(pg.priceMin || ''));
    setPriceMax(String(pg.priceMax || pg.priceMin || ''));
    setSecurityDeposit(String(pg.securityDeposit || '0'));
    setElectricityCharge(pg.electricityCharge ? String(pg.electricityCharge) : '');
    setMaintenanceCharge(pg.maintenanceCharge ? String(pg.maintenanceCharge) : '');
    setFoodCharge(pg.foodCharge ? String(pg.foodCharge) : '');
    setSetupFee(pg.setupFee ? String(pg.setupFee) : '');

    setPhotos(
      Array.isArray(pg.photos)
        ? pg.photos.map((p: any) => ({ url: p.url, publicId: p.publicId }))
        : []
    );
  }, [pg]);

  const handlePincodeChange = async (val: string) => {
    const clean = val.replace(/\D/g, '').slice(0, 6);
    setPincode(clean);
    if (clean.length < 6) {
      setAreas([]);
      return;
    }
    setPinLoading(true);
    try {
      const res = await lookupPincode(clean);
      if (res?.success) {
        setAreas(Array.isArray(res.areas) ? res.areas : []);
        if (!stateName && res.stateName) setStateName(res.stateName);
        if (!cityName && res.cityName) setCityName(res.cityName);
        if (res.latitude && res.longitude && (!latitude || !longitude)) {
          setLatitude(res.latitude);
          setLongitude(res.longitude);
        }
      }
    } catch {
      setAreas([]);
    } finally {
      setPinLoading(false);
    }
  };

  const handleDetectCoordinates = async () => {
    if (!cityName.trim() && pincode.length !== 6) {
      return Alert.alert('Location Needed', 'Enter City or 6-digit PIN first.');
    }
    setGeoLoading(true);
    try {
      const res = await geocodeListingAddress({
        address,
        area: areaLocality,
        city: cityName,
        state: stateName,
        pincode,
      });
      if (res?.success && res.latitude && res.longitude) {
        setLatitude(res.latitude);
        setLongitude(res.longitude);
        Alert.alert('Coordinates Updated', res.label || 'Map pin coordinates updated.');
      } else {
        Alert.alert('Note', res?.message || 'Could not refine coordinates.');
      }
    } catch {
      Alert.alert('Error', 'Network error while detecting coordinates.');
    } finally {
      setGeoLoading(false);
    }
  };

  const toggleRoomType = (val: string) => {
    setRoomTypes((prev) => {
      if (prev.includes(val)) {
        return prev.length > 1 ? prev.filter((x) => x !== val) : prev;
      }
      return [...prev, val];
    });
  };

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
        description: description.trim(),
        genderAllowed,
        roomTypes,
        preferredGuest,
        isActive,
        stateName: stateName.trim() || undefined,
        cityName: cityName.trim() || undefined,
        pincode: pincode.trim() || undefined,
        localityId: localityId ? parseInt(localityId, 10) : null,
        areaLocality: areaLocality.trim() || null,
        address: address.trim(),
        landmark: landmark.trim() || null,
        latitude,
        longitude,
        priceMin: parseInt(priceMin, 10) || 0,
        priceMax: parseInt(priceMax || priceMin, 10) || 0,
        securityDeposit: parseInt(securityDeposit || '0', 10) || 0,
        electricityCharge: electricityCharge ? parseInt(electricityCharge, 10) : null,
        maintenanceCharge: maintenanceCharge ? parseInt(maintenanceCharge, 10) : null,
        foodCharge: foodCharge ? parseInt(foodCharge, 10) : null,
        setupFee: setupFee ? parseInt(setupFee, 10) : null,
        foodIncluded,
        laundryService,
        roomCleaning,
        parking,
        rentLockIn,
        noGuardiansStay,
        amenities: selectedAmenities,
        noticePeriod,
        noticePeriodDays: noticePeriod && noticePeriodDays ? parseInt(noticePeriodDays, 10) : null,
        gateClosingTime,
        curfewTime: gateClosingTime ? curfewTime.trim() || null : null,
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
  const districts = districtsOf(stateName);
  const allAmenitiesList = [...PG_AMENITIES_LIST, ...ROOM_AMENITIES_LIST];

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top', 'bottom']}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} className="flex-1">
        <ScreenHeader
          title="Edit PG Profile"
          subtitle={`Step ${step} of ${STEPS.length} • ${activeStepMeta.label}`}
          onBack={() => (step > 1 ? setStep(step - 1) : router.back())}
        />

        <View className="bg-white border-b border-neutral-200 pb-2.5">
          <View className="h-1 bg-neutral-100 w-full mb-2.5">
            <View className="h-full bg-primary-600" style={{ width: `${(step / STEPS.length) * 100}%` }} />
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 14 }}>
            {STEPS.map((s) => {
              const active = step === s.id;
              const completed = s.id < step;
              return (
                <TouchableOpacity
                  key={s.id}
                  onPress={() => setStep(s.id)}
                  className={`mr-2 px-3 py-1.5 rounded-full flex-row items-center gap-1.5 border ${
                    active
                      ? 'bg-primary-600 border-primary-600'
                      : completed
                      ? 'bg-primary-50 border-primary-200'
                      : 'bg-neutral-50 border-neutral-200'
                  }`}
                >
                  {completed && <Check size={12} color={COLORS.primary[700]} />}
                  <Text
                    className={`text-[11px] font-bold ${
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
            <ScrollView className="flex-1 px-4 pt-3.5" contentContainerStyle={{ paddingBottom: 32 }} showsVerticalScrollIndicator={false}>
              {step === 1 && (
                <View className="bg-white rounded-2xl p-4 border border-neutral-200/80 mb-4" style={SHADOWS.card}>
                  <Text className="text-sm font-black text-neutral-900 mb-3">Basic Information</Text>

                  <Text className="text-[11px] font-bold text-neutral-600 mb-1">PG / Hostel Name *</Text>
                  <TextInput
                    value={title}
                    onChangeText={setTitle}
                    placeholder="e.g. Sai Krupa Boys PG"
                    placeholderTextColor={COLORS.neutral[400]}
                    className="bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 h-11 mb-3 font-bold text-neutral-900"
                  />

                  <Text className="text-[11px] font-bold text-neutral-600 mb-1">Description</Text>
                  <TextInput
                    value={description}
                    onChangeText={setDescription}
                    multiline
                    placeholder="Highlight atmosphere, food, security & connectivity..."
                    placeholderTextColor={COLORS.neutral[400]}
                    className="bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 py-2.5 min-h-[76px] mb-3.5 text-sm text-neutral-900"
                  />

                  <Text className="text-[11px] font-bold text-neutral-600 mb-1.5">Residents Allowed</Text>
                  <View className="flex-row gap-2 mb-3.5">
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

                  <Text className="text-[11px] font-bold text-neutral-600 mb-1.5">Room Sharing Types</Text>
                  <View className="flex-row flex-wrap justify-between mb-3">
                    {LISTING_ROOM_TYPES.map((rt) => {
                      const active = roomTypes.includes(rt.id);
                      return (
                        <TouchableOpacity
                          key={rt.id}
                          onPress={() => toggleRoomType(rt.id)}
                          className={`w-[48.8%] px-3 py-2 rounded-xl border mb-2 flex-row items-center justify-between ${
                            active ? 'bg-primary-50 border-primary-600' : 'bg-neutral-50 border-neutral-200'
                          }`}
                        >
                          <Text className={`text-xs font-bold ${active ? 'text-primary-800' : 'text-neutral-700'}`}>
                            {rt.label}
                          </Text>
                          {active && <CheckCircle2 size={13} color={COLORS.primary[600]} />}
                        </TouchableOpacity>
                      );
                    })}
                  </View>

                  <View className="flex-row items-center justify-between pt-3 border-t border-neutral-100">
                    <View className="flex-1 pr-3">
                      <Text className="text-xs font-bold text-neutral-900">Show PG in Marketplace</Text>
                      <Text className="text-[11px] text-neutral-500 mt-0.5">Residents can search &amp; enquire</Text>
                    </View>
                    <Switch
                      value={isActive}
                      onValueChange={setIsActive}
                      trackColor={{ false: COLORS.neutral[200], true: COLORS.primary[500] }}
                    />
                  </View>
                </View>
              )}

              {step === 2 && (
                <View className="bg-white rounded-2xl p-4 border border-neutral-200/80 mb-4" style={SHADOWS.card}>
                  <Text className="text-sm font-black text-neutral-900 mb-3">Location Details</Text>

                  <View className="mb-3">
                    <SearchablePickerField
                      label="State"
                      value={stateName}
                      options={STATE_NAMES}
                      placeholder="Select State"
                      onSelect={(v) => {
                        setStateName(v);
                        setCityName('');
                      }}
                    />
                  </View>

                  <View className="mb-3">
                    <SearchablePickerField
                      label="City / District"
                      value={cityName}
                      options={districts}
                      disabled={!stateName}
                      disabledText="Select State first..."
                      placeholder="Select City"
                      onSelect={(v) => setCityName(v)}
                    />
                  </View>

                  <Text className="text-[11px] font-bold text-neutral-600 mb-1">PIN Code</Text>
                  <View className="flex-row items-center bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 h-11 mb-3">
                    <MapPin size={14} color={COLORS.neutral[400]} />
                    <TextInput
                      value={pincode}
                      onChangeText={handlePincodeChange}
                      keyboardType="numeric"
                      maxLength={6}
                      placeholder="6-digit PIN"
                      className="flex-1 ml-2 text-sm font-bold text-neutral-900 tracking-widest"
                    />
                    {pinLoading && <ActivityIndicator size="small" color={COLORS.primary[600]} />}
                  </View>

                  <Text className="text-[11px] font-bold text-neutral-600 mb-1">Area / Mohalla</Text>
                  <TextInput
                    value={areaLocality}
                    onChangeText={(v) => {
                      setAreaLocality(v);
                      setLocalityId('');
                    }}
                    placeholder="Area or Locality"
                    className="bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 h-11 mb-2 text-sm font-semibold text-neutral-900"
                  />
                  {areas.length > 0 && (
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-3">
                      {areas.slice(0, 10).map((a) => (
                        <TouchableOpacity
                          key={`${a.id || 'po'}-${a.name}`}
                          onPress={() => {
                            setAreaLocality(a.name);
                            setLocalityId(a.id ? String(a.id) : '');
                          }}
                          className={`mr-1.5 px-3 py-1 rounded-full border ${
                            areaLocality === a.name ? 'bg-primary-600 border-primary-600' : 'bg-neutral-50 border-neutral-200'
                          }`}
                        >
                          <Text className={`text-[11px] font-bold ${areaLocality === a.name ? 'text-white' : 'text-neutral-700'}`}>
                            {a.name}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </ScrollView>
                  )}

                  <Text className="text-[11px] font-bold text-neutral-600 mb-1">Full Address</Text>
                  <TextInput
                    value={address}
                    onChangeText={setAddress}
                    multiline
                    placeholder="House/Plot No, Street, Sector..."
                    className="bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 py-2.5 mb-3 text-sm text-neutral-900 min-h-[72px]"
                  />

                  <Text className="text-[11px] font-bold text-neutral-600 mb-1">Nearby Landmark</Text>
                  <TextInput
                    value={landmark}
                    onChangeText={setLandmark}
                    placeholder="Near Metro Station / College Gate"
                    className="bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 h-11 mb-3 text-sm text-neutral-900"
                  />

                  <View className="bg-primary-50 border border-primary-100 rounded-xl p-3 flex-row items-center justify-between gap-2">
                    <View className="flex-1">
                      <Text className="text-xs font-black text-primary-900">
                        {latitude && longitude ? 'Coordinates Saved' : 'Coordinates Not Set'}
                      </Text>
                      <Text className="text-[11px] text-primary-700 mt-0.5">
                        {latitude && longitude
                          ? `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`
                          : 'Tap Detect to sync map location'}
                      </Text>
                    </View>
                    <TouchableOpacity
                      onPress={handleDetectCoordinates}
                      disabled={geoLoading}
                      className="bg-primary-600 px-3 py-2 rounded-lg"
                    >
                      <Text className="text-white text-[11px] font-bold">
                        {geoLoading ? 'Pinning...' : 'Refresh Pin'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}

              {step === 3 && (
                <View className="bg-white rounded-2xl p-4 border border-neutral-200/80 mb-4" style={SHADOWS.card}>
                  <Text className="text-sm font-black text-neutral-900 mb-3">Services, Rules &amp; Amenities</Text>

                  <View className="flex-row flex-wrap justify-between mb-3">
                    {[
                      { label: 'Food Included', val: foodIncluded, set: setFoodIncluded, icon: <UtensilsCrossed size={15} color={foodIncluded ? COLORS.primary[600] : COLORS.neutral[400]} /> },
                      { label: 'Laundry', val: laundryService, set: setLaundryService, icon: <Shirt size={15} color={laundryService ? COLORS.primary[600] : COLORS.neutral[400]} /> },
                      { label: 'Room Cleaning', val: roomCleaning, set: setRoomCleaning, icon: <Sparkles size={15} color={roomCleaning ? COLORS.primary[600] : COLORS.neutral[400]} /> },
                      { label: 'Parking', val: parking, set: setParking, icon: <Car size={15} color={parking ? COLORS.primary[600] : COLORS.neutral[400]} /> },
                    ].map((item) => (
                      <TouchableOpacity
                        key={item.label}
                        onPress={() => item.set(!item.val)}
                        className={`w-[48.8%] p-3 rounded-xl border mb-2 flex-row items-center justify-between ${
                          item.val ? 'bg-primary-50 border-primary-600' : 'bg-neutral-50 border-neutral-200'
                        }`}
                      >
                        <View className="flex-row items-center gap-1.5 flex-1 pr-1">
                          {item.icon}
                          <Text className={`text-xs font-bold ${item.val ? 'text-neutral-900' : 'text-neutral-500'}`} numberOfLines={1}>
                            {item.label}
                          </Text>
                        </View>
                        {item.val && <Check size={13} color={COLORS.primary[600]} />}
                      </TouchableOpacity>
                    ))}
                  </View>

                  <Text className="text-[11px] font-bold text-neutral-600 mb-1.5">Preferred Residents</Text>
                  <View className="flex-row gap-2 mb-3.5">
                    {PREFERRED_GUEST_OPTIONS.map((opt) => (
                      <TouchableOpacity
                        key={opt.value}
                        onPress={() => setPreferredGuest(opt.value)}
                        className={`flex-1 py-2 rounded-xl border items-center ${
                          preferredGuest === opt.value ? 'bg-primary-600 border-primary-600' : 'bg-neutral-50 border-neutral-200'
                        }`}
                      >
                        <Text className={`text-[11px] font-bold ${preferredGuest === opt.value ? 'text-white' : 'text-neutral-700'}`}>
                          {opt.label}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>

                  <View className="flex-row gap-2 mb-3.5">
                    {[
                      { label: 'Rent Lock-in', val: rentLockIn, toggle: () => setRentLockIn(!rentLockIn) },
                      { label: 'No Guardians Stay', val: noGuardiansStay, toggle: () => setNoGuardiansStay(!noGuardiansStay) },
                    ].map((rule) => (
                      <TouchableOpacity
                        key={rule.label}
                        onPress={rule.toggle}
                        className={`flex-1 py-2.5 px-3 rounded-xl border flex-row items-center justify-center gap-1.5 ${
                          rule.val ? 'bg-primary-50 border-primary-600' : 'bg-neutral-50 border-neutral-200'
                        }`}
                      >
                        {rule.val && <CheckCircle2 size={13} color={COLORS.primary[600]} />}
                        <Text className={`text-xs font-bold ${rule.val ? 'text-primary-800' : 'text-neutral-600'}`}>
                          {rule.label}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>

                  <Text className="text-[11px] font-bold text-neutral-600 mb-1.5">PG &amp; Room Amenities</Text>
                  <View className="flex-row flex-wrap justify-between mb-3">
                    {allAmenitiesList.map((am) => {
                      const active = selectedAmenities.includes(am.id);
                      return (
                        <TouchableOpacity
                          key={am.id}
                          onPress={() =>
                            setSelectedAmenities((prev) =>
                              prev.includes(am.id) ? prev.filter((s) => s !== am.id) : [...prev, am.id]
                            )
                          }
                          className={`w-[48.8%] px-3 py-2 rounded-xl border mb-2 flex-row items-center justify-between ${
                            active ? 'bg-primary-50 border-primary-600' : 'bg-neutral-50 border-neutral-200'
                          }`}
                        >
                          <Text className={`text-xs font-bold flex-1 pr-1 ${active ? 'text-primary-800' : 'text-neutral-600'}`} numberOfLines={1}>
                            {am.label}
                          </Text>
                          {active && <Check size={12} color={COLORS.primary[600]} />}
                        </TouchableOpacity>
                      );
                    })}
                  </View>

                  <View className="pt-2.5 border-t border-neutral-100">
                    <View className="flex-row items-center justify-between py-1.5">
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
                        className="bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 py-2 mb-2 text-xs font-bold text-neutral-900"
                      />
                    )}
                    <View className="flex-row items-center justify-between py-1.5">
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
                        className="bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 py-2 text-xs font-bold text-neutral-900"
                      />
                    )}
                  </View>
                </View>
              )}

              {step === 4 && (
                <View className="bg-white rounded-2xl p-4 border border-neutral-200/80 mb-4" style={SHADOWS.card}>
                  <Text className="text-sm font-black text-neutral-900 mb-3">Pricing &amp; Additional Charges</Text>

                  <View className="flex-row gap-2.5 mb-3">
                    <View className="flex-1">
                      <Text className="text-[11px] font-bold text-neutral-600 mb-1">Min Rent (₹/mo) *</Text>
                      <TextInput
                        value={priceMin}
                        onChangeText={setPriceMin}
                        keyboardType="numeric"
                        className="bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 h-11 font-bold text-neutral-900"
                      />
                    </View>
                    <View className="flex-1">
                      <Text className="text-[11px] font-bold text-neutral-600 mb-1">Max Rent (₹/mo)</Text>
                      <TextInput
                        value={priceMax}
                        onChangeText={setPriceMax}
                        keyboardType="numeric"
                        className="bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 h-11 font-bold text-neutral-900"
                      />
                    </View>
                  </View>

                  <Text className="text-[11px] font-bold text-neutral-600 mb-1">Security Deposit (₹)</Text>
                  <TextInput
                    value={securityDeposit}
                    onChangeText={setSecurityDeposit}
                    keyboardType="numeric"
                    className="bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 h-11 mb-3 font-bold text-neutral-900"
                  />

                  <View className="flex-row gap-2.5 mb-2.5">
                    <View className="flex-1">
                      <Text className="text-[11px] font-bold text-neutral-600 mb-1">Electricity (₹/mo)</Text>
                      <TextInput
                        value={electricityCharge}
                        onChangeText={setElectricityCharge}
                        keyboardType="numeric"
                        placeholder="0"
                        className="bg-neutral-50 border border-neutral-200 rounded-xl px-3 h-10 font-bold text-neutral-900"
                      />
                    </View>
                    <View className="flex-1">
                      <Text className="text-[11px] font-bold text-neutral-600 mb-1">Maintenance (₹)</Text>
                      <TextInput
                        value={maintenanceCharge}
                        onChangeText={setMaintenanceCharge}
                        keyboardType="numeric"
                        placeholder="0"
                        className="bg-neutral-50 border border-neutral-200 rounded-xl px-3 h-10 font-bold text-neutral-900"
                      />
                    </View>
                  </View>
                  <View className="flex-row gap-2.5 mb-3">
                    <View className="flex-1">
                      <Text className="text-[11px] font-bold text-neutral-600 mb-1">Food / Mess (₹)</Text>
                      <TextInput
                        value={foodCharge}
                        onChangeText={setFoodCharge}
                        keyboardType="numeric"
                        placeholder="0"
                        className="bg-neutral-50 border border-neutral-200 rounded-xl px-3 h-10 font-bold text-neutral-900"
                      />
                    </View>
                    <View className="flex-1">
                      <Text className="text-[11px] font-bold text-neutral-600 mb-1">Setup Fee (One-time)</Text>
                      <TextInput
                        value={setupFee}
                        onChangeText={setSetupFee}
                        keyboardType="numeric"
                        placeholder="0"
                        className="bg-neutral-50 border border-neutral-200 rounded-xl px-3 h-10 font-bold text-neutral-900"
                      />
                    </View>
                  </View>

                  <TouchableOpacity
                    onPress={() => router.push(`/(owner)/manage/${id}/rooms` as any)}
                    className="mt-2 bg-primary-50 border border-primary-200 rounded-xl p-3 flex-row items-center justify-between"
                  >
                    <Text className="text-xs font-bold text-primary-800">Configure Room Types &amp; Beds</Text>
                    <ArrowRight size={14} color={COLORS.primary[700]} />
                  </TouchableOpacity>
                </View>
              )}

              {step === 5 && (
                <View className="bg-white rounded-2xl p-4 border border-neutral-200/80 mb-4" style={SHADOWS.card}>
                  <Text className="text-sm font-black text-neutral-900 mb-2">PG Photos ({photos.length}/10)</Text>

                  {photos.length > 0 && (
                    <View className="flex-row flex-wrap gap-2.5 mb-3.5">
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
                    className="border border-primary-300 bg-primary-50/40 rounded-xl py-3 flex-row items-center justify-center gap-2"
                  >
                    {uploadingPhoto ? (
                      <ActivityIndicator size="small" color={COLORS.primary[600]} />
                    ) : (
                      <>
                        <Camera size={17} color={COLORS.primary[600]} />
                        <Text className="text-primary-700 font-bold text-xs">
                          Add Photos ({10 - photos.length} remaining)
                        </Text>
                      </>
                    )}
                  </TouchableOpacity>
                </View>
              )}
            </ScrollView>

            <View className="px-4 py-3 border-t border-neutral-200 bg-white flex-row gap-2.5">
              {step > 1 && (
                <TouchableOpacity
                  onPress={() => setStep(step - 1)}
                  className="px-4 py-3 rounded-xl border border-neutral-200 flex-row items-center justify-center gap-1"
                >
                  <ArrowLeft size={15} color={COLORS.neutral[700]} />
                  <Text className="text-neutral-800 font-bold text-xs">Back</Text>
                </TouchableOpacity>
              )}

              {step < STEPS.length ? (
                <TouchableOpacity
                  onPress={() => setStep(step + 1)}
                  className="flex-1 bg-primary-600 py-3 rounded-xl flex-row items-center justify-center gap-2"
                >
                  <Text className="text-white font-bold text-sm">Next: {STEPS[step].label}</Text>
                  <ArrowRight size={15} color="#fff" />
                </TouchableOpacity>
              ) : (
                <TouchableOpacity
                  onPress={handleSave}
                  disabled={saving}
                  className={`flex-1 py-3 rounded-xl flex-row items-center justify-center gap-2 ${saving ? 'bg-neutral-400' : 'bg-primary-600'}`}
                >
                  <ShieldCheck size={16} color="#fff" />
                  <Text className="text-white font-bold text-sm">{saving ? 'Saving...' : 'Save PG Profile'}</Text>
                </TouchableOpacity>
              )}
            </View>
          </>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
