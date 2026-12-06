import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, TextInput, ScrollView, Alert, ActivityIndicator, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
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
  Lock,
  IndianRupee,
  Upload,
  ChevronRight,
  CheckCircle2,
  X,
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

export default function AddTenant() {
  const { id, roomId: initialRoomId, bedId: initialBedId } = useLocalSearchParams();
  const router = useRouter();
  const queryClient = useQueryClient();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [roomId, setRoomId] = useState((initialRoomId as string) || '');
  const [bedId, setBedId] = useState((initialBedId as string) || '');
  const [selectedBedName, setSelectedBedName] = useState('');
  const [selectedRoomName, setSelectedRoomName] = useState('');
  const [monthlyRent, setMonthlyRent] = useState('');
  const [securityDeposit, setSecurityDeposit] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [lookupStatus, setLookupStatus] = useState<string | null>(null);
  const [bulkModal, setBulkModal] = useState(false);
  const [bulkText, setBulkText] = useState('');
  const [importing, setImporting] = useState(false);

  const handlePhoneChange = async (raw: string) => {
    const clean = raw.replace(/\D/g, '').slice(0, 10);
    setPhone(clean);
    if (clean.length < 10) {
      setLookupStatus(null);
      return;
    }
    try {
      const res = await lookupRegisteredTenant(clean);
      if (res?.found && res?.user) {
        if (!name.trim() && res.user.name) setName(res.user.name);
        if (!email.trim() && res.user.email) setEmail(res.user.email);
        if (res.user.isExistingTenant && res.user.currentStay) {
          setLookupStatus(
            `Registered user found • Currently staying at ${res.user.currentStay.pgTitle}`
          );
        } else {
          setLookupStatus(`Verified PG Sathi account found: ${res.user.name || clean}`);
        }
      } else {
        setLookupStatus(null);
      }
    } catch {
      setLookupStatus(null);
    }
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

  // Load beds for all rooms so visual bed map displays across all rooms cleanly
  const [roomBedsMap, setRoomBedsMap] = useState<Record<number, any[]>>({});
  const [loadingMap, setLoadingMap] = useState(false);

  useEffect(() => {
    let active = true;
    const loadAllBeds = async () => {
      if (!rooms || rooms.length === 0) return;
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
    if (room.price) {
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
      queryClient.invalidateQueries({ queryKey: ['owner-analytics'] });
      Alert.alert('Tenant Added!', `${name.trim()} has been onboarded.`, [{ text: 'OK', onPress: () => router.back() }]);
    } catch (err: any) {
      Alert.alert('Error', extractErrorMessage(err, 'Failed to add tenant'));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView edges={['top', 'bottom']} className="flex-1 bg-canvas">
      <ScreenHeader
        title="Add Tenant"
        subtitle={pg?.title || 'Resident Onboarding'}
        onBack={() => (step > 1 ? setStep((step - 1) as 1 | 2) : router.back())}
      />

      {/* 1 → 2 → 3 Stepper Bar matching Screenshot 31-35 */}
      <View className="bg-white px-6 py-3.5 border-b border-neutral-200 flex-row items-center justify-between">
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
                  className={`w-8 h-8 rounded-full items-center justify-center mb-1 ${
                    active || done ? 'bg-primary-600' : 'bg-neutral-100 border border-neutral-200'
                  }`}
                >
                  {done ? (
                    <Check size={14} color="#fff" />
                  ) : (
                    <Text className={`text-xs font-black ${active ? 'text-white' : 'text-neutral-500'}`}>{s.num}</Text>
                  )}
                </View>
                <Text className={`text-[11px] font-bold ${active || done ? 'text-primary-700' : 'text-neutral-400'}`}>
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

      <ScrollView className="flex-1 px-4 pt-4" contentContainerStyle={{ paddingBottom: 32 }} showsVerticalScrollIndicator={false}>
        {step === 1 && (
          <View>
            {/* Bulk Upload Residents Banner matching Screenshot 31 */}
            <TouchableOpacity
              onPress={() => setBulkModal(true)}
              className="bg-white rounded-3xl p-4 border border-neutral-200/80 mb-4 flex-row items-center justify-between"
              style={SHADOWS.card}
            >
              <View className="flex-row items-center flex-1 pr-3">
                <View className="w-11 h-11 rounded-2xl bg-primary-50 border border-primary-100 items-center justify-center mr-3">
                  <Upload size={19} color={COLORS.primary[600]} />
                </View>
                <View className="flex-1">
                  <Text className="text-sm font-black text-neutral-900">Bulk upload residents</Text>
                  <Text className="text-xs text-neutral-500 mt-0.5">
                    Import multiple tenants at once in seconds
                  </Text>
                </View>
              </View>
              <ChevronRight size={17} color={COLORS.neutral[400]} />
            </TouchableOpacity>

            <View className="bg-white rounded-3xl p-5 border border-neutral-200/80 mb-4" style={SHADOWS.card}>
              <View className="flex-row items-center gap-3 mb-4">
                <View className="w-11 h-11 rounded-2xl bg-primary-50 items-center justify-center border border-primary-100">
                  <UserPlus size={20} color={COLORS.primary[600]} />
                </View>
                <View className="flex-1">
                  <Text className="text-base font-black text-neutral-900">Resident details</Text>
                  <Text className="text-xs text-neutral-500">Phone number and name for digital receipts</Text>
                </View>
              </View>

              <Text className="text-xs font-bold text-neutral-600 mb-1.5">Tenant Phone Number *</Text>
              <View className="flex-row items-center bg-neutral-50 border border-neutral-200 rounded-2xl px-4 h-12 mb-3.5">
                <Phone size={16} color={COLORS.neutral[500]} />
                <Text className="text-sm font-bold text-neutral-700 mx-2">+91</Text>
                <View className="w-px h-5 bg-neutral-200 mr-2.5" />
                <TextInput
                  className="flex-1 text-neutral-900 font-medium"
                  placeholder="10-digit mobile number"
                  placeholderTextColor={COLORS.neutral[400]}
                  keyboardType="numeric"
                  maxLength={10}
                  value={phone}
                  onChangeText={handlePhoneChange}
                />
              </View>
              {lookupStatus && (
                <View className="bg-green-50 border border-green-200 rounded-xl px-3 py-2 mb-3.5 flex-row items-center gap-2">
                  <CheckCircle2 size={14} color="#16a34a" />
                  <Text className="text-xs font-bold text-green-800 flex-1">{lookupStatus}</Text>
                </View>
              )}

              <Text className="text-xs font-bold text-neutral-600 mb-1.5">Tenant Name *</Text>
              <View className="flex-row items-center bg-neutral-50 border border-neutral-200 rounded-2xl px-4 h-12 mb-3.5">
                <User size={16} color={COLORS.neutral[500]} />
                <TextInput
                  className="flex-1 ml-2.5 text-neutral-900 font-medium"
                  placeholder="Enter tenant full name"
                  placeholderTextColor={COLORS.neutral[400]}
                  value={name}
                  onChangeText={setName}
                />
              </View>

              <Text className="text-xs font-bold text-neutral-600 mb-1.5">Email (Optional)</Text>
              <View className="flex-row items-center bg-neutral-50 border border-neutral-200 rounded-2xl px-4 h-12">
                <Mail size={16} color={COLORS.neutral[500]} />
                <TextInput
                  className="flex-1 ml-2.5 text-neutral-900 font-medium"
                  placeholder="amit@example.com"
                  placeholderTextColor={COLORS.neutral[400]}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  value={email}
                  onChangeText={setEmail}
                />
              </View>
            </View>

            <View className="bg-white rounded-3xl p-4 border border-neutral-200/80 flex-row items-center gap-3 opacity-75" style={SHADOWS.card}>
              <View className="w-10 h-10 rounded-xl bg-neutral-100 items-center justify-center">
                <Lock size={16} color={COLORS.neutral[500]} />
              </View>
              <Text className="text-xs text-neutral-500 flex-1">
                Next step: Pick a vacant bed from your live Bed Map & set monthly rent.
              </Text>
            </View>
          </View>
        )}

        {step === 2 && (
          <View className="bg-white rounded-3xl p-5 border border-neutral-200/80" style={SHADOWS.card}>
            <View className="flex-row items-center gap-3 mb-4">
              <View className="w-11 h-11 rounded-2xl bg-primary-50 items-center justify-center border border-primary-100">
                <BedDouble size={20} color={COLORS.primary[600]} />
              </View>
              <View className="flex-1">
                <Text className="text-base font-black text-neutral-900">Choose a bed</Text>
                <Text className="text-xs text-neutral-500">Tap a vacant bed on the bed map</Text>
              </View>
            </View>

            {/* Legend matching Screenshot 32 */}
            <View className="flex-row flex-wrap items-center gap-4 pb-3.5 mb-4 border-b border-neutral-100">
              <View className="flex-row items-center gap-1.5">
                <View className="w-4 h-4 rounded border-2 border-primary-400 bg-white" />
                <Text className="text-xs font-medium text-neutral-600">Vacant</Text>
              </View>
              <View className="flex-row items-center gap-1.5">
                <View className="w-4 h-4 rounded bg-primary-600" />
                <Text className="text-xs font-medium text-neutral-600">Selected</Text>
              </View>
              <View className="flex-row items-center gap-1.5">
                <View className="w-4 h-4 rounded bg-neutral-200" />
                <Text className="text-xs font-medium text-neutral-600">Occupied</Text>
              </View>
            </View>

            {loadingRooms || loadingMap ? (
              <View className="py-10 items-center">
                <ActivityIndicator size="large" color={COLORS.primary[600]} />
              </View>
            ) : !rooms || rooms.length === 0 ? (
              <View className="py-6 items-center">
                <Text className="text-sm font-bold text-neutral-800 mb-1">No rooms set up yet</Text>
                <Text className="text-xs text-neutral-500 text-center">
                  You can continue without selecting a bed, or add a room first from Rooms & Beds.
                </Text>
              </View>
            ) : (
              rooms.map((r: any) => {
                const roomBeds = roomBedsMap[r.id] || [];
                const vacantCount = roomBeds.filter((b: any) => !b.isOccupied).length;
                return (
                  <View key={r.id} className="mb-5">
                    <View className="flex-row items-center justify-between mb-2.5">
                      <View className="flex-row items-center gap-1.5">
                        <DoorOpen size={15} color={COLORS.neutral[600]} />
                        <Text className="text-sm font-black text-neutral-900">
                          Room {r.name} • ₹{(r.price || 0).toLocaleString('en-IN')}/mo
                        </Text>
                      </View>
                      <Text className="text-xs font-bold text-neutral-500">{vacantCount} vacant</Text>
                    </View>

                    <View className="flex-row flex-wrap gap-2">
                      {roomBeds.map((b: any) => {
                        const isSelected = bedId === String(b.id);
                        return (
                          <TouchableOpacity
                            key={b.id}
                            disabled={b.isOccupied}
                            onPress={() => handleSelectBed(r, b)}
                            className={`w-[23%] py-3 rounded-2xl items-center justify-center border ${
                              isSelected
                                ? 'bg-primary-600 border-primary-600'
                                : b.isOccupied
                                ? 'bg-neutral-100 border-neutral-200 opacity-60'
                                : 'bg-white border-primary-300'
                            }`}
                          >
                            {b.isOccupied ? (
                              <User size={15} color={COLORS.neutral[400]} />
                            ) : (
                              <BedDouble size={15} color={isSelected ? '#fff' : COLORS.primary[600]} />
                            )}
                            <Text
                              className={`text-xs font-black mt-1 ${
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
          <View className="bg-white rounded-3xl p-5 border border-neutral-200/80" style={SHADOWS.card}>
            <View className="flex-row items-center gap-3 mb-4">
              <View className="w-11 h-11 rounded-2xl bg-primary-50 items-center justify-center border border-primary-100">
                <Wallet size={20} color={COLORS.primary[600]} />
              </View>
              <View className="flex-1">
                <Text className="text-base font-black text-neutral-900">Rent & Plan</Text>
                <Text className="text-xs text-neutral-500">Confirm monthly rent & security deposit</Text>
              </View>
            </View>

            <View className="bg-primary-50 border border-primary-100 rounded-2xl p-3.5 mb-4">
              <Text className="text-xs font-bold text-primary-900">
                {name} • +91 {phone}
              </Text>
              <Text className="text-xs text-primary-700 mt-0.5">
                {selectedRoomName ? `Room ${selectedRoomName} • Bed ${selectedBedName}` : 'Bed can be assigned later'}
              </Text>
            </View>

            <Text className="text-xs font-bold text-neutral-600 mb-1.5">Monthly Rent (₹) *</Text>
            <View className="flex-row items-center bg-neutral-50 border border-neutral-200 rounded-2xl px-4 h-12 mb-4">
              <IndianRupee size={15} color={COLORS.neutral[500]} />
              <TextInput
                className="flex-1 ml-2 text-neutral-900 font-bold"
                placeholder="6000"
                placeholderTextColor={COLORS.neutral[400]}
                keyboardType="numeric"
                value={monthlyRent}
                onChangeText={setMonthlyRent}
              />
            </View>

            <Text className="text-xs font-bold text-neutral-600 mb-1.5">Security Deposit (₹)</Text>
            <View className="flex-row items-center bg-neutral-50 border border-neutral-200 rounded-2xl px-4 h-12">
              <IndianRupee size={15} color={COLORS.neutral[500]} />
              <TextInput
                className="flex-1 ml-2 text-neutral-900 font-bold"
                placeholder="5000"
                placeholderTextColor={COLORS.neutral[400]}
                keyboardType="numeric"
                value={securityDeposit}
                onChangeText={setSecurityDeposit}
              />
            </View>
          </View>
        )}
      </ScrollView>

      {/* Sticky Footer matching Screenshots 31-35 */}
      <View className="px-5 py-3.5 border-t border-neutral-200 bg-white flex-row items-center justify-between gap-3">
        <View className="flex-1">
          <Text className="text-xs font-black text-neutral-900" numberOfLines={1}>
            {selectedBedName ? `Bed ${selectedBedName} selected` : step === 1 ? 'Step 1: Resident' : 'No bed selected'}
          </Text>
          <Text className="text-[11px] text-neutral-500" numberOfLines={1}>
            {selectedRoomName ? `Room ${selectedRoomName}` : 'Pick a vacant bed or skip'}
          </Text>
        </View>

        {step < 3 ? (
          <TouchableOpacity
            onPress={handleNext}
            className="bg-primary-600 px-5 py-3 rounded-2xl flex-row items-center gap-1.5"
          >
            <Text className="text-white font-bold text-sm">{step === 1 ? 'Choose bed' : 'Rent & plan'}</Text>
            <ArrowRight size={15} color="#fff" />
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            onPress={handleSave}
            disabled={isLoading}
            className={`px-5 py-3 rounded-2xl flex-row items-center gap-1.5 ${isLoading ? 'bg-neutral-400' : 'bg-primary-600'}`}
          >
            <Check size={15} color="#fff" />
            <Text className="text-white font-bold text-sm">{isLoading ? 'Saving...' : 'Onboard'}</Text>
          </TouchableOpacity>
        )}
      </View>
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
