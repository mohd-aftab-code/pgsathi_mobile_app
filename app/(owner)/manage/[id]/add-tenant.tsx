import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Alert,
  ActivityIndicator,
  Modal,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter, useSegments } from 'expo-router';
import {
  UserPlus,
  BedDouble,
  Phone,
  User,
  Mail,
  DoorOpen,
  Wallet,
  Check,
  ArrowRight,
  IndianRupee,
  Upload,
  ChevronRight,
  ChevronDown,
  CheckCircle2,
  X,
  Plus,
  ShieldCheck,
  Sparkles,
} from 'lucide-react-native';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  fetchListingRooms,
  fetchRoomDetails,
  createManageTenant,
  lookupRegisteredTenant,
  bulkImportTenants,
} from '../../../../src/services/ownerService';
import { fetchListingById } from '../../../../src/services/listingService';
import { extractErrorMessage } from '../../../../src/services/api';
import { ScreenHeader } from '../../../../src/components';
import { COLORS, SHADOWS } from '../../../../src/theme/tokens';

const OCCUPATIONS = [
  { value: 'STUDENT', label: 'Student' },
  { value: 'WORKING_PROFESSIONAL', label: 'Working' },
  { value: 'SELF_EMPLOYED', label: 'Business' },
  { value: 'OTHER', label: 'Other' },
];

const ID_TYPES = [
  { value: 'AADHAAR', label: 'Aadhaar' },
  { value: 'PAN', label: 'PAN' },
  { value: 'PASSPORT', label: 'Passport' },
  { value: 'VOTER_ID', label: 'Voter ID' },
  { value: 'DRIVING_LICENSE', label: 'DL' },
];

const POLICE_STATUSES = [
  { value: 'NOT_SUBMITTED', label: 'Not Submitted' },
  { value: 'SUBMITTED', label: 'Submitted' },
  { value: 'VERIFIED', label: 'Verified' },
];

export default function AddTenant() {
  const { id, roomId: initialRoomId, bedId: initialBedId } = useLocalSearchParams();
  const router = useRouter();
  const segments = useSegments();
  const queryClient = useQueryClient();
  const base = segments[0] === '(manager)' ? '/(manager)' : '/(owner)';

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [gender, setGender] = useState<'MALE' | 'FEMALE' | 'OTHER'>('MALE');

  // Optional Verification / Work / Guardian Details (Web parity)
  const [showMoreDetails, setShowMoreDetails] = useState(false);
  const [occupation, setOccupation] = useState('STUDENT');
  const [workplace, setWorkplace] = useState('');
  const [workplaceId, setWorkplaceId] = useState('');
  const [bloodGroup, setBloodGroup] = useState('');
  const [idType, setIdType] = useState('AADHAAR');
  const [idNumber, setIdNumber] = useState('');
  const [policeVerificationStatus, setPoliceVerificationStatus] = useState('NOT_SUBMITTED');
  const [permanentAddress, setPermanentAddress] = useState('');
  const [guardianName, setGuardianName] = useState('');
  const [guardianPhone, setGuardianPhone] = useState('');
  const [guardianRelation, setGuardianRelation] = useState('');

  // Bed & Rent
  const [roomId, setRoomId] = useState((initialRoomId as string) || '');
  const [bedId, setBedId] = useState((initialBedId as string) || '');
  const [selectedBedName, setSelectedBedName] = useState('');
  const [selectedRoomName, setSelectedRoomName] = useState('');
  const [monthlyRent, setMonthlyRent] = useState('');
  const [securityDeposit, setSecurityDeposit] = useState('');
  const [moveInDate, setMoveInDate] = useState(new Date().toISOString().split('T')[0]);
  const [rentDueDay, setRentDueDay] = useState('5');
  const [vehicleType, setVehicleType] = useState<'NONE' | 'TWO_WHEELER' | 'FOUR_WHEELER'>('NONE');
  const [vehicleNumber, setVehicleNumber] = useState('');

  const [isLoading, setIsLoading] = useState(false);
  const [lookupLoading, setLookupLoading] = useState(false);
  const [foundUser, setFoundUser] = useState<any>(null);
  const [bulkModal, setBulkModal] = useState(false);
  const [bulkText, setBulkText] = useState('');
  const [importing, setImporting] = useState(false);

  const handlePhoneChange = async (raw: string) => {
    const clean = raw.replace(/\D/g, '').slice(0, 10);
    setPhone(clean);
    if (clean.length < 10) {
      setFoundUser(null);
      return;
    }
    setLookupLoading(true);
    try {
      const res = await lookupRegisteredTenant(clean);
      if (res?.found && res?.user) {
        setFoundUser(res.user);
        if (!name.trim() && res.user.name) setName(res.user.name);
        if (!email.trim() && res.user.email) setEmail(res.user.email);
      } else {
        setFoundUser(null);
      }
    } catch {
      setFoundUser(null);
    } finally {
      setLookupLoading(false);
    }
  };

  const applyRegisteredTenant = () => {
    if (!foundUser) return;
    if (foundUser.name) setName(foundUser.name);
    if (foundUser.email) setEmail(foundUser.email);
    if (foundUser.gender) setGender(String(foundUser.gender).toUpperCase() as any);
  };

  const handleBulkImport = async () => {
    const lines = bulkText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length === 0) {
      return Alert.alert('Empty List', 'Enter at least one line: Name, Phone, Rent');
    }
    const rows = lines.map((line) => {
      const parts = line.split(/[,\t;]+/).map((p) => p.trim());
      return {
        name: parts[0] || '',
        phone: (parts[1] || '').replace(/\D/g, '').slice(-10),
        monthlyRent: parts[2] ? parseInt(parts[2].replace(/[^\d]/g, ''), 10) || 0 : 0,
      };
    });
    setImporting(true);
    try {
      const res = await bulkImportTenants(parseInt(id as string, 10), rows);
      setBulkModal(false);
      setBulkText('');
      queryClient.invalidateQueries({ queryKey: ['manager-tenants'] });
      queryClient.invalidateQueries({ queryKey: ['owner-listings'] });
      queryClient.invalidateQueries({ queryKey: ['owner-analytics'] });
      Alert.alert(
        'Bulk Import Complete',
        `Added ${res.created || 0} resident(s)${res.skipped ? ` • ${res.skipped} duplicate(s) skipped` : ''}.`,
        [{ text: 'OK', onPress: () => router.back() }]
      );
    } catch (err: any) {
      Alert.alert('Import Failed', extractErrorMessage(err, 'Could not import residents'));
    } finally {
      setImporting(false);
    }
  };

  const { data: pg } = useQuery({
    queryKey: ['listing', id],
    queryFn: () => fetchListingById(String(id)),
    enabled: !!id,
  });

  const { data: rooms, isLoading: loadingRooms } = useQuery({
    queryKey: ['listing-rooms', id],
    queryFn: () => fetchListingRooms(id as string),
    enabled: !!id,
  });

  const [roomBedsMap, setRoomBedsMap] = useState<Record<number, any[]>>({});
  const [loadingMap, setLoadingMap] = useState(false);

  useEffect(() => {
    let active = true;
    const loadAllBeds = async () => {
      if (!rooms || rooms.length === 0) {
        setRoomBedsMap({});
        return;
      }
      setLoadingMap(true);
      try {
        const pairs = await Promise.all(
          rooms.map(async (r: any) => {
            try {
              const det = await fetchRoomDetails(String(r.id));
              return [r.id, det?.beds || []] as const;
            } catch {
              return [r.id, []] as const;
            }
          })
        );
        if (active) {
          const map: Record<number, any[]> = {};
          pairs.forEach(([rId, beds]) => {
            map[rId] = beds;
          });
          setRoomBedsMap(map);

          // Sync preselected room & bed if opened from Beds Management
          if (initialRoomId && initialBedId) {
            const matchedRoom = rooms.find((r: any) => String(r.id) === String(initialRoomId));
            const matchedBed = (map[Number(initialRoomId)] || []).find(
              (b: any) => String(b.id) === String(initialBedId)
            );
            if (matchedRoom) {
              setSelectedRoomName(matchedRoom.name);
              if (!monthlyRent && matchedRoom.price > 0) setMonthlyRent(String(matchedRoom.price));
            }
            if (matchedBed) {
              setSelectedBedName(matchedBed.name);
            }
          }
        }
      } finally {
        if (active) setLoadingMap(false);
      }
    };
    loadAllBeds();
    return () => {
      active = false;
    };
  }, [rooms]);

  const handleSelectBed = (room: any, bed: any) => {
    if (bed.isOccupied) return;
    setRoomId(String(room.id));
    setBedId(String(bed.id));
    setSelectedRoomName(room.name);
    setSelectedBedName(bed.name);
    if (room.price > 0) {
      setMonthlyRent(String(room.price));
    }
  };

  const handleNext = () => {
    if (step === 1) {
      if (!name.trim() || phone.replace(/\D/g, '').length !== 10) {
        Alert.alert('Required Details', 'Please enter resident full name and 10-digit mobile number.');
        return;
      }
      setStep(2);
    } else if (step === 2) {
      setStep(3);
    }
  };

  const handleSave = async () => {
    if (!name.trim() || phone.replace(/\D/g, '').length !== 10 || !monthlyRent) {
      Alert.alert('Error', 'Name, 10-digit phone number, and monthly rent are required.');
      return;
    }

    const parsedDueDay = Math.min(28, Math.max(1, parseInt(rentDueDay || '5', 10) || 5));

    setIsLoading(true);
    try {
      await createManageTenant({
        listingId: parseInt(id as string, 10),
        roomId: roomId ? parseInt(roomId, 10) : undefined,
        bedId: bedId ? parseInt(bedId, 10) : undefined,
        name: name.trim(),
        phone: phone.replace(/\D/g, ''),
        email: email.trim() || undefined,
        gender,
        occupation,
        workplace: workplace.trim() || undefined,
        workplaceId: workplaceId.trim() || undefined,
        bloodGroup: bloodGroup.trim() || undefined,
        idType,
        idNumber: idNumber.trim() || undefined,
        policeVerificationStatus,
        permanentAddress: permanentAddress.trim() || undefined,
        guardianName: guardianName.trim() || undefined,
        guardianPhone: guardianPhone.replace(/\D/g, '') || undefined,
        guardianRelation: guardianRelation.trim() || undefined,
        monthlyRent: parseInt(monthlyRent, 10),
        securityDeposit: parseInt(securityDeposit || '0', 10),
        checkInDate: moveInDate.trim() || undefined,
        rentDueDay: parsedDueDay,
        vehicleType,
        vehicleNumber: vehicleType !== 'NONE' ? vehicleNumber.trim() || undefined : undefined,
      });
      queryClient.invalidateQueries({ queryKey: ['manager-tenants'] });
      queryClient.invalidateQueries({ queryKey: ['listing-rooms', id] });
      queryClient.invalidateQueries({ queryKey: ['owner-listings'] });
      queryClient.invalidateQueries({ queryKey: ['owner-analytics'] });
      Alert.alert('Tenant Added!', `${name.trim()} has been onboarded and linked to PG Sathi.`, [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (err: any) {
      Alert.alert('Error', extractErrorMessage(err, 'Failed to add tenant'));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView edges={['top', 'bottom']} className="flex-1 bg-canvas">
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} className="flex-1">
        <ScreenHeader
          title="Add Tenant"
          subtitle={pg?.title || 'Resident Onboarding'}
          onBack={() => (step > 1 ? setStep((step - 1) as 1 | 2) : router.back())}
        />

        {/* 1 → 2 → 3 Stepper */}
        <View className="bg-white px-6 py-3 border-b border-neutral-200 flex-row items-center justify-between">
          {[
            { num: 1, label: 'Resident' },
            { num: 2, label: 'Bed Map' },
            { num: 3, label: 'Rent & Plan' },
          ].map((s, idx) => {
            const active = step === s.num;
            const done = step > s.num;
            return (
              <React.Fragment key={s.num}>
                <TouchableOpacity
                  onPress={() => {
                    if (s.num < step) setStep(s.num as 1 | 2 | 3);
                  }}
                  className="items-center"
                >
                  <View
                    className={`w-7 h-7 rounded-full items-center justify-center mb-1 ${
                      active || done ? 'bg-primary-600' : 'bg-neutral-100 border border-neutral-200'
                    }`}
                  >
                    {done ? (
                      <Check size={13} color="#fff" />
                    ) : (
                      <Text className={`text-xs font-black ${active ? 'text-white' : 'text-neutral-500'}`}>{s.num}</Text>
                    )}
                  </View>
                  <Text className={`text-[10px] font-bold ${active || done ? 'text-primary-700' : 'text-neutral-400'}`}>
                    {s.label}
                  </Text>
                </TouchableOpacity>
                {idx < 2 && (
                  <View className={`flex-1 h-0.5 mx-2 -mt-4 ${step > s.num ? 'bg-primary-600' : 'bg-neutral-200'}`} />
                )}
              </React.Fragment>
            );
          })}
        </View>

        <ScrollView className="flex-1 px-4 pt-3.5" contentContainerStyle={{ paddingBottom: 32 }} showsVerticalScrollIndicator={false}>
          {step === 1 && (
            <View>
              {/* Bulk Upload */}
              <TouchableOpacity
                onPress={() => setBulkModal(true)}
                className="bg-white rounded-2xl p-3.5 border border-neutral-200/80 mb-3 flex-row items-center justify-between"
                style={SHADOWS.card}
              >
                <View className="flex-row items-center flex-1 pr-3">
                  <View className="w-10 h-10 rounded-xl bg-primary-50 border border-primary-100 items-center justify-center mr-3">
                    <Upload size={17} color={COLORS.primary[600]} />
                  </View>
                  <View className="flex-1">
                    <Text className="text-sm font-black text-neutral-900">Bulk upload residents</Text>
                    <Text className="text-[11px] text-neutral-500">Import multiple tenants at once</Text>
                  </View>
                </View>
                <ChevronRight size={16} color={COLORS.neutral[400]} />
              </TouchableOpacity>

              <View className="bg-white rounded-2xl p-4 border border-neutral-200/80 mb-3" style={SHADOWS.card}>
                <View className="flex-row items-center gap-2.5 mb-3">
                  <View className="w-9 h-9 rounded-xl bg-primary-50 items-center justify-center border border-primary-100">
                    <UserPlus size={18} color={COLORS.primary[600]} />
                  </View>
                  <View className="flex-1">
                    <Text className="text-sm font-black text-neutral-900">Resident Details</Text>
                    <Text className="text-[11px] text-neutral-500">10-digit phone auto-detects PGSathi accounts</Text>
                  </View>
                </View>

                <Text className="text-[11px] font-bold text-neutral-600 mb-1">Phone Number *</Text>
                <View className="flex-row items-center bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 h-11 mb-2.5">
                  <Phone size={15} color={COLORS.neutral[500]} />
                  <Text className="text-xs font-bold text-neutral-700 mx-2">+91</Text>
                  <View className="w-px h-4 bg-neutral-200 mr-2" />
                  <TextInput
                    className="flex-1 text-neutral-900 font-semibold text-sm"
                    placeholder="10-digit mobile number"
                    placeholderTextColor={COLORS.neutral[400]}
                    keyboardType="numeric"
                    maxLength={10}
                    value={phone}
                    onChangeText={handlePhoneChange}
                  />
                  {lookupLoading && <ActivityIndicator size="small" color={COLORS.primary[600]} />}
                </View>

                {foundUser && (
                  <View className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 mb-3 flex-row items-center justify-between gap-2">
                    <View className="flex-1">
                      <View className="flex-row items-center gap-1.5">
                        <CheckCircle2 size={13} color="#15803d" />
                        <Text className="text-xs font-black text-emerald-900" numberOfLines={1}>
                          Verified Account: {foundUser.name || foundUser.phone}
                        </Text>
                      </View>
                      {foundUser.isExistingTenant && foundUser.currentStay ? (
                        <Text className="text-[11px] text-amber-700 font-semibold mt-0.5">
                          Currently staying at: {foundUser.currentStay.pgTitle}
                        </Text>
                      ) : (
                        <Text className="text-[11px] text-emerald-700 mt-0.5">
                          Will auto-link with their Tenant App!
                        </Text>
                      )}
                    </View>
                    <TouchableOpacity
                      onPress={applyRegisteredTenant}
                      className="bg-emerald-600 px-2.5 py-1.5 rounded-lg flex-row items-center gap-1"
                    >
                      <Sparkles size={11} color="#fff" />
                      <Text className="text-white text-[10px] font-bold">Auto-fill</Text>
                    </TouchableOpacity>
                  </View>
                )}

                <Text className="text-[11px] font-bold text-neutral-600 mb-1">Full Name *</Text>
                <View className="flex-row items-center bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 h-11 mb-3">
                  <User size={15} color={COLORS.neutral[500]} />
                  <TextInput
                    className="flex-1 ml-2 text-neutral-900 font-semibold text-sm"
                    placeholder="Rahul Sharma"
                    placeholderTextColor={COLORS.neutral[400]}
                    value={name}
                    onChangeText={setName}
                  />
                </View>

                <Text className="text-[11px] font-bold text-neutral-600 mb-1">Email (Optional)</Text>
                <View className="flex-row items-center bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 h-11 mb-3">
                  <Mail size={15} color={COLORS.neutral[500]} />
                  <TextInput
                    className="flex-1 ml-2 text-neutral-900 font-semibold text-sm"
                    placeholder="rahul@example.com"
                    placeholderTextColor={COLORS.neutral[400]}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    value={email}
                    onChangeText={setEmail}
                  />
                </View>

                <Text className="text-[11px] font-bold text-neutral-600 mb-1.5">Gender</Text>
                <View className="flex-row gap-2">
                  {(['MALE', 'FEMALE', 'OTHER'] as const).map((g) => (
                    <TouchableOpacity
                      key={g}
                      onPress={() => setGender(g)}
                      className={`flex-1 py-2 rounded-xl border items-center ${
                        gender === g ? 'bg-primary-600 border-primary-600' : 'bg-neutral-50 border-neutral-200'
                      }`}
                    >
                      <Text className={`text-xs font-bold ${gender === g ? 'text-white' : 'text-neutral-700'}`}>
                        {g === 'MALE' ? 'Male' : g === 'FEMALE' ? 'Female' : 'Other'}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Collapsible Work, KYC & Guardian Details (matching Web AddTenantForm) */}
              <TouchableOpacity
                onPress={() => setShowMoreDetails(!showMoreDetails)}
                className="bg-white rounded-2xl p-4 border border-neutral-200/80 mb-3 flex-row items-center justify-between"
                style={SHADOWS.card}
              >
                <View className="flex-row items-center gap-2.5 flex-1">
                  <ShieldCheck size={18} color={COLORS.primary[600]} />
                  <View>
                    <Text className="text-sm font-black text-neutral-900">KYC, Work &amp; Guardian Details</Text>
                    <Text className="text-[11px] text-neutral-500">Optional ID number, college/office &amp; emergency contact</Text>
                  </View>
                </View>
                <ChevronDown
                  size={17}
                  color={COLORS.neutral[500]}
                  style={{ transform: [{ rotate: showMoreDetails ? '180deg' : '0deg' }] }}
                />
              </TouchableOpacity>

              {showMoreDetails && (
                <View className="bg-white rounded-2xl p-4 border border-neutral-200/80 mb-4" style={SHADOWS.card}>
                  <Text className="text-xs font-black text-neutral-800 uppercase tracking-wider mb-2">
                    Work / Education
                  </Text>
                  <View className="flex-row flex-wrap gap-1.5 mb-2.5">
                    {OCCUPATIONS.map((occ) => (
                      <TouchableOpacity
                        key={occ.value}
                        onPress={() => setOccupation(occ.value)}
                        className={`px-3 py-1.5 rounded-full border ${
                          occupation === occ.value ? 'bg-primary-600 border-primary-600' : 'bg-neutral-50 border-neutral-200'
                        }`}
                      >
                        <Text className={`text-[11px] font-bold ${occupation === occ.value ? 'text-white' : 'text-neutral-700'}`}>
                          {occ.label}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>

                  <TextInput
                    value={workplace}
                    onChangeText={setWorkplace}
                    placeholder="Company / College Name (e.g. TCS / Christ Univ)"
                    placeholderTextColor={COLORS.neutral[400]}
                    className="bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 h-10 mb-2.5 text-sm text-neutral-900"
                  />
                  <View className="flex-row gap-2.5 mb-3.5">
                    <TextInput
                      value={workplaceId}
                      onChangeText={setWorkplaceId}
                      placeholder="Emp / Roll ID"
                      placeholderTextColor={COLORS.neutral[400]}
                      className="flex-1 bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 h-10 text-sm text-neutral-900"
                    />
                    <TextInput
                      value={bloodGroup}
                      onChangeText={setBloodGroup}
                      placeholder="Blood Group (O+)"
                      placeholderTextColor={COLORS.neutral[400]}
                      className="flex-1 bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 h-10 text-sm text-neutral-900"
                    />
                  </View>

                  <Text className="text-xs font-black text-neutral-800 uppercase tracking-wider mb-2 pt-2 border-t border-neutral-100">
                    KYC &amp; Police Verification
                  </Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-2">
                    {ID_TYPES.map((idt) => (
                      <TouchableOpacity
                        key={idt.value}
                        onPress={() => setIdType(idt.value)}
                        className={`mr-1.5 px-3 py-1.5 rounded-full border ${
                          idType === idt.value ? 'bg-primary-600 border-primary-600' : 'bg-neutral-50 border-neutral-200'
                        }`}
                      >
                        <Text className={`text-[11px] font-bold ${idType === idt.value ? 'text-white' : 'text-neutral-700'}`}>
                          {idt.label}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                  <TextInput
                    value={idNumber}
                    onChangeText={setIdNumber}
                    placeholder="Govt ID Number (XXXX XXXX XXXX)"
                    placeholderTextColor={COLORS.neutral[400]}
                    className="bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 h-10 mb-2.5 text-sm text-neutral-900"
                  />
                  <View className="flex-row gap-1.5 mb-2.5">
                    {POLICE_STATUSES.map((ps) => (
                      <TouchableOpacity
                        key={ps.value}
                        onPress={() => setPoliceVerificationStatus(ps.value)}
                        className={`flex-1 py-2 rounded-xl border items-center ${
                          policeVerificationStatus === ps.value ? 'bg-primary-50 border-primary-600' : 'bg-neutral-50 border-neutral-200'
                        }`}
                      >
                        <Text className={`text-[10px] font-bold ${policeVerificationStatus === ps.value ? 'text-primary-800' : 'text-neutral-600'}`}>
                          {ps.label}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                  <TextInput
                    value={permanentAddress}
                    onChangeText={setPermanentAddress}
                    placeholder="Permanent Home City / State (e.g. Patna, Bihar)"
                    placeholderTextColor={COLORS.neutral[400]}
                    className="bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 h-10 mb-3.5 text-sm text-neutral-900"
                  />

                  <Text className="text-xs font-black text-neutral-800 uppercase tracking-wider mb-2 pt-2 border-t border-neutral-100">
                    Emergency / Guardian Contact
                  </Text>
                  <TextInput
                    value={guardianName}
                    onChangeText={setGuardianName}
                    placeholder="Guardian Full Name"
                    placeholderTextColor={COLORS.neutral[400]}
                    className="bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 h-10 mb-2.5 text-sm text-neutral-900"
                  />
                  <View className="flex-row gap-2.5">
                    <TextInput
                      value={guardianPhone}
                      onChangeText={(v) => setGuardianPhone(v.replace(/\D/g, '').slice(0, 10))}
                      keyboardType="numeric"
                      maxLength={10}
                      placeholder="Guardian Phone"
                      placeholderTextColor={COLORS.neutral[400]}
                      className="flex-1 bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 h-10 text-sm text-neutral-900"
                    />
                    <TextInput
                      value={guardianRelation}
                      onChangeText={setGuardianRelation}
                      placeholder="Relation (Father)"
                      placeholderTextColor={COLORS.neutral[400]}
                      className="flex-1 bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 h-10 text-sm text-neutral-900"
                    />
                  </View>
                </View>
              )}
            </View>
          )}

          {step === 2 && (
            <View className="bg-white rounded-2xl p-4 border border-neutral-200/80" style={SHADOWS.card}>
              <View className="flex-row items-center justify-between mb-3">
                <View className="flex-row items-center gap-2.5 flex-1">
                  <View className="w-10 h-10 rounded-xl bg-primary-50 items-center justify-center border border-primary-100">
                    <BedDouble size={19} color={COLORS.primary[600]} />
                  </View>
                  <View className="flex-1">
                    <Text className="text-sm font-black text-neutral-900">Choose a Bed</Text>
                    <Text className="text-[11px] text-neutral-500">Tap any vacant bed to assign &amp; auto-fill rent</Text>
                  </View>
                </View>
                <TouchableOpacity
                  onPress={() => router.push(`${base}/manage/${id}/add-room` as any)}
                  className="bg-primary-50 border border-primary-200 px-2.5 py-1.5 rounded-full flex-row items-center gap-1"
                >
                  <Plus size={12} color={COLORS.primary[700]} />
                  <Text className="text-[11px] font-bold text-primary-700">Room</Text>
                </TouchableOpacity>
              </View>

              <View className="flex-row flex-wrap items-center gap-4 pb-3 mb-3 border-b border-neutral-100">
                <View className="flex-row items-center gap-1.5">
                  <View className="w-3.5 h-3.5 rounded border-2 border-primary-400 bg-white" />
                  <Text className="text-xs font-medium text-neutral-600">Vacant</Text>
                </View>
                <View className="flex-row items-center gap-1.5">
                  <View className="w-3.5 h-3.5 rounded bg-primary-600" />
                  <Text className="text-xs font-medium text-neutral-600">Selected</Text>
                </View>
                <View className="flex-row items-center gap-1.5">
                  <View className="w-3.5 h-3.5 rounded bg-neutral-200" />
                  <Text className="text-xs font-medium text-neutral-600">Occupied</Text>
                </View>
              </View>

              {loadingRooms || loadingMap ? (
                <View className="py-10 items-center">
                  <ActivityIndicator size="large" color={COLORS.primary[600]} />
                </View>
              ) : !rooms || rooms.length === 0 ? (
                <View className="py-6 items-center">
                  <Text className="text-sm font-bold text-neutral-800 mb-1">No rooms added yet</Text>
                  <Text className="text-xs text-neutral-500 text-center mb-3">
                    Create a room now to assign beds, or continue and assign later.
                  </Text>
                  <TouchableOpacity
                    onPress={() => router.push(`${base}/manage/${id}/add-room` as any)}
                    className="bg-primary-600 px-4 py-2.5 rounded-xl flex-row items-center gap-1.5"
                  >
                    <Plus size={14} color="#fff" />
                    <Text className="text-white text-xs font-bold">Create First Room</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                rooms.map((r: any) => {
                  const roomBeds = roomBedsMap[r.id] || [];
                  const vacantCount = roomBeds.filter((b: any) => !b.isOccupied).length;
                  return (
                    <View key={r.id} className="mb-4">
                      <View className="flex-row items-center justify-between mb-2">
                        <View className="flex-row items-center gap-1.5">
                          <DoorOpen size={14} color={COLORS.neutral[600]} />
                          <Text className="text-xs font-black text-neutral-900">
                            Room {r.name} • ₹{(r.price || 0).toLocaleString('en-IN')}/mo
                          </Text>
                        </View>
                        <Text className="text-[11px] font-bold text-neutral-500">{vacantCount} vacant</Text>
                      </View>

                      <View className="flex-row flex-wrap gap-2">
                        {roomBeds.map((b: any) => {
                          const isSelected = bedId === String(b.id);
                          return (
                            <TouchableOpacity
                              key={b.id}
                              disabled={b.isOccupied}
                              onPress={() => handleSelectBed(r, b)}
                              className={`w-[23%] py-2.5 rounded-xl items-center justify-center border ${
                                isSelected
                                  ? 'bg-primary-600 border-primary-600'
                                  : b.isOccupied
                                  ? 'bg-neutral-100 border-neutral-200 opacity-60'
                                  : 'bg-white border-primary-300'
                              }`}
                            >
                              {b.isOccupied ? (
                                <User size={14} color={COLORS.neutral[400]} />
                              ) : (
                                <BedDouble size={14} color={isSelected ? '#fff' : COLORS.primary[600]} />
                              )}
                              <Text
                                className={`text-[11px] font-black mt-1 ${
                                  isSelected ? 'text-white' : b.isOccupied ? 'text-neutral-400' : 'text-primary-800'
                                }`}
                                numberOfLines={1}
                              >
                                {b.name}
                              </Text>
                            </TouchableOpacity>
                          );
                        })}
                      </View>
                    </View>
                  );
                })
              )}
            </View>
          )}

          {step === 3 && (
            <View className="bg-white rounded-2xl p-4 border border-neutral-200/80" style={SHADOWS.card}>
              <View className="flex-row items-center gap-2.5 mb-3">
                <View className="w-10 h-10 rounded-xl bg-primary-50 items-center justify-center border border-primary-100">
                  <Wallet size={19} color={COLORS.primary[600]} />
                </View>
                <View className="flex-1">
                  <Text className="text-sm font-black text-neutral-900">Rent, Move-in &amp; Plan</Text>
                  <Text className="text-[11px] text-neutral-500">Confirm monthly rent, due date &amp; deposit</Text>
                </View>
              </View>

              <View className="bg-primary-50 border border-primary-100 rounded-xl p-3 mb-3.5">
                <Text className="text-xs font-bold text-primary-900">
                  {name} • +91 {phone}
                </Text>
                <Text className="text-xs text-primary-700 mt-0.5">
                  {selectedRoomName ? `Room ${selectedRoomName} • ${selectedBedName || 'Bed assigned'}` : 'Bed can be assigned later'}
                </Text>
              </View>

              <View className="flex-row gap-2.5 mb-3">
                <View className="flex-1">
                  <Text className="text-[11px] font-bold text-neutral-600 mb-1">Monthly Rent (₹) *</Text>
                  <View className="flex-row items-center bg-neutral-50 border border-neutral-200 rounded-xl px-3 h-11">
                    <IndianRupee size={14} color={COLORS.neutral[500]} />
                    <TextInput
                      className="flex-1 ml-1 text-neutral-900 font-bold text-sm"
                      placeholder="6000"
                      keyboardType="numeric"
                      value={monthlyRent}
                      onChangeText={(v) => setMonthlyRent(v.replace(/\D/g, ''))}
                    />
                  </View>
                </View>
                <View className="flex-1">
                  <Text className="text-[11px] font-bold text-neutral-600 mb-1">Deposit (₹)</Text>
                  <View className="flex-row items-center bg-neutral-50 border border-neutral-200 rounded-xl px-3 h-11">
                    <IndianRupee size={14} color={COLORS.neutral[500]} />
                    <TextInput
                      className="flex-1 ml-1 text-neutral-900 font-bold text-sm"
                      placeholder="5000"
                      keyboardType="numeric"
                      value={securityDeposit}
                      onChangeText={(v) => setSecurityDeposit(v.replace(/\D/g, ''))}
                    />
                  </View>
                </View>
              </View>

              <View className="flex-row gap-2.5 mb-3">
                <View className="flex-1">
                  <Text className="text-[11px] font-bold text-neutral-600 mb-1">Move-In Date (YYYY-MM-DD)</Text>
                  <TextInput
                    className="bg-neutral-50 border border-neutral-200 rounded-xl px-3 h-11 text-neutral-900 font-semibold text-xs"
                    placeholder="2026-12-06"
                    value={moveInDate}
                    onChangeText={setMoveInDate}
                  />
                </View>
                <View className="flex-1">
                  <Text className="text-[11px] font-bold text-neutral-600 mb-1">Rent Due Day (1-28)</Text>
                  <TextInput
                    className="bg-neutral-50 border border-neutral-200 rounded-xl px-3 h-11 text-neutral-900 font-bold text-sm"
                    placeholder="5"
                    keyboardType="numeric"
                    maxLength={2}
                    value={rentDueDay}
                    onChangeText={(v) => setRentDueDay(v.replace(/\D/g, ''))}
                  />
                </View>
              </View>

              <Text className="text-[11px] font-bold text-neutral-600 mb-1.5">Vehicle (Optional)</Text>
              <View className="flex-row gap-2 mb-2.5">
                {[
                  { value: 'NONE' as const, label: 'None' },
                  { value: 'TWO_WHEELER' as const, label: '2-Wheeler' },
                  { value: 'FOUR_WHEELER' as const, label: '4-Wheeler' },
                ].map((v) => (
                  <TouchableOpacity
                    key={v.value}
                    onPress={() => setVehicleType(v.value)}
                    className={`flex-1 py-2 rounded-xl border items-center ${
                      vehicleType === v.value ? 'bg-primary-600 border-primary-600' : 'bg-neutral-50 border-neutral-200'
                    }`}
                  >
                    <Text className={`text-xs font-bold ${vehicleType === v.value ? 'text-white' : 'text-neutral-700'}`}>
                      {v.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {vehicleType !== 'NONE' && (
                <TextInput
                  value={vehicleNumber}
                  onChangeText={setVehicleNumber}
                  placeholder="Vehicle Number (e.g. UP16AB1234)"
                  autoCapitalize="characters"
                  className="bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 h-11 text-sm font-semibold text-neutral-900"
                />
              )}
            </View>
          )}
        </ScrollView>

        <View className="px-4 py-3 border-t border-neutral-200 bg-white flex-row items-center justify-between gap-3">
          <View className="flex-1">
            <Text className="text-xs font-black text-neutral-900" numberOfLines={1}>
              {selectedBedName ? `${selectedBedName} selected` : step === 1 ? 'Step 1: Resident' : 'No bed selected'}
            </Text>
            <Text className="text-[11px] text-neutral-500" numberOfLines={1}>
              {selectedRoomName ? `Room ${selectedRoomName}` : 'Pick a vacant bed or skip'}
            </Text>
          </View>

          {step < 3 ? (
            <TouchableOpacity
              onPress={handleNext}
              className="bg-primary-600 px-5 py-3 rounded-xl flex-row items-center gap-1.5"
            >
              <Text className="text-white font-bold text-sm">{step === 1 ? 'Choose Bed' : 'Rent & Plan'}</Text>
              <ArrowRight size={15} color="#fff" />
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              onPress={handleSave}
              disabled={isLoading}
              className={`px-5 py-3 rounded-xl flex-row items-center gap-1.5 ${isLoading ? 'bg-neutral-400' : 'bg-primary-600'}`}
            >
              <Check size={15} color="#fff" />
              <Text className="text-white font-bold text-sm">{isLoading ? 'Saving...' : 'Onboard'}</Text>
            </TouchableOpacity>
          )}
        </View>
      </KeyboardAvoidingView>

      {/* Bulk Import Modal */}
      <Modal visible={bulkModal} animationType="slide" transparent>
        <View className="flex-1 bg-black/50 justify-end">
          <View className="bg-white rounded-t-3xl p-6 pb-8">
            <View className="flex-row justify-between items-center mb-3">
              <View>
                <Text className="text-lg font-black text-neutral-900">Bulk Import Residents</Text>
                <Text className="text-xs text-neutral-500">One resident per line: Name, 10-digit Phone, Monthly Rent</Text>
              </View>
              <TouchableOpacity onPress={() => setBulkModal(false)}>
                <X size={20} color={COLORS.neutral[700]} />
              </TouchableOpacity>
            </View>
            <View className="bg-primary-50 border border-primary-100 rounded-xl p-3 mb-3">
              <Text className="text-[11px] font-semibold text-primary-900">
                Example:{'\n'}Rahul Sharma, 9876543210, 6500{'\n'}Aman Verma, 9123456789, 5500
              </Text>
            </View>
            <TextInput
              value={bulkText}
              onChangeText={setBulkText}
              multiline
              textAlignVertical="top"
              placeholder="Paste tenant list here..."
              placeholderTextColor={COLORS.neutral[400]}
              className="bg-neutral-50 border border-neutral-200 rounded-2xl p-4 min-h-[150px] text-neutral-900 mb-4"
            />
            <TouchableOpacity
              onPress={handleBulkImport}
              disabled={importing}
              className="bg-primary-600 py-3.5 rounded-2xl items-center"
            >
              <Text className="text-white font-bold">{importing ? 'Importing...' : 'Import Residents'}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
