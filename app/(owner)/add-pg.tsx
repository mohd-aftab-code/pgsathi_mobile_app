import React, { useEffect, useState } from 'react';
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
import AsyncStorage from '@react-native-async-storage/async-storage';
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
  ShieldCheck,
  Sparkles,
  RotateCcw,
} from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useQueryClient } from '@tanstack/react-query';
import { createListing, geocodeListingAddress, lookupPincode, uploadPgPhoto } from '../../src/services/ownerService';
import { extractErrorMessage, resolveImageUrl } from '../../src/services/api';
import { ScreenHeader, SearchablePickerField } from '../../src/components';
import { STATE_NAMES, districtsOf } from '../../src/data/indiaLocations';
import {
  LISTING_ROOM_TYPES,
  PG_AMENITIES_LIST,
  PREFERRED_GUEST_OPTIONS,
  ROOM_AMENITIES_LIST,
  ROOM_TYPE_LABEL_MAP,
} from '../../src/data/listingConstants';
import { COLORS, SHADOWS } from '../../src/theme/tokens';

const DRAFT_KEY = 'pgsathi_mobile_new_listing_draft';

const STEPS = [
  { id: 1, label: 'Room Details' },
  { id: 2, label: 'Location' },
  { id: 3, label: 'PG Details' },
  { id: 4, label: 'Amenities' },
  { id: 5, label: 'Photos & Price' },
];

type RoomPriceMap = Record<string, { rent: string; deposit: string }>;

const DEFAULT_DRAFT = {
  title: '',
  description: '',
  genderAllowed: 'BOYS' as 'BOYS' | 'GIRLS' | 'COED',
  roomTypes: ['SINGLE_ROOM'] as string[],
  stateName: '',
  cityName: '',
  pincode: '',
  areaLocality: '',
  localityId: '',
  address: '',
  landmark: '',
  latitude: null as number | null,
  longitude: null as number | null,
  noticePeriod: 'No' as 'Yes' | 'No',
  foodIncluded: 'No' as 'Yes' | 'No',
  gateClosingTime: 'No' as 'Yes' | 'No',
  preferredGuest: 'Both',
  rentLockIn: true,
  noGuardiansStay: true,
  laundryService: 'No' as 'Yes' | 'No',
  roomCleaning: 'No' as 'Yes' | 'No',
  parking: 'No' as 'Yes' | 'No',
  selectedAmenities: [] as string[],
  selectedRoomAmenities: [] as string[],
  roomPrices: {} as RoomPriceMap,
  electricityCharge: '',
  maintenanceCharge: '',
  foodCharge: '',
  setupFee: '',
  photos: [] as Array<{ url: string; publicId: string }>,
};

export default function AddPGScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const [step, setStep] = useState(1);
  const [form, setForm] = useState(DEFAULT_DRAFT);
  const [draftLoaded, setDraftLoaded] = useState(false);

  const [pinLoading, setPinLoading] = useState(false);
  const [pinStatusMsg, setPinStatusMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [areas, setAreas] = useState<Array<{ id: number | null; name: string }>>([]);
  const [geoLoading, setGeoLoading] = useState(false);
  const [geoLabel, setGeoLabel] = useState<string | null>(null);

  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(DRAFT_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed?.form) setForm({ ...DEFAULT_DRAFT, ...parsed.form });
          if (parsed?.step >= 1 && parsed?.step <= 5) setStep(parsed.step);
        }
      } catch {}
      setDraftLoaded(true);
    })();
  }, []);

  useEffect(() => {
    if (!draftLoaded) return;
    AsyncStorage.setItem(DRAFT_KEY, JSON.stringify({ step, form })).catch(() => {});
  }, [draftLoaded, step, form]);

  const patchForm = (patch: Partial<typeof DEFAULT_DRAFT>) =>
    setForm((prev) => ({ ...prev, ...patch }));

  const toggleInList = (field: 'roomTypes' | 'selectedAmenities' | 'selectedRoomAmenities', val: string, minOne = false) => {
    setForm((prev) => {
      const curr = prev[field];
      const exists = curr.includes(val);
      if (exists && minOne && curr.length <= 1) return prev;
      return {
        ...prev,
        [field]: exists ? curr.filter((x) => x !== val) : [...curr, val],
      };
    });
  };

  const handlePincodeChange = async (val: string) => {
    const clean = val.replace(/\D/g, '').slice(0, 6);
    patchForm({ pincode: clean, localityId: '' });
    if (clean.length < 6) {
      setPinStatusMsg(null);
      setAreas([]);
      return;
    }

    setPinLoading(true);
    setPinStatusMsg(null);
    try {
      const res = await lookupPincode(clean);
      if (res?.success) {
        const areaList = Array.isArray(res.areas) ? res.areas : [];
        setAreas(areaList);
        patchForm({
          stateName: form.stateName || res.stateName || '',
          cityName: form.cityName || res.cityName || '',
          areaLocality: form.areaLocality || areaList[0]?.name || '',
          localityId: areaList[0]?.id ? String(areaList[0].id) : '',
          latitude: form.latitude ?? res.latitude ?? null,
          longitude: form.longitude ?? res.longitude ?? null,
        });
        setPinStatusMsg({
          ok: true,
          text: `${res.cityName}, ${res.stateName} detected`,
        });
      } else {
        setAreas([]);
        setPinStatusMsg({ ok: false, text: res?.message || 'PIN not found — enter city & area manually' });
      }
    } catch {
      setAreas([]);
      setPinStatusMsg({ ok: false, text: 'Could not lookup PIN — enter city & area manually' });
    } finally {
      setPinLoading(false);
    }
  };

  const handleDetectCoordinates = async (silent = false): Promise<{ lat: number | null; lng: number | null }> => {
    if (!form.cityName.trim() && form.pincode.length !== 6) {
      if (!silent) Alert.alert('City or PIN needed', 'Please select City or enter a 6-digit PIN first.');
      return { lat: form.latitude, lng: form.longitude };
    }
    setGeoLoading(true);
    try {
      const res = await geocodeListingAddress({
        address: form.address,
        area: form.areaLocality,
        city: form.cityName,
        state: form.stateName,
        pincode: form.pincode,
      });
      if (res?.success && res.latitude && res.longitude) {
        patchForm({ latitude: res.latitude, longitude: res.longitude });
        setGeoLabel(res.label || `${form.areaLocality || form.cityName}`);
        return { lat: res.latitude, lng: res.longitude };
      }
      if (!silent) Alert.alert('Location Note', res?.message || 'Exact coordinates not found, using city/PIN center.');
    } catch {
      if (!silent) Alert.alert('Network Error', 'Unable to detect coordinates right now.');
    } finally {
      setGeoLoading(false);
    }
    return { lat: form.latitude, lng: form.longitude };
  };

  const handlePickPhoto = async () => {
    if (form.photos.length >= 10) {
      return Alert.alert('Photo Limit', 'You can upload up to 10 photos (plan limits apply).');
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
      patchForm({ photos: [...form.photos, uploaded] });
    } catch (err: any) {
      Alert.alert('Upload Failed', extractErrorMessage(err, 'Could not upload photo.'));
    } finally {
      setUploadingPhoto(false);
    }
  };

  const validateStep = (s: number): string | null => {
    if (s === 1) {
      if (!form.title.trim()) return 'PG / Flat name is required.';
      if (!form.description.trim()) return 'Please add a short catchy description.';
      if (form.roomTypes.length === 0) return 'Please select at least one room sharing type.';
    } else if (s === 2) {
      if (!form.stateName.trim()) return 'Please select your State.';
      if (!form.cityName.trim()) return 'Please select your City / District.';
      if (form.pincode.length !== 6) return 'Please enter a valid 6-digit PIN code.';
    } else if (s === 5) {
      if (form.photos.length === 0) return 'Please upload at least 1 photo of your PG.';
      for (const rt of form.roomTypes) {
        const rentVal = parseInt(form.roomPrices[rt]?.rent || '0', 10);
        if (!rentVal || rentVal <= 0) {
          return `Please enter monthly rent for ${ROOM_TYPE_LABEL_MAP[rt] || rt}.`;
        }
      }
    }
    return null;
  };

  const handleNext = async () => {
    const err = validateStep(step);
    if (err) {
      return Alert.alert('Incomplete Details', err);
    }

    if (step === 2 && (!form.latitude || !form.longitude)) {
      await handleDetectCoordinates(true);
    }

    if (step < 5) {
      setStep(step + 1);
      return;
    }

    // Re-check critical steps before publishing
    for (const checkStep of [1, 2, 5]) {
      const problem = validateStep(checkStep);
      if (problem) {
        setStep(checkStep);
        return Alert.alert(`Step ${checkStep}`, problem);
      }
    }

    let minRent = Infinity;
    let maxRent = 0;
    const deposits: number[] = [];
    const cleanedRoomPrices: Record<string, { rent: string; deposit: string }> = {};

    for (const rt of form.roomTypes) {
      const entry = form.roomPrices[rt] || { rent: '0', deposit: '0' };
      const r = parseInt(entry.rent || '0', 10) || 0;
      const d = parseInt(entry.deposit || '0', 10) || 0;
      if (r < minRent) minRent = r;
      if (r > maxRent) maxRent = r;
      if (d > 0) deposits.push(d);
      cleanedRoomPrices[rt] = { rent: String(r), deposit: String(d) };
    }

    setSubmitting(true);
    try {
      await createListing({
        title: form.title.trim(),
        description: form.description.trim(),
        roomTypes: form.roomTypes,
        genderAllowed: form.genderAllowed,
        preferredGuest: form.preferredGuest,
        stateName: form.stateName.trim(),
        cityName: form.cityName.trim(),
        pincode: form.pincode,
        localityId: form.localityId ? parseInt(form.localityId, 10) : null,
        areaLocality: form.areaLocality.trim() || null,
        address: form.address.trim(),
        landmark: form.landmark.trim() || null,
        latitude: form.latitude,
        longitude: form.longitude,
        priceMin: minRent === Infinity ? 0 : minRent,
        priceMax: maxRent,
        securityDeposit: deposits.length > 0 ? Math.min(...deposits) : 0,
        roomPrices: cleanedRoomPrices,
        electricityCharge: form.electricityCharge ? parseInt(form.electricityCharge, 10) : null,
        maintenanceCharge: form.maintenanceCharge ? parseInt(form.maintenanceCharge, 10) : null,
        foodCharge: form.foodCharge ? parseInt(form.foodCharge, 10) : null,
        setupFee: form.setupFee ? parseInt(form.setupFee, 10) : null,
        foodIncluded: form.foodIncluded === 'Yes',
        noticePeriod: form.noticePeriod === 'Yes',
        gateClosingTime: form.gateClosingTime === 'Yes',
        rentLockIn: form.rentLockIn,
        noGuardiansStay: form.noGuardiansStay,
        laundryService: form.laundryService === 'Yes',
        roomCleaning: form.roomCleaning === 'Yes',
        parking: form.parking === 'Yes',
        photos: form.photos,
        amenities: [...form.selectedAmenities, ...form.selectedRoomAmenities],
      });

      await AsyncStorage.removeItem(DRAFT_KEY).catch(() => {});
      queryClient.invalidateQueries({ queryKey: ['owner-listings'] });
      queryClient.invalidateQueries({ queryKey: ['owner-analytics'] });

      Alert.alert('Listing Published!', 'Your PG has been submitted and will go live after verification.', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (err: any) {
      Alert.alert('Error', extractErrorMessage(err, 'Failed to create PG listing'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleClearDraft = () => {
    Alert.alert('Clear Draft?', 'Reset all filled fields in this new PG form?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Clear',
        style: 'destructive',
        onPress: async () => {
          await AsyncStorage.removeItem(DRAFT_KEY).catch(() => {});
          setForm(DEFAULT_DRAFT);
          setAreas([]);
          setPinStatusMsg(null);
          setGeoLabel(null);
          setStep(1);
        },
      },
    ]);
  };

  const districts = districtsOf(form.stateName);

  const YesNoRow = ({
    label,
    value,
    onChange,
  }: {
    label: string;
    value: 'Yes' | 'No';
    onChange: (v: 'Yes' | 'No') => void;
  }) => (
    <View className="mb-3.5">
      <Text className="text-xs font-bold text-neutral-700 mb-1.5">{label}</Text>
      <View className="flex-row gap-2">
        {(['Yes', 'No'] as const).map((opt) => {
          const active = value === opt;
          return (
            <TouchableOpacity
              key={opt}
              onPress={() => onChange(opt)}
              className={`flex-1 py-2.5 rounded-xl border items-center ${
                active ? 'bg-primary-50 border-primary-600' : 'bg-neutral-50 border-neutral-200'
              }`}
            >
              <Text className={`text-xs font-bold ${active ? 'text-primary-700' : 'text-neutral-600'}`}>
                {opt}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top', 'bottom']}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} className="flex-1">
        <ScreenHeader
          title="List New PG"
          subtitle={`Step ${step} of 5 • ${STEPS[step - 1].label}`}
          onBack={() => (step > 1 ? setStep(step - 1) : router.back())}
          rightSlot={
            <TouchableOpacity
              onPress={handleClearDraft}
              className="flex-row items-center gap-1 bg-neutral-100 border border-neutral-200 px-2.5 py-1.5 rounded-full"
            >
              <RotateCcw size={12} color={COLORS.neutral[600]} />
              <Text className="text-[11px] font-bold text-neutral-700">Reset</Text>
            </TouchableOpacity>
          }
        />

        {/* Progress Bar + 5 Step Pills matching Web Wizard */}
        <View className="bg-white border-b border-neutral-200 pb-2.5">
          <View className="h-1 bg-neutral-100 w-full mb-2.5">
            <View className="h-full bg-primary-600" style={{ width: `${(step / 5) * 100}%` }} />
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 14 }}>
            {STEPS.map((s) => {
              const active = step === s.id;
              const completed = s.id < step;
              return (
                <TouchableOpacity
                  key={s.id}
                  onPress={() => {
                    if (completed || active) setStep(s.id);
                  }}
                  className={`mr-2 px-3 py-1.5 rounded-full flex-row items-center gap-1.5 border ${
                    active
                      ? 'bg-primary-600 border-primary-600'
                      : completed
                      ? 'bg-primary-50 border-primary-200'
                      : 'bg-neutral-50 border-neutral-200'
                  }`}
                >
                  {completed && <Check size={11} color={COLORS.primary[700]} />}
                  <Text
                    className={`text-[11px] font-bold ${
                      active ? 'text-white' : completed ? 'text-primary-700' : 'text-neutral-500'
                    }`}
                  >
                    {s.id}. {s.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        <ScrollView className="flex-1 px-4 pt-3.5" contentContainerStyle={{ paddingBottom: 32 }} showsVerticalScrollIndicator={false}>
          {step === 1 && (
            <View className="bg-white rounded-2xl p-4 border border-neutral-200/80 mb-4" style={SHADOWS.card}>
              <Text className="text-sm font-black text-neutral-900 mb-3">Basic &amp; Room Details</Text>

              <Text className="text-[11px] font-bold text-neutral-600 mb-1">
                PG / Flat Name <Text className="text-red-500">*</Text>
              </Text>
              <View className="flex-row items-center bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 h-11 mb-3">
                <Building2 size={15} color={COLORS.neutral[400]} />
                <TextInput
                  value={form.title}
                  onChangeText={(v) => patchForm({ title: v })}
                  placeholder="e.g. Sharma Boys PG"
                  placeholderTextColor={COLORS.neutral[400]}
                  className="flex-1 ml-2.5 text-sm text-neutral-900 font-semibold"
                />
              </View>

              <Text className="text-[11px] font-bold text-neutral-600 mb-1">
                Short Description <Text className="text-red-500">*</Text>
              </Text>
              <TextInput
                value={form.description}
                onChangeText={(v) => patchForm({ description: v })}
                placeholder="Highlight vibe, home food, near college/metro..."
                placeholderTextColor={COLORS.neutral[400]}
                multiline
                className="bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 py-2.5 min-h-[76px] text-sm text-neutral-900 mb-3.5"
              />

              <Text className="text-[11px] font-bold text-neutral-600 mb-1.5">
                Available For <Text className="text-red-500">*</Text>
              </Text>
              <View className="flex-row gap-2 mb-4">
                {(['BOYS', 'GIRLS', 'COED'] as const).map((g) => (
                  <TouchableOpacity
                    key={g}
                    onPress={() => patchForm({ genderAllowed: g })}
                    className={`flex-1 py-2.5 rounded-xl border items-center ${
                      form.genderAllowed === g ? 'bg-primary-600 border-primary-600' : 'bg-neutral-50 border-neutral-200'
                    }`}
                  >
                    <Text className={`text-xs font-bold ${form.genderAllowed === g ? 'text-white' : 'text-neutral-600'}`}>
                      {g === 'BOYS' ? '♂ Boys' : g === 'GIRLS' ? '♀ Girls' : 'Co-living'}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text className="text-[11px] font-bold text-neutral-600 mb-1.5">
                Room Sharing Types Offered <Text className="text-red-500">*</Text>
              </Text>
              <View className="flex-row flex-wrap justify-between">
                {LISTING_ROOM_TYPES.map((rt) => {
                  const active = form.roomTypes.includes(rt.id);
                  return (
                    <TouchableOpacity
                      key={rt.id}
                      onPress={() => toggleInList('roomTypes', rt.id, true)}
                      className={`w-[48.8%] px-3 py-2.5 rounded-xl border mb-2 flex-row items-center justify-between ${
                        active ? 'bg-primary-50 border-primary-600' : 'bg-neutral-50 border-neutral-200'
                      }`}
                    >
                      <Text className={`text-xs font-bold ${active ? 'text-primary-800' : 'text-neutral-700'}`}>
                        {rt.label}
                      </Text>
                      {active && <CheckCircle2 size={14} color={COLORS.primary[600]} />}
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          )}

          {step === 2 && (
            <View className="bg-white rounded-2xl p-4 border border-neutral-200/80 mb-4" style={SHADOWS.card}>
              <Text className="text-sm font-black text-neutral-900 mb-1">Where is your PG located?</Text>
              <Text className="text-[11px] text-neutral-500 mb-3.5">
                Enter PIN code to auto-fill State, City &amp; Area suggestions, or select manually.
              </Text>

              <View className="mb-3">
                <SearchablePickerField
                  label="State"
                  required
                  value={form.stateName}
                  options={STATE_NAMES}
                  placeholder="Select State (e.g. Uttar Pradesh)"
                  customHint="This state will be saved"
                  onSelect={(v) => patchForm({ stateName: v, cityName: '' })}
                />
              </View>

              <View className="mb-3">
                <SearchablePickerField
                  label="City / District"
                  required
                  value={form.cityName}
                  options={districts}
                  disabled={!form.stateName}
                  disabledText="Select State first (or type PIN below)..."
                  placeholder="Select City / District"
                  customHint="This city will be saved as typed"
                  onSelect={(v) => patchForm({ cityName: v })}
                />
              </View>

              <Text className="text-[11px] font-bold text-neutral-600 mb-1">
                6-Digit PIN Code <Text className="text-red-500">*</Text>
              </Text>
              <View className="flex-row items-center bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 h-11 mb-1.5">
                <MapPin size={15} color={COLORS.neutral[400]} />
                <TextInput
                  value={form.pincode}
                  onChangeText={handlePincodeChange}
                  keyboardType="numeric"
                  maxLength={6}
                  placeholder="e.g. 201301"
                  placeholderTextColor={COLORS.neutral[400]}
                  className="flex-1 ml-2.5 text-sm text-neutral-900 font-bold tracking-widest"
                />
                {pinLoading && <ActivityIndicator size="small" color={COLORS.primary[600]} />}
              </View>
              {pinStatusMsg && (
                <Text className={`text-[11px] font-semibold mb-3 ${pinStatusMsg.ok ? 'text-green-700' : 'text-amber-700'}`}>
                  {pinStatusMsg.ok ? '✓ ' : '⚠ '}
                  {pinStatusMsg.text}
                </Text>
              )}

              <Text className="text-[11px] font-bold text-neutral-600 mb-1 mt-1">Area / Mohalla</Text>
              <TextInput
                value={form.areaLocality}
                onChangeText={(v) => patchForm({ areaLocality: v, localityId: '' })}
                placeholder="Type your sector, locality, or mohalla"
                placeholderTextColor={COLORS.neutral[400]}
                className="bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 h-11 text-sm text-neutral-900 font-semibold mb-2"
              />
              {areas.length > 0 && (
                <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-3">
                  {areas.slice(0, 10).map((a) => {
                    const selected = form.areaLocality.toLowerCase() === a.name.toLowerCase();
                    return (
                      <TouchableOpacity
                        key={`${a.id || 'po'}-${a.name}`}
                        onPress={() => patchForm({ areaLocality: a.name, localityId: a.id ? String(a.id) : '' })}
                        className={`mr-1.5 px-3 py-1.5 rounded-full border ${
                          selected ? 'bg-primary-600 border-primary-600' : 'bg-neutral-50 border-neutral-200'
                        }`}
                      >
                        <Text className={`text-[11px] font-bold ${selected ? 'text-white' : 'text-neutral-700'}`}>
                          {a.name}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>
              )}

              <Text className="text-[11px] font-bold text-neutral-600 mb-1">House / Street Address (Optional)</Text>
              <TextInput
                value={form.address}
                onChangeText={(v) => patchForm({ address: v })}
                placeholder="House/Plot No, Street, Sector"
                placeholderTextColor={COLORS.neutral[400]}
                multiline
                className="bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 py-2.5 min-h-[68px] text-sm text-neutral-900 mb-3"
              />

              <Text className="text-[11px] font-bold text-neutral-600 mb-1">Landmark (Optional)</Text>
              <TextInput
                value={form.landmark}
                onChangeText={(v) => patchForm({ landmark: v })}
                placeholder="e.g. Opposite Metro Gate 2"
                placeholderTextColor={COLORS.neutral[400]}
                className="bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 h-11 text-sm text-neutral-900 font-medium mb-3.5"
              />

              {/* Auto-detect Coordinates */}
              <View className="bg-primary-50 border border-primary-100 rounded-xl p-3 flex-row items-center justify-between gap-2">
                <View className="flex-1">
                  <Text className="text-xs font-black text-primary-900">
                    {form.latitude && form.longitude ? 'Map Coordinates Pinned' : 'Pin PG Coordinates'}
                  </Text>
                  <Text className="text-[11px] text-primary-700 mt-0.5" numberOfLines={2}>
                    {form.latitude && form.longitude
                      ? `${geoLabel ? `${geoLabel} • ` : ''}${Number(form.latitude).toFixed(4)}, ${Number(form.longitude).toFixed(4)}`
                      : 'Tap Detect so your PG shows accurately in nearby search'}
                  </Text>
                </View>
                <TouchableOpacity
                  onPress={() => handleDetectCoordinates(false)}
                  disabled={geoLoading}
                  className="bg-primary-600 px-3 py-2 rounded-lg"
                >
                  <Text className="text-white text-[11px] font-bold">
                    {geoLoading ? 'Pinning...' : form.latitude ? 'Refresh Pin' : 'Detect Pin'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {step === 3 && (
            <View className="bg-white rounded-2xl p-4 border border-neutral-200/80 mb-4" style={SHADOWS.card}>
              <Text className="text-sm font-black text-neutral-900 mb-3">PG Details &amp; House Rules</Text>

              <YesNoRow
                label="Notice Period Required"
                value={form.noticePeriod}
                onChange={(v) => patchForm({ noticePeriod: v })}
              />
              <YesNoRow
                label="Food Included"
                value={form.foodIncluded}
                onChange={(v) => patchForm({ foodIncluded: v })}
              />
              <YesNoRow
                label="Gate Closing Time / Curfew"
                value={form.gateClosingTime}
                onChange={(v) => patchForm({ gateClosingTime: v })}
              />

              <Text className="text-xs font-bold text-neutral-700 mb-1.5 mt-1">Preferred Residents</Text>
              <View className="flex-row gap-2 mb-4">
                {PREFERRED_GUEST_OPTIONS.map((opt) => {
                  const active = form.preferredGuest === opt.value;
                  return (
                    <TouchableOpacity
                      key={opt.value}
                      onPress={() => patchForm({ preferredGuest: opt.value })}
                      className={`flex-1 py-2.5 px-2 rounded-xl border items-center ${
                        active ? 'bg-primary-600 border-primary-600' : 'bg-neutral-50 border-neutral-200'
                      }`}
                    >
                      <Text className={`text-[11px] font-bold text-center ${active ? 'text-white' : 'text-neutral-700'}`}>
                        {opt.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <Text className="text-xs font-bold text-neutral-700 mb-2">PG Rules</Text>
              <View className="flex-row gap-2">
                {[
                  { key: 'rentLockIn' as const, label: 'Rent Lock-in' },
                  { key: 'noGuardiansStay' as const, label: 'No Guardians Stay' },
                ].map((r) => {
                  const checked = form[r.key];
                  return (
                    <TouchableOpacity
                      key={r.key}
                      onPress={() => patchForm({ [r.key]: !checked } as any)}
                      className={`flex-1 py-2.5 px-3 rounded-xl border flex-row items-center justify-center gap-1.5 ${
                        checked ? 'bg-primary-50 border-primary-600' : 'bg-neutral-50 border-neutral-200'
                      }`}
                    >
                      {checked && <CheckCircle2 size={14} color={COLORS.primary[600]} />}
                      <Text className={`text-xs font-bold ${checked ? 'text-primary-800' : 'text-neutral-600'}`}>
                        {r.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          )}

          {step === 4 && (
            <View>
              <View className="bg-white rounded-2xl p-4 border border-neutral-200/80 mb-3.5" style={SHADOWS.card}>
                <Text className="text-sm font-black text-neutral-900 mb-3">Included Services</Text>
                <YesNoRow
                  label="Laundry Service"
                  value={form.laundryService}
                  onChange={(v) => patchForm({ laundryService: v })}
                />
                <YesNoRow
                  label="Room Cleaning / Housekeeping"
                  value={form.roomCleaning}
                  onChange={(v) => patchForm({ roomCleaning: v })}
                />
                <YesNoRow
                  label="Two/Four Wheeler Parking"
                  value={form.parking}
                  onChange={(v) => patchForm({ parking: v })}
                />
              </View>

              <View className="bg-white rounded-2xl p-4 border border-neutral-200/80 mb-4" style={SHADOWS.card}>
                <View className="flex-row items-center justify-between mb-2.5">
                  <Text className="text-sm font-black text-neutral-900">PG Amenities</Text>
                  <Text className="text-[11px] font-bold text-primary-700">
                    {form.selectedAmenities.length} selected
                  </Text>
                </View>
                <View className="flex-row flex-wrap justify-between mb-3">
                  {PG_AMENITIES_LIST.map((am) => {
                    const active = form.selectedAmenities.includes(am.id);
                    return (
                      <TouchableOpacity
                        key={am.id}
                        onPress={() => toggleInList('selectedAmenities', am.id)}
                        className={`w-[48.8%] px-3 py-2.5 rounded-xl border mb-2 flex-row items-center justify-between ${
                          active ? 'bg-primary-50 border-primary-600' : 'bg-neutral-50 border-neutral-200'
                        }`}
                      >
                        <Text className={`text-xs font-bold flex-1 pr-1 ${active ? 'text-primary-800' : 'text-neutral-700'}`} numberOfLines={1}>
                          {am.label}
                        </Text>
                        {active && <Check size={13} color={COLORS.primary[600]} />}
                      </TouchableOpacity>
                    );
                  })}
                </View>

                <View className="flex-row items-center justify-between mb-2.5 pt-2 border-t border-neutral-100">
                  <Text className="text-sm font-black text-neutral-900">Room Amenities</Text>
                  <Text className="text-[11px] font-bold text-primary-700">
                    {form.selectedRoomAmenities.length} selected
                  </Text>
                </View>
                <View className="flex-row flex-wrap justify-between">
                  {ROOM_AMENITIES_LIST.map((am) => {
                    const active = form.selectedRoomAmenities.includes(am.id);
                    return (
                      <TouchableOpacity
                        key={am.id}
                        onPress={() => toggleInList('selectedRoomAmenities', am.id)}
                        className={`w-[48.8%] px-3 py-2.5 rounded-xl border mb-2 flex-row items-center justify-between ${
                          active ? 'bg-primary-50 border-primary-600' : 'bg-neutral-50 border-neutral-200'
                        }`}
                      >
                        <Text className={`text-xs font-bold flex-1 pr-1 ${active ? 'text-primary-800' : 'text-neutral-700'}`} numberOfLines={1}>
                          {am.label}
                        </Text>
                        {active && <Check size={13} color={COLORS.primary[600]} />}
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
            </View>
          )}

          {step === 5 && (
            <View>
              {/* Photos Card */}
              <View className="bg-white rounded-2xl p-4 border border-neutral-200/80 mb-3.5" style={SHADOWS.card}>
                <View className="flex-row items-center justify-between mb-2.5">
                  <Text className="text-sm font-black text-neutral-900">
                    PG Photos <Text className="text-red-500">*</Text>
                  </Text>
                  <Text className="text-[11px] font-bold text-neutral-500">{form.photos.length}/10 uploaded</Text>
                </View>

                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  <TouchableOpacity
                    onPress={handlePickPhoto}
                    disabled={uploadingPhoto}
                    className="w-24 h-24 rounded-2xl border-2 border-dashed border-primary-300 bg-primary-50 items-center justify-center mr-2.5"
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
                  {form.photos.map((p, idx) => (
                    <View key={p.publicId || idx} className="w-24 h-24 rounded-2xl overflow-hidden mr-2.5 relative border border-neutral-200">
                      <Image source={{ uri: resolveImageUrl(p.url) }} className="w-full h-full" resizeMode="cover" />
                      <TouchableOpacity
                        onPress={() => patchForm({ photos: form.photos.filter((_, i) => i !== idx) })}
                        className="absolute top-1 right-1 w-6 h-6 rounded-full bg-black/70 items-center justify-center"
                      >
                        <X size={13} color="#fff" />
                      </TouchableOpacity>
                    </View>
                  ))}
                </ScrollView>
              </View>

              {/* Per-Room-Type Pricing Card */}
              <View className="bg-white rounded-2xl p-4 border border-neutral-200/80 mb-3.5" style={SHADOWS.card}>
                <Text className="text-sm font-black text-neutral-900 mb-1">Room-wise Pricing *</Text>
                <Text className="text-[11px] text-neutral-500 mb-3">
                  Set monthly rent &amp; security deposit for each room sharing type you selected.
                </Text>

                {form.roomTypes.map((rt) => {
                  const currentRent = form.roomPrices[rt]?.rent || '';
                  const currentDeposit = form.roomPrices[rt]?.deposit || '';
                  return (
                    <View key={rt} className="bg-neutral-50 border border-neutral-200 rounded-xl p-3 mb-2.5">
                      <Text className="text-xs font-extrabold text-primary-800 uppercase tracking-wide mb-2">
                        {ROOM_TYPE_LABEL_MAP[rt] || rt}
                      </Text>
                      <View className="flex-row gap-2.5">
                        <View className="flex-1">
                          <Text className="text-[10px] font-bold text-neutral-500 mb-1">Rent (₹/mo) *</Text>
                          <TextInput
                            keyboardType="numeric"
                            value={currentRent}
                            onChangeText={(v) =>
                              patchForm({
                                roomPrices: {
                                  ...form.roomPrices,
                                  [rt]: { rent: v.replace(/\D/g, ''), deposit: currentDeposit },
                                },
                              })
                            }
                            placeholder="8000"
                            placeholderTextColor={COLORS.neutral[400]}
                            className="bg-white border border-neutral-200 rounded-xl px-3 h-10 text-sm font-bold text-neutral-900"
                          />
                        </View>
                        <View className="flex-1">
                          <Text className="text-[10px] font-bold text-neutral-500 mb-1">Deposit (₹)</Text>
                          <TextInput
                            keyboardType="numeric"
                            value={currentDeposit}
                            onChangeText={(v) =>
                              patchForm({
                                roomPrices: {
                                  ...form.roomPrices,
                                  [rt]: { rent: currentRent, deposit: v.replace(/\D/g, '') },
                                },
                              })
                            }
                            placeholder="10000"
                            placeholderTextColor={COLORS.neutral[400]}
                            className="bg-white border border-neutral-200 rounded-xl px-3 h-10 text-sm font-bold text-neutral-900"
                          />
                        </View>
                      </View>
                    </View>
                  );
                })}
              </View>

              {/* Additional Charges Card */}
              <View className="bg-white rounded-2xl p-4 border border-neutral-200/80 mb-4" style={SHADOWS.card}>
                <Text className="text-sm font-black text-neutral-900 mb-2.5">Additional Charges (Optional)</Text>
                <View className="flex-row gap-2.5 mb-2.5">
                  <View className="flex-1">
                    <Text className="text-[10px] font-bold text-neutral-500 mb-1">Maintenance (₹/mo)</Text>
                    <TextInput
                      keyboardType="numeric"
                      value={form.maintenanceCharge}
                      onChangeText={(v) => patchForm({ maintenanceCharge: v.replace(/\D/g, '') })}
                      placeholder="0"
                      className="bg-neutral-50 border border-neutral-200 rounded-xl px-3 h-10 text-sm font-bold text-neutral-900"
                    />
                  </View>
                  <View className="flex-1">
                    <Text className="text-[10px] font-bold text-neutral-500 mb-1">Electricity (₹/mo)</Text>
                    <TextInput
                      keyboardType="numeric"
                      value={form.electricityCharge}
                      onChangeText={(v) => patchForm({ electricityCharge: v.replace(/\D/g, '') })}
                      placeholder="0"
                      className="bg-neutral-50 border border-neutral-200 rounded-xl px-3 h-10 text-sm font-bold text-neutral-900"
                    />
                  </View>
                </View>
                <View className="flex-row gap-2.5">
                  <View className="flex-1">
                    <Text className="text-[10px] font-bold text-neutral-500 mb-1">Food / Mess (₹/mo)</Text>
                    <TextInput
                      keyboardType="numeric"
                      value={form.foodCharge}
                      onChangeText={(v) => patchForm({ foodCharge: v.replace(/\D/g, '') })}
                      placeholder="0"
                      className="bg-neutral-50 border border-neutral-200 rounded-xl px-3 h-10 text-sm font-bold text-neutral-900"
                    />
                  </View>
                  <View className="flex-1">
                    <Text className="text-[10px] font-bold text-neutral-500 mb-1">Setup Fee (One-time)</Text>
                    <TextInput
                      keyboardType="numeric"
                      value={form.setupFee}
                      onChangeText={(v) => patchForm({ setupFee: v.replace(/\D/g, '') })}
                      placeholder="0"
                      className="bg-neutral-50 border border-neutral-200 rounded-xl px-3 h-10 text-sm font-bold text-neutral-900"
                    />
                  </View>
                </View>
              </View>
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
          <TouchableOpacity
            onPress={handleNext}
            disabled={submitting}
            className={`flex-1 py-3 rounded-xl flex-row items-center justify-center gap-2 ${
              submitting ? 'bg-neutral-400' : 'bg-primary-600'
            }`}
          >
            {step === 5 && !submitting && <ShieldCheck size={16} color="#fff" />}
            <Text className="text-white font-bold text-sm">
              {submitting ? 'Publishing...' : step === 5 ? 'Submit & Publish PG' : 'Save & Continue'}
            </Text>
            {step < 5 && !submitting && <ArrowRight size={15} color="#fff" />}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
