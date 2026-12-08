import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  TouchableOpacity,
  Linking,
  Alert,
  Modal,
  TextInput,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  fetchListingById,
  toggleSaveListing,
  submitListingLead,
  bookListingVisit,
  submitListingReview,
} from '../../../src/services/listingService';
import { extractErrorMessage, resolveImageUrl, buildWhatsAppUrl } from '../../../src/services/api';
import { useAuthStore } from '../../../src/store/authStore';
import {
  ArrowLeft,
  MapPin,
  CheckCircle,
  ShieldCheck,
  Wifi,
  Car,
  Utensils,
  Shirt,
  Brush,
  Clock,
  Shield,
  Users,
  Home,
  IndianRupee,
  Heart,
  Star,
  Calendar,
  MessageSquare,
  MessageCircle,
  X,
  Phone,
  BedDouble,
} from 'lucide-react-native';
import { Skeleton } from '../../../src/components/Skeleton';
import { COLORS, SHADOWS } from '../../../src/theme/tokens';

const amenityIcons: Record<string, any> = {
  wifi: Wifi,
  parking: Car,
  food: Utensils,
  laundry: Shirt,
  cleaning: Brush,
};

export default function ListingDetails() {
  const { id } = useLocalSearchParams();
  const listingId = String(Array.isArray(id) ? id[0] : id || '');
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user, isAuthenticated } = useAuthStore();
  const insets = useSafeAreaInsets();
  const { width: SCREEN_WIDTH } = useWindowDimensions();

  const [photoIndex, setPhotoIndex] = useState(0);
  const [failedPhotoMap, setFailedPhotoMap] = useState<Record<number, boolean>>({});
  const [enquiryModal, setEnquiryModal] = useState(false);
  const [visitModal, setVisitModal] = useState(false);
  const [reviewModal, setReviewModal] = useState(false);

  const [leadName, setLeadName] = useState(user?.name || '');
  const [leadPhone, setLeadPhone] = useState(user?.phone || '');
  const [leadMessage, setLeadMessage] = useState('');
  const [selectedRoom, setSelectedRoom] = useState<any>(null);
  const [selectedBedName, setSelectedBedName] = useState<string>('');
  const [moveInDate, setMoveInDate] = useState(new Date(Date.now() + 86400000).toISOString().split('T')[0]);
  const [visitDate, setVisitDate] = useState(new Date(Date.now() + 86400000).toISOString().split('T')[0]);
  const [rating, setRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [authGateModal, setAuthGateModal] = useState(false);
  const [authGateAction, setAuthGateAction] = useState('contact the PG owner');

  useEffect(() => {
    if (user?.name && !leadName) setLeadName(user.name);
    if (user?.phone && !leadPhone) setLeadPhone(user.phone);
  }, [user?.name, user?.phone]);

  const requireTenantAuth = (actionLabel: string, onAllowed: () => void) => {
    if (!isAuthenticated) {
      setAuthGateAction(actionLabel);
      setAuthGateModal(true);
      return;
    }
    onAllowed();
  };

  const { data: pg, isLoading, error } = useQuery({
    queryKey: ['listing', listingId],
    queryFn: () => fetchListingById(listingId),
    enabled: Boolean(listingId),
  });

  const handleSave = async () => {
    if (!isAuthenticated) {
      return Alert.alert('Login Required', 'Please login to save this PG.', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Login', onPress: () => router.push('/(auth)/login') },
      ]);
    }
    try {
      const res = await toggleSaveListing(listingId);
      queryClient.setQueryData(['listing', listingId], (old: any) => (old ? { ...old, isSaved: res.saved } : old));
      queryClient.invalidateQueries({ queryKey: ['tenant-saved'] });
    } catch {
      Alert.alert('Error', 'Could not update saved status.');
    }
  };

  const handleCallOwner = () => {
    requireTenantAuth('call the PG owner', () => {
      const phone = pg?.owner?.whatsappNumber || pg?.owner?.phone;
      if (!phone) return setEnquiryModal(true);
      Linking.openURL(`tel:${phone}`);
    });
  };

  const handleWhatsAppOwner = () => {
    requireTenantAuth('WhatsApp the PG owner', () => {
      const phone = pg?.owner?.whatsappNumber || pg?.owner?.phone;
      const url = buildWhatsAppUrl(phone, `Hi, I am interested in ${pg.title} listed on PGSathi.`);
      if (!url) return setEnquiryModal(true);
      Linking.openURL(url);
    });
  };

  const openRoomBooking = (room: any, bedName?: string) => {
    requireTenantAuth('request a room booking', () => {
      setSelectedRoom(room);
      setSelectedBedName(bedName || room?.vacantBeds?.[0]?.name || '');
      setEnquiryModal(true);
    });
  };

  const handleSubmitLead = async () => {
    if (!leadName.trim() || leadPhone.replace(/\D/g, '').length !== 10) {
      return Alert.alert('Invalid Input', 'Please enter your name and valid 10-digit phone number.');
    }
    const isBooking = Boolean(selectedRoom);
    setSubmitting(true);
    try {
      await submitListingLead({
        listingId: Number(listingId),
        name: leadName.trim(),
        phone: leadPhone.replace(/\D/g, ''),
        message: leadMessage.trim() || undefined,
        moveInDate: isBooking ? moveInDate.trim() || undefined : undefined,
        roomName: selectedRoom?.name,
        bedName: isBooking && selectedBedName ? selectedBedName : undefined,
        monthlyRent: selectedRoom?.price ? Number(selectedRoom.price) : undefined,
      });
      setEnquiryModal(false);
      setSelectedRoom(null);
      setSelectedBedName('');
      setLeadMessage('');
      Alert.alert(
        isBooking ? 'Booking Request Sent' : 'Enquiry Sent',
        isBooking
          ? 'Your vacant room booking request is visible in the owner\'s Enquiries inbox.'
          : 'The PG owner has received your enquiry and will contact you soon.'
      );
    } catch (err: any) {
      Alert.alert('Error', extractErrorMessage(err, 'Failed to submit enquiry'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleBookVisit = async () => {
    if (!leadName.trim() || leadPhone.replace(/\D/g, '').length !== 10) {
      return Alert.alert('Invalid Input', 'Please enter your name and valid 10-digit phone number.');
    }
    setSubmitting(true);
    try {
      await bookListingVisit({
        listingId: Number(listingId),
        name: leadName.trim(),
        phone: leadPhone.replace(/\D/g, ''),
        visitDate,
      });
      setVisitModal(false);
      queryClient.invalidateQueries({ queryKey: ['tenant-bookings'] });
      Alert.alert('Visit Scheduled', `Your visit for ${visitDate} has been requested!`);
    } catch (err: any) {
      Alert.alert('Error', extractErrorMessage(err, 'Failed to schedule visit'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmitReview = async () => {
    if (!isAuthenticated) {
      setReviewModal(false);
      return router.push('/(auth)/login');
    }
    setSubmitting(true);
    try {
      await submitListingReview(listingId, { rating, comment: reviewComment });
      setReviewModal(false);
      setReviewComment('');
      queryClient.invalidateQueries({ queryKey: ['listing', listingId] });
      Alert.alert('Thank you!', 'Your review has been posted.');
    } catch (err: any) {
      Alert.alert('Error', extractErrorMessage(err, 'Failed to submit review'));
    } finally {
      setSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 bg-canvas" edges={['bottom']}>
        <View className="relative">
          <Skeleton height={288} borderRadius={0} />
          <TouchableOpacity
            onPress={() => router.back()}
            style={{ top: insets.top + 8, left: 16, ...SHADOWS.card }}
            className="absolute w-10 h-10 bg-white/95 rounded-full items-center justify-center"
          >
            <ArrowLeft size={20} color={COLORS.neutral[900]} />
          </TouchableOpacity>
        </View>
        <View className="p-5 -mt-6 bg-canvas rounded-t-3xl">
          <Skeleton width="80%" height={32} style={{ marginBottom: 8 }} />
          <Skeleton width="60%" height={16} style={{ marginBottom: 24 }} />
          <Skeleton width="100%" height={90} borderRadius={16} />
        </View>
      </SafeAreaView>
    );
  }

  if (error || !pg) {
    return (
      <SafeAreaView className="flex-1 bg-canvas justify-center items-center px-6" edges={['top', 'bottom']}>
        <Text className="text-red-500 font-bold text-base mb-2">Error loading PG details</Text>
        <Text className="text-neutral-500 text-xs text-center mb-5">
          Please check your connection or go back to browse other PGs.
        </Text>
        <TouchableOpacity onPress={() => router.back()} className="bg-primary-600 px-6 py-3 rounded-xl">
          <Text className="text-white font-bold">Go Back</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const photos = pg.photos && pg.photos.length > 0 ? pg.photos : [{ url: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800&q=80' }];
  const location = `${pg.locality?.name || ''}, ${pg.city?.name || ''}`.replace(/^, /, '');
  const genderLabel = pg.genderAllowed === 'BOYS' ? 'Boys' : pg.genderAllowed === 'GIRLS' ? 'Girls' : 'Co-ed';
  const reviews = pg.reviews || [];
  const avgRating =
    reviews.length > 0 ? (reviews.reduce((s: number, r: any) => s + r.rating, 0) / reviews.length).toFixed(1) : null;

  const rules = [
    { label: 'Food Included', value: Boolean(pg.foodIncluded), icon: Utensils },
    { label: 'Laundry Service', value: Boolean(pg.laundryService), icon: Shirt },
    { label: 'Room Cleaning', value: Boolean(pg.roomCleaning), icon: Brush },
    { label: 'Parking Available', value: Boolean(pg.parking), icon: Car },
    { label: 'No Notice Period', value: !pg.noticePeriod, icon: Clock },
    { label: 'No Gate Closing Time', value: !pg.gateClosingTime, icon: Shield },
    { label: 'Guardians Stay Allowed', value: !pg.noGuardiansStay, icon: Users },
    { label: 'No Rent Lock-in', value: !pg.rentLockIn, icon: Home },
  ];

  const hasExtraCharges = Boolean(pg.electricityCharge || pg.maintenanceCharge || pg.foodCharge || pg.setupFee);

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.canvas }}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Full-width Photo Gallery */}
        <View style={{ width: SCREEN_WIDTH, height: 288, backgroundColor: '#e2e8f0', position: 'relative' }}>
          <ScrollView
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            style={{ width: SCREEN_WIDTH, height: 288 }}
            onMomentumScrollEnd={(e) => {
              const idx = Math.round(e.nativeEvent.contentOffset.x / SCREEN_WIDTH);
              setPhotoIndex(idx);
            }}
          >
            {photos.map((photo: any, idx: number) => {
              const fallbackPhoto = 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800&q=80';
              const resolvedUri = failedPhotoMap[idx]
                ? fallbackPhoto
                : resolveImageUrl(photo?.url, fallbackPhoto);
              return (
                <Image
                  key={idx}
                  source={{ uri: resolvedUri }}
                  style={{ width: SCREEN_WIDTH, height: 288 }}
                  resizeMode="cover"
                  onError={() => setFailedPhotoMap((prev) => ({ ...prev, [idx]: true }))}
                />
              );
            })}
          </ScrollView>

          <TouchableOpacity
            onPress={() => router.back()}
            className="absolute w-10 h-10 bg-white/95 rounded-full items-center justify-center"
            style={{ top: insets.top + 8, left: 16, ...SHADOWS.card }}
          >
            <ArrowLeft size={20} color={COLORS.neutral[900]} />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleSave}
            className="absolute w-10 h-10 bg-white/95 rounded-full items-center justify-center"
            style={{ top: insets.top + 8, right: 16, ...SHADOWS.card }}
          >
            <Heart size={19} color={pg.isSaved ? COLORS.error : COLORS.neutral[900]} fill={pg.isSaved ? COLORS.error : 'none'} />
          </TouchableOpacity>

          <View className="absolute bottom-8 right-4 bg-black/60 px-2.5 py-1 rounded-full">
            <Text className="text-white text-[11px] font-bold">
              {photoIndex + 1} / {photos.length}
            </Text>
          </View>
        </View>

        <View
          className="px-5 pt-5 -mt-5 bg-canvas rounded-t-3xl"
          style={{ paddingBottom: 112 + Math.max(insets.bottom, 12) }}
        >
          {/* Badges Row matching PGDetailView */}
          <View className="bg-white rounded-3xl p-5 mb-4 border border-neutral-200/80" style={SHADOWS.card}>
            <View className="flex-row flex-wrap gap-2 mb-3">
              <View className={`px-3 py-1 rounded-full ${pg.genderAllowed === 'BOYS' ? 'bg-blue-100' : pg.genderAllowed === 'GIRLS' ? 'bg-pink-100' : 'bg-primary-100'}`}>
                <Text className={`text-xs font-bold ${pg.genderAllowed === 'BOYS' ? 'text-blue-700' : pg.genderAllowed === 'GIRLS' ? 'text-pink-700' : 'text-primary-700'}`}>
                  {genderLabel} PG
                </Text>
              </View>
              {pg.isVerified && (
                <View className="bg-green-100 px-3 py-1 rounded-full flex-row items-center">
                  <CheckCircle size={12} color="#15803d" />
                  <Text className="text-xs font-bold text-green-700 ml-1">Verified</Text>
                </View>
              )}
              {pg.isFeatured && (
                <View className="bg-orange-100 px-3 py-1 rounded-full">
                  <Text className="text-xs font-bold text-orange-700">Featured</Text>
                </View>
              )}
              {avgRating && (
                <View className="bg-amber-100 px-3 py-1 rounded-full flex-row items-center gap-1">
                  <Star size={12} color="#b45309" fill="#b45309" />
                  <Text className="text-xs font-bold text-amber-800">{avgRating} ({reviews.length})</Text>
                </View>
              )}
            </View>

            <Text className="text-2xl font-black text-neutral-900 mb-2">{pg.title}</Text>
            <TouchableOpacity
              onPress={() => {
                const q = encodeURIComponent(`${pg.title} ${pg.address} ${location}`);
                Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${q}`);
              }}
              className="flex-row items-center mb-4"
            >
              <MapPin size={15} color={COLORS.accent} />
              <Text className="text-xs font-medium text-neutral-600 ml-1.5 flex-1 underline">
                {pg.address}{location ? `, ${location}` : ''}{pg.pincode ? ` - ${pg.pincode}` : ''}
              </Text>
            </TouchableOpacity>

            {/* Full Pricing Breakdown */}
            <View className="flex-row flex-wrap gap-4 pt-4 border-t border-neutral-100 items-end justify-between">
              <View>
                <Text className="text-xs text-neutral-500 mb-0.5">Starting from</Text>
                <View className="flex-row items-baseline">
                  <IndianRupee size={18} color={COLORS.primary[700]} />
                  <Text className="text-2xl font-black text-primary-700">{(pg.priceMin || 0).toLocaleString('en-IN')}</Text>
                  <Text className="text-xs text-neutral-500 ml-1">/mo</Text>
                </View>
              </View>
              {pg.priceMax && pg.priceMax > (pg.priceMin || 0) ? (
                <View>
                  <Text className="text-xs text-neutral-500 mb-0.5">Up to</Text>
                  <Text className="text-lg font-extrabold text-neutral-800">₹{pg.priceMax.toLocaleString('en-IN')}/mo</Text>
                </View>
              ) : null}
              {pg.securityDeposit && pg.securityDeposit > 0 ? (
                <View>
                  <Text className="text-xs text-neutral-500 mb-0.5">Deposit</Text>
                  <Text className="text-base font-bold text-neutral-800">₹{pg.securityDeposit.toLocaleString('en-IN')}</Text>
                </View>
              ) : null}
            </View>
          </View>

          {/* Zero Brokerage Banner + Quick CTAs */}
          <View className="bg-green-50 border border-green-200 rounded-2xl p-3 flex-row items-center gap-2 mb-3">
            <CheckCircle size={16} color={COLORS.success} />
            <Text className="text-xs font-bold text-green-800">Zero Brokerage — Contact PG owner directly</Text>
          </View>

          <View className="flex-row gap-3 mb-4">
            <TouchableOpacity
              onPress={() => requireTenantAuth('schedule a PG visit', () => setVisitModal(true))}
              className="flex-1 bg-neutral-900 py-3.5 rounded-xl flex-row items-center justify-center gap-2"
              style={SHADOWS.card}
            >
              <Calendar size={16} color="#fff" />
              <Text className="text-white font-bold text-sm">Schedule Visit</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() =>
                requireTenantAuth('send an enquiry to the owner', () => {
                  setSelectedRoom(null);
                  setSelectedBedName('');
                  setEnquiryModal(true);
                })
              }
              className="flex-1 bg-primary-100 border border-primary-200 py-3.5 rounded-xl flex-row items-center justify-center gap-2"
            >
              <MessageSquare size={16} color={COLORS.primary[700]} />
              <Text className="text-primary-700 font-bold text-sm">Send Enquiry</Text>
            </TouchableOpacity>
          </View>

          {/* Quick Info Card */}
          <View className="bg-white rounded-3xl p-5 mb-4 border border-neutral-200/80" style={SHADOWS.card}>
            <Text className="text-lg font-black text-neutral-900 mb-3">Quick Info</Text>
            <View className="gap-2.5">
              {pg.totalBeds ? (
                <View className="flex-row justify-between">
                  <Text className="text-xs text-neutral-500 font-medium">Total Beds</Text>
                  <Text className="text-xs font-bold text-neutral-900">{pg.totalBeds}</Text>
                </View>
              ) : null}
              {pg.availableBeds !== null && pg.availableBeds !== undefined ? (
                <View className="flex-row justify-between">
                  <Text className="text-xs text-neutral-500 font-medium">Available Beds</Text>
                  <Text className={`text-xs font-bold ${pg.availableBeds > 0 ? 'text-green-600' : 'text-red-500'}`}>
                    {pg.availableBeds}
                  </Text>
                </View>
              ) : null}
              <View className="flex-row justify-between">
                <Text className="text-xs text-neutral-500 font-medium">Gender</Text>
                <Text className="text-xs font-bold text-neutral-900">{genderLabel}</Text>
              </View>
              {pg.roomTypes?.length > 0 && (
                <View className="flex-row justify-between">
                  <Text className="text-xs text-neutral-500 font-medium">PG Type</Text>
                  <Text className="text-xs font-bold text-neutral-900 flex-1 text-right ml-4">
                    {pg.roomTypes.map((r: string) => r.replace(/_/g, ' ')).join(', ')}
                  </Text>
                </View>
              )}
              {pg.totalViews > 0 && (
                <View className="flex-row justify-between">
                  <Text className="text-xs text-neutral-500 font-medium">Total Views</Text>
                  <Text className="text-xs font-bold text-neutral-900">{pg.totalViews}</Text>
                </View>
              )}
            </View>
          </View>

          {/* Rooms & Availability */}
          {pg.rooms && pg.rooms.length > 0 && (
            <View className="bg-white rounded-3xl p-5 mb-4 border border-neutral-200/80" style={SHADOWS.card}>
              <View className="flex-row justify-between items-center mb-3">
                <Text className="text-lg font-black text-neutral-900">Rooms & Availability</Text>
                {typeof pg.availableBeds === 'number' && (
                  <View className={`px-2.5 py-1 rounded-full ${pg.availableBeds > 0 ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'}`}>
                    <Text className={`text-[11px] font-bold ${pg.availableBeds > 0 ? 'text-green-700' : 'text-red-600'}`}>
                      {pg.availableBeds > 0 ? `${pg.availableBeds} vacant beds` : 'Full'}
                    </Text>
                  </View>
                )}
              </View>
              {pg.rooms.map((r: any) => {
                const freeBeds = Number(r.freeBeds ?? 0);
                const vacantBedsList = Array.isArray(r.vacantBeds) ? r.vacantBeds : [];
                return (
                  <View key={r.id} className="bg-neutral-50 border border-neutral-200 rounded-2xl p-3.5 mb-2.5">
                    <View className="flex-row justify-between items-center">
                      <View className="flex-row items-center gap-3 flex-1 pr-2">
                        <BedDouble size={18} color={COLORS.primary[600]} />
                        <View className="flex-1">
                          <Text className="font-bold text-neutral-900 text-sm">
                            Room {r.name}{r.floor !== undefined && r.floor !== null ? ` · Floor ${r.floor}` : ''}
                          </Text>
                          <Text className="text-xs text-neutral-500">{r.type?.replace(/_/g, ' ')}</Text>
                        </View>
                      </View>
                      <View className="items-end">
                        <Text className="font-black text-primary-700 text-sm">₹{Number(r.price || 0).toLocaleString('en-IN')}/mo</Text>
                        <Text className={`text-[11px] font-semibold ${freeBeds > 0 ? 'text-green-700' : 'text-neutral-400'}`}>
                          {freeBeds} of {r.totalBeds} beds free
                        </Text>
                      </View>
                    </View>
                    {freeBeds > 0 ? (
                      <View className="mt-2.5 pt-2.5 border-t border-neutral-200/70 flex-row items-center justify-between gap-2">
                        <View className="flex-row flex-wrap gap-1.5 flex-1">
                          {vacantBedsList.slice(0, 4).map((b: any) => (
                            <TouchableOpacity
                              key={b.id || b.name}
                              onPress={() => openRoomBooking(r, b.name)}
                              className="bg-green-50 border border-green-200 px-2 py-1 rounded-lg"
                            >
                              <Text className="text-[10px] font-bold text-green-700">Bed {b.name}</Text>
                            </TouchableOpacity>
                          ))}
                        </View>
                        <TouchableOpacity
                          onPress={() => openRoomBooking(r)}
                          className="bg-primary-600 px-3 py-1.5 rounded-xl"
                        >
                          <Text className="text-white font-bold text-xs">Book Room</Text>
                        </TouchableOpacity>
                      </View>
                    ) : null}
                  </View>
                );
              })}
            </View>
          )}

          {/* Description */}
          {pg.description ? (
            <View className="bg-white rounded-3xl p-5 mb-4 border border-neutral-200/80" style={SHADOWS.card}>
              <Text className="text-lg font-black text-neutral-900 mb-2">About this PG</Text>
              <Text className="text-sm text-neutral-600 leading-6">{pg.description}</Text>
            </View>
          ) : null}

          {/* Rules & Policies Grid (8 Web Rules) */}
          <View className="bg-white rounded-3xl p-5 mb-4 border border-neutral-200/80" style={SHADOWS.card}>
            <Text className="text-lg font-black text-neutral-900 mb-3">Rules & Policies</Text>
            <View className="flex-row flex-wrap justify-between gap-y-2.5">
              {rules.map(({ label, value, icon: Icon }) => (
                <View
                  key={label}
                  className={`w-[48.5%] flex-row items-center p-2.5 rounded-xl border ${
                    value ? 'border-green-200 bg-green-50' : 'border-neutral-200 bg-neutral-50'
                  }`}
                >
                  <Icon size={14} color={value ? COLORS.success : COLORS.neutral[400]} />
                  <Text
                    className={`text-xs font-semibold ml-2 flex-1 ${
                      value ? 'text-green-800' : 'text-neutral-400 line-through'
                    }`}
                    numberOfLines={2}
                  >
                    {label}
                  </Text>
                </View>
              ))}
            </View>
          </View>

          {/* Additional Charges Grid */}
          {hasExtraCharges && (
            <View className="bg-white rounded-3xl p-5 mb-4 border border-neutral-200/80" style={SHADOWS.card}>
              <Text className="text-lg font-black text-neutral-900 mb-3">Additional Charges</Text>
              <View className="flex-row flex-wrap gap-2.5">
                {pg.electricityCharge ? (
                  <View className="w-[47%] bg-neutral-50 border border-neutral-200 rounded-xl p-3 items-center">
                    <Text className="text-[11px] text-neutral-500">Electricity</Text>
                    <Text className="font-bold text-neutral-900 text-sm mt-0.5">₹{pg.electricityCharge}/unit</Text>
                  </View>
                ) : null}
                {pg.maintenanceCharge ? (
                  <View className="w-[47%] bg-neutral-50 border border-neutral-200 rounded-xl p-3 items-center">
                    <Text className="text-[11px] text-neutral-500">Maintenance</Text>
                    <Text className="font-bold text-neutral-900 text-sm mt-0.5">₹{pg.maintenanceCharge}/mo</Text>
                  </View>
                ) : null}
                {pg.foodCharge ? (
                  <View className="w-[47%] bg-neutral-50 border border-neutral-200 rounded-xl p-3 items-center">
                    <Text className="text-[11px] text-neutral-500">Food Charge</Text>
                    <Text className="font-bold text-neutral-900 text-sm mt-0.5">₹{pg.foodCharge}/mo</Text>
                  </View>
                ) : null}
                {pg.setupFee ? (
                  <View className="w-[47%] bg-neutral-50 border border-neutral-200 rounded-xl p-3 items-center">
                    <Text className="text-[11px] text-neutral-500">Setup Fee</Text>
                    <Text className="font-bold text-neutral-900 text-sm mt-0.5">₹{pg.setupFee} one-time</Text>
                  </View>
                ) : null}
              </View>
            </View>
          )}

          {/* Amenities */}
          {pg.amenities && pg.amenities.length > 0 && (
            <View className="bg-white rounded-3xl p-5 mb-4 border border-neutral-200/80" style={SHADOWS.card}>
              <Text className="text-lg font-black text-neutral-900 mb-3">Amenities</Text>
              <View className="flex-row flex-wrap gap-2">
                {pg.amenities.map(({ amenity }: any) => {
                  const Icon = amenityIcons[amenity.slug] || CheckCircle;
                  return (
                    <View key={amenity.id} className="flex-row items-center gap-1.5 bg-primary-50 px-3 py-1.5 rounded-xl border border-primary-100">
                      <Icon size={14} color={COLORS.primary[700]} />
                      <Text className="text-xs font-semibold text-primary-800">{amenity.name}</Text>
                    </View>
                  );
                })}
              </View>
            </View>
          )}

          {/* Reviews */}
          <View className="bg-white rounded-3xl p-5 border border-neutral-200/80" style={SHADOWS.card}>
            <View className="flex-row justify-between items-center mb-3">
              <Text className="text-lg font-black text-neutral-900">Reviews ({reviews.length})</Text>
              <TouchableOpacity onPress={() => requireTenantAuth('write a review', () => setReviewModal(true))}>
                <Text className="text-xs font-bold text-primary-600">+ Write Review</Text>
              </TouchableOpacity>
            </View>
            {reviews.length > 0 ? (
              reviews.map((rev: any) => (
                <View key={rev.id} className="bg-neutral-50 border border-neutral-100 rounded-2xl p-4 mb-2.5">
                  <View className="flex-row justify-between items-center mb-1.5">
                    <Text className="font-bold text-neutral-900 text-sm">{rev.user?.name || 'Resident'}</Text>
                    <View className="flex-row items-center bg-amber-50 px-2 py-0.5 rounded">
                      <Star size={12} color="#f59e0b" fill="#f59e0b" />
                      <Text className="text-xs font-bold text-amber-700 ml-1">{rev.rating}</Text>
                    </View>
                  </View>
                  {rev.comment ? <Text className="text-xs text-neutral-600 leading-5">{rev.comment}</Text> : null}
                </View>
              ))
            ) : (
              <Text className="text-xs text-neutral-400">No reviews yet. Be the first to review!</Text>
            )}
          </View>
        </View>
      </ScrollView>

      {/* Web Mobile Sticky Footer */}
      <View
        className="absolute bottom-0 left-0 right-0 bg-white border-t border-neutral-200 px-4 pt-3 flex-row items-center justify-between gap-2"
        style={{ paddingBottom: Math.max(insets.bottom, 12), ...SHADOWS.tabBar }}
      >
        <View className="pr-1">
          <Text className="text-[10px] text-neutral-400 font-bold uppercase tracking-wider">Starts from</Text>
          <Text className="text-lg font-black text-primary-700">₹{(pg.priceMin || 0).toLocaleString('en-IN')}</Text>
        </View>
        <View className="flex-1 flex-row items-center justify-end gap-2">
          <TouchableOpacity
            onPress={handleCallOwner}
            className="bg-primary-600 px-3.5 py-2.5 rounded-xl flex-row items-center gap-1.5"
          >
            <Phone size={15} color="#fff" />
            <Text className="text-white font-bold text-xs">Call</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handleWhatsAppOwner}
            className="bg-green-600 px-3.5 py-2.5 rounded-xl flex-row items-center gap-1.5"
          >
            <MessageCircle size={15} color="#fff" />
            <Text className="text-white font-bold text-xs">WhatsApp</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => requireTenantAuth('schedule a PG visit', () => setVisitModal(true))}
            className="bg-neutral-900 p-2.5 rounded-xl"
          >
            <Calendar size={17} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Enquiry / Room Booking Modal */}
      <Modal visible={enquiryModal} animationType="slide" transparent>
        <View className="flex-1 bg-black/50 justify-end">
          <View className="bg-white rounded-t-3xl p-6">
            <View className="flex-row justify-between items-center mb-4">
              <Text className="text-lg font-black text-neutral-900">
                {selectedRoom ? `Book Room ${selectedRoom.name}` : 'Send Enquiry'}
              </Text>
              <TouchableOpacity onPress={() => { setEnquiryModal(false); setSelectedRoom(null); setSelectedBedName(''); }}>
                <X size={22} color={COLORS.neutral[900]} />
              </TouchableOpacity>
            </View>
            {selectedRoom ? (
              <View className="bg-primary-50 border border-primary-200 rounded-2xl p-3.5 mb-3">
                <View className="flex-row justify-between items-center">
                  <Text className="text-sm font-black text-primary-900">
                    Room {selectedRoom.name} ({selectedRoom.type?.replace(/_/g, ' ')})
                  </Text>
                  <Text className="text-sm font-black text-primary-700">
                    ₹{Number(selectedRoom.price || 0).toLocaleString('en-IN')}/mo
                  </Text>
                </View>
                {Array.isArray(selectedRoom.vacantBeds) && selectedRoom.vacantBeds.length > 0 ? (
                  <View className="flex-row flex-wrap gap-1.5 mt-2">
                    {selectedRoom.vacantBeds.map((b: any) => {
                      const active = selectedBedName === b.name;
                      return (
                        <TouchableOpacity
                          key={b.id || b.name}
                          onPress={() => setSelectedBedName(b.name)}
                          className={`px-2.5 py-1 rounded-lg border ${active ? 'bg-primary-600 border-primary-600' : 'bg-white border-primary-200'}`}
                        >
                          <Text className={`text-[11px] font-bold ${active ? 'text-white' : 'text-primary-800'}`}>
                            Bed {b.name}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                ) : null}
              </View>
            ) : null}
            <TextInput value={leadName} onChangeText={setLeadName} placeholder="Your Name" className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 mb-3" />
            <TextInput value={leadPhone} onChangeText={setLeadPhone} placeholder="10-digit Phone" keyboardType="numeric" maxLength={10} className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 mb-3" />
            {selectedRoom ? (
              <TextInput value={moveInDate} onChangeText={setMoveInDate} placeholder="Preferred Move-in (YYYY-MM-DD)" className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 mb-3" />
            ) : null}
            <TextInput value={leadMessage} onChangeText={setLeadMessage} placeholder={selectedRoom ? 'Optional note for owner (timing, preferences...)' : 'Message (e.g. Looking for 2-sharing from next month)'} multiline className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 mb-4 min-h-[80px]" />
            <TouchableOpacity onPress={handleSubmitLead} disabled={submitting} className="bg-primary-600 py-3.5 rounded-xl items-center">
              <Text className="text-white font-bold">
                {submitting ? 'Sending...' : selectedRoom ? 'Send Booking Request' : 'Submit Enquiry'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Visit Modal */}
      <Modal visible={visitModal} animationType="slide" transparent>
        <View className="flex-1 bg-black/50 justify-end">
          <View className="bg-white rounded-t-3xl p-6">
            <View className="flex-row justify-between items-center mb-4">
              <Text className="text-lg font-black text-neutral-900">Schedule a Visit</Text>
              <TouchableOpacity onPress={() => setVisitModal(false)}><X size={22} color={COLORS.neutral[900]} /></TouchableOpacity>
            </View>
            <TextInput value={leadName} onChangeText={setLeadName} placeholder="Your Name" className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 mb-3" />
            <TextInput value={leadPhone} onChangeText={setLeadPhone} placeholder="10-digit Phone" keyboardType="numeric" maxLength={10} className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 mb-3" />
            <TextInput value={visitDate} onChangeText={setVisitDate} placeholder="YYYY-MM-DD" className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 mb-4" />
            <TouchableOpacity onPress={handleBookVisit} disabled={submitting} className="bg-neutral-900 py-3.5 rounded-xl items-center">
              <Text className="text-white font-bold">{submitting ? 'Booking...' : 'Confirm Visit'}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Review Modal */}
      <Modal visible={reviewModal} animationType="slide" transparent>
        <View className="flex-1 bg-black/50 justify-end">
          <View className="bg-white rounded-t-3xl p-6">
            <View className="flex-row justify-between items-center mb-4">
              <Text className="text-lg font-black text-neutral-900">Write a Review</Text>
              <TouchableOpacity onPress={() => setReviewModal(false)}><X size={22} color={COLORS.neutral[900]} /></TouchableOpacity>
            </View>
            <View className="flex-row gap-3 mb-4">
              {[1, 2, 3, 4, 5].map((r) => (
                <TouchableOpacity key={r} onPress={() => setRating(r)} className="p-2">
                  <Star size={28} color="#f59e0b" fill={r <= rating ? '#f59e0b' : 'none'} />
                </TouchableOpacity>
              ))}
            </View>
            <TextInput value={reviewComment} onChangeText={setReviewComment} placeholder="Share your experience..." multiline className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 mb-4 min-h-[80px]" />
            <TouchableOpacity onPress={handleSubmitReview} disabled={submitting} className="bg-primary-600 py-3.5 rounded-xl items-center">
              <Text className="text-white font-bold">{submitting ? 'Posting...' : 'Post Review'}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Tenant Registration / Login Gate Modal for Contacting PG Owner */}
      <Modal visible={authGateModal} animationType="slide" transparent>
        <View className="flex-1 bg-black/50 justify-end">
          <View className="bg-white rounded-t-3xl p-6">
            <View className="flex-row justify-between items-center mb-3">
              <View className="flex-row items-center gap-2">
                <View className="w-9 h-9 rounded-xl bg-primary-50 border border-primary-100 items-center justify-center">
                  <ShieldCheck size={18} color={COLORS.primary[700]} />
                </View>
                <Text className="text-lg font-black text-neutral-900">Register to Contact</Text>
              </View>
              <TouchableOpacity onPress={() => setAuthGateModal(false)}>
                <X size={22} color={COLORS.neutral[900]} />
              </TouchableOpacity>
            </View>

            <Text className="text-sm text-neutral-600 leading-5 mb-5">
              Please create a free Tenant account (or sign in) to {authGateAction} for{' '}
              <Text className="font-bold text-neutral-900">{pg.title}</Text>.
            </Text>

            <TouchableOpacity
              onPress={() => {
                setAuthGateModal(false);
                router.push({
                  pathname: '/(auth)/register',
                  params: { role: 'TENANT', redirect: `/(tenant)/listing/${listingId}` },
                } as any);
              }}
              className="bg-primary-600 py-3.5 rounded-xl items-center mb-3"
              style={SHADOWS.elevated}
            >
              <Text className="text-white font-bold text-base">Register Free as Tenant</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => {
                setAuthGateModal(false);
                router.push({
                  pathname: '/(auth)/login',
                  params: { role: 'TENANT', redirect: `/(tenant)/listing/${listingId}` },
                } as any);
              }}
              className="bg-neutral-100 border border-neutral-200 py-3.5 rounded-xl items-center"
            >
              <Text className="text-neutral-800 font-bold text-sm">Already Registered? Sign In</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}
