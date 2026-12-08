import React, { useEffect, useRef, useState } from 'react';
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
  Share,
  StyleSheet,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import * as Haptics from 'expo-haptics';
import {
  fetchListingById,
  submitListingLead,
  bookListingVisit,
  submitListingReview,
} from '../../../src/services/listingService';
import { extractErrorMessage, resolveImageUrl, buildWhatsAppUrl, WEB_URL } from '../../../src/services/api';
import { useAuthStore } from '../../../src/store/authStore';
import { useWishlistStore } from '../../../src/store/wishlistStore';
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
  Maximize2,
  Share2,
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

const FALLBACK_PHOTO = 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800&q=80';

export default function ListingDetails() {
  const { id } = useLocalSearchParams();
  const listingId = String(Array.isArray(id) ? id[0] : id || '');
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user, isAuthenticated } = useAuthStore();
  const { guestIds, toggleWishlist } = useWishlistStore();
  const insets = useSafeAreaInsets();
  const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = useWindowDimensions();

  const [photoIndex, setPhotoIndex] = useState(0);
  const [failedPhotoMap, setFailedPhotoMap] = useState<Record<number, boolean>>({});
  const [photoViewerOpen, setPhotoViewerOpen] = useState(false);
  const [viewerIndex, setViewerIndex] = useState(0);
  const [scrolledPastHero, setScrolledPastHero] = useState(false);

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

  const viewerScrollRef = useRef<any>(null);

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

  const isSaved = isAuthenticated
    ? Boolean(pg?.isSaved)
    : guestIds.includes(Number(listingId));

  const handleSave = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    try {
      const saved = await toggleWishlist(listingId, isAuthenticated);
      if (isAuthenticated) {
        queryClient.setQueryData(['listing', listingId], (old: any) => (old ? { ...old, isSaved: saved } : old));
      }
    } catch {
      Alert.alert('Error', 'Could not update wishlist.');
    }
  };

  const handleShare = async () => {
    if (!pg) return;
    try {
      await Share.share({
        message: `Check out ${pg.title} on PGSathi — Starts ₹${(pg.priceMin || 0).toLocaleString('en-IN')}/mo\n${WEB_URL}/pg/${pg.id}`,
      });
    } catch {
      // Cancelled
    }
  };

  const openPhotoViewer = (index: number) => {
    setViewerIndex(index);
    setPhotoViewerOpen(true);
    setTimeout(() => {
      viewerScrollRef.current?.scrollTo({ x: index * SCREEN_WIDTH, animated: false });
    }, 50);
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
          ? "Your vacant room booking request is visible in the owner's Enquiries inbox."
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
      return router.push('/(auth)/login?role=TENANT');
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
      <View style={{ flex: 1, backgroundColor: COLORS.canvas }}>
        <Skeleton height={280} borderRadius={0} />
        <View style={{ padding: 20 }}>
          <Skeleton width="80%" height={28} style={{ marginBottom: 12 }} />
          <Skeleton width="50%" height={18} style={{ marginBottom: 24 }} />
          <Skeleton height={120} borderRadius={16} style={{ marginBottom: 16 }} />
          <Skeleton height={160} borderRadius={16} />
        </View>
      </View>
    );
  }

  if (error || !pg) {
    return (
      <SafeAreaView style={styles.errorContainer}>
        <Text style={styles.errorTitle}>Error loading PG details</Text>
        <Text style={styles.errorSub}>
          Please check your connection or go back to browse other PGs.
        </Text>
        <TouchableOpacity onPress={() => router.back()} style={styles.errorBackBtn}>
          <Text style={styles.errorBackText}>Go Back</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const photos = pg.photos && pg.photos.length > 0 ? pg.photos : [{ url: FALLBACK_PHOTO }];
  const resolvedPhotos = photos.map((p: any, idx: number) =>
    failedPhotoMap[idx] ? FALLBACK_PHOTO : resolveImageUrl(p?.url, FALLBACK_PHOTO)
  );
  const localityCity = [pg.locality?.name?.trim(), pg.city?.name?.trim()].filter(Boolean).join(', ');
  const fullLocation =
    [pg.address?.trim(), localityCity].filter(Boolean).join(', ') +
    (pg.pincode ? ` - ${pg.pincode}` : '');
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
    { label: 'Guardians Allowed', value: !pg.noGuardiansStay, icon: Users },
    { label: 'No Rent Lock-in', value: !pg.rentLockIn, icon: Home },
  ];

  const hasExtraCharges = Boolean(pg.electricityCharge || pg.maintenanceCharge || pg.foodCharge || pg.setupFee);

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.canvas }}>
      {/* Fixed Header Over Hero or Solid Sticky Bar on Scroll (prevents clock/status-bar overlap) */}
      <View
        style={[
          styles.stickyHeader,
          { paddingTop: insets.top + 6 },
          scrolledPastHero && styles.stickyHeaderSolid,
        ]}
        pointerEvents="box-none"
      >
        <View style={styles.stickyHeaderInner}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={[styles.headerIconBtn, scrolledPastHero ? styles.headerIconBtnBordered : SHADOWS.card]}
            activeOpacity={0.8}
          >
            <ArrowLeft size={19} color={COLORS.neutral[900]} />
          </TouchableOpacity>

          {scrolledPastHero ? (
            <Text style={styles.stickyHeaderTitle} numberOfLines={1}>
              {pg.title}
            </Text>
          ) : (
            <View style={{ flex: 1 }} />
          )}

          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <TouchableOpacity
              onPress={handleShare}
              style={[styles.headerIconBtn, scrolledPastHero ? styles.headerIconBtnBordered : SHADOWS.card]}
              activeOpacity={0.8}
            >
              <Share2 size={17} color={COLORS.neutral[900]} />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleSave}
              style={[styles.headerIconBtn, scrolledPastHero ? styles.headerIconBtnBordered : SHADOWS.card]}
              activeOpacity={0.8}
            >
              <Heart
                size={18}
                color={isSaved ? COLORS.error : COLORS.neutral[900]}
                fill={isSaved ? COLORS.error : 'none'}
              />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={(e) => {
          const y = e.nativeEvent.contentOffset.y;
          if (y > 200 && !scrolledPastHero) setScrolledPastHero(true);
          else if (y <= 200 && scrolledPastHero) setScrolledPastHero(false);
        }}
      >
        {/* Full-width Photo Carousel (Tap any image for fullscreen lightbox!) */}
        <View style={{ width: SCREEN_WIDTH, height: 292, backgroundColor: '#e2e8f0', position: 'relative' }}>
          <ScrollView
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            style={{ width: SCREEN_WIDTH, height: 292 }}
            onMomentumScrollEnd={(e) => {
              const idx = Math.round(e.nativeEvent.contentOffset.x / SCREEN_WIDTH);
              setPhotoIndex(idx);
            }}
          >
            {resolvedPhotos.map((resolvedUri: string, idx: number) => (
              <TouchableOpacity
                key={idx}
                activeOpacity={0.94}
                onPress={() => openPhotoViewer(idx)}
              >
                <Image
                  source={{ uri: resolvedUri }}
                  style={{ width: SCREEN_WIDTH, height: 292 }}
                  resizeMode="cover"
                  onError={() => setFailedPhotoMap((prev) => ({ ...prev, [idx]: true }))}
                />
              </TouchableOpacity>
            ))}
          </ScrollView>

          <LinearGradient
            colors={['rgba(0,0,0,0.42)', 'transparent']}
            style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 90 }}
            pointerEvents="none"
          />

          <TouchableOpacity
            onPress={() => openPhotoViewer(photoIndex)}
            activeOpacity={0.85}
            style={styles.expandHintPill}
          >
            <Maximize2 size={12} color="#FFFFFF" />
            <Text style={styles.expandHintText}>View Fullscreen</Text>
          </TouchableOpacity>

          <View style={styles.photoCounterPill}>
            <Text style={styles.photoCounterText}>
              {photoIndex + 1} / {resolvedPhotos.length}
            </Text>
          </View>
        </View>

        <View
          style={[
            styles.contentSheet,
            { paddingBottom: 96 + Math.max(insets.bottom, 12) },
          ]}
        >
          {/* Main Title + Pricing Card */}
          <View style={[styles.sectionCard, SHADOWS.card]}>
            <View style={styles.badgesRow}>
              <View
                style={[
                  styles.genderBadge,
                  pg.genderAllowed === 'BOYS'
                    ? { backgroundColor: '#DBEAFE' }
                    : pg.genderAllowed === 'GIRLS'
                    ? { backgroundColor: '#FCE7F3' }
                    : { backgroundColor: COLORS.primary[100] },
                ]}
              >
                <Text
                  style={[
                    styles.genderBadgeText,
                    pg.genderAllowed === 'BOYS'
                      ? { color: '#1D4ED8' }
                      : pg.genderAllowed === 'GIRLS'
                      ? { color: '#BE185D' }
                      : { color: COLORS.primary[700] },
                  ]}
                >
                  {genderLabel} PG
                </Text>
              </View>

              {pg.isVerified && (
                <View style={styles.verifiedBadge}>
                  <CheckCircle size={12} color="#15803d" />
                  <Text style={styles.verifiedBadgeText}>Verified</Text>
                </View>
              )}

              {pg.isFeatured && (
                <View style={styles.featuredBadge}>
                  <Text style={styles.featuredBadgeText}>Featured</Text>
                </View>
              )}

              {avgRating && (
                <View style={styles.ratingBadge}>
                  <Star size={12} color="#b45309" fill="#b45309" />
                  <Text style={styles.ratingBadgeText}>
                    {avgRating} ({reviews.length})
                  </Text>
                </View>
              )}
            </View>

            <Text style={styles.pgTitle}>{pg.title}</Text>

            <TouchableOpacity
              onPress={() => {
                const q = encodeURIComponent(`${pg.title} ${fullLocation}`);
                Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${q}`);
              }}
              style={styles.locationRow}
              activeOpacity={0.75}
            >
              <MapPin size={14} color={COLORS.accent} />
              <Text style={styles.locationText}>{fullLocation || 'Location on Map'}</Text>
            </TouchableOpacity>

            <View style={styles.priceGrid}>
              <View>
                <Text style={styles.priceLabel}>Starting from</Text>
                <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
                  <IndianRupee size={16} color={COLORS.primary[700]} />
                  <Text style={styles.priceValue}>{(pg.priceMin || 0).toLocaleString('en-IN')}</Text>
                  <Text style={styles.priceUnit}>/mo</Text>
                </View>
              </View>

              {pg.priceMax && pg.priceMax > (pg.priceMin || 0) ? (
                <View>
                  <Text style={styles.priceLabel}>Up to</Text>
                  <Text style={styles.priceSecondary}>
                    ₹{pg.priceMax.toLocaleString('en-IN')}/mo
                  </Text>
                </View>
              ) : null}

              {pg.securityDeposit && pg.securityDeposit > 0 ? (
                <View>
                  <Text style={styles.priceLabel}>Deposit</Text>
                  <Text style={styles.priceSecondary}>
                    ₹{pg.securityDeposit.toLocaleString('en-IN')}
                  </Text>
                </View>
              ) : null}
            </View>
          </View>

          {/* Zero Brokerage Banner + Balanced CTAs */}
          <View style={styles.zeroBrokerageBanner}>
            <CheckCircle size={15} color={COLORS.success} />
            <Text style={styles.zeroBrokerageText}>
              Zero Brokerage — Contact PG owner directly
            </Text>
          </View>

          <View style={styles.ctaRow}>
            <TouchableOpacity
              onPress={() => requireTenantAuth('schedule a PG visit', () => setVisitModal(true))}
              style={[styles.ctaPrimaryDark, SHADOWS.card]}
              activeOpacity={0.85}
            >
              <Calendar size={15} color="#fff" />
              <Text style={styles.ctaDarkText} numberOfLines={1}>
                Schedule Visit
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() =>
                requireTenantAuth('send an enquiry to the owner', () => {
                  setSelectedRoom(null);
                  setSelectedBedName('');
                  setEnquiryModal(true);
                })
              }
              style={styles.ctaSecondaryLight}
              activeOpacity={0.85}
            >
              <MessageSquare size={15} color={COLORS.primary[700]} />
              <Text style={styles.ctaLightText} numberOfLines={1}>
                Send Enquiry
              </Text>
            </TouchableOpacity>
          </View>

          {/* Quick Info Card */}
          <View style={[styles.sectionCard, SHADOWS.card]}>
            <Text style={styles.sectionTitle}>Quick Info</Text>
            <View style={{ gap: 10 }}>
              {pg.totalBeds ? (
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Total Beds</Text>
                  <Text style={styles.infoValue}>{pg.totalBeds}</Text>
                </View>
              ) : null}
              {pg.availableBeds !== null && pg.availableBeds !== undefined ? (
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Available Beds</Text>
                  <Text
                    style={[
                      styles.infoValue,
                      { color: pg.availableBeds > 0 ? COLORS.success : COLORS.error },
                    ]}
                  >
                    {pg.availableBeds}
                  </Text>
                </View>
              ) : null}
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Gender</Text>
                <Text style={styles.infoValue}>{genderLabel}</Text>
              </View>
              {pg.roomTypes?.length > 0 && (
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>PG Type</Text>
                  <Text style={[styles.infoValue, { flex: 1, textAlign: 'right', marginLeft: 16 }]}>
                    {pg.roomTypes.map((r: string) => r.replace(/_/g, ' ')).join(', ')}
                  </Text>
                </View>
              )}
              {pg.totalViews > 0 && (
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Total Views</Text>
                  <Text style={styles.infoValue}>{pg.totalViews}</Text>
                </View>
              )}
            </View>
          </View>

          {/* Rooms & Availability */}
          {pg.rooms && pg.rooms.length > 0 && (
            <View style={[styles.sectionCard, SHADOWS.card]}>
              <View style={styles.sectionHeaderBetween}>
                <Text style={styles.sectionTitle}>Rooms &amp; Availability</Text>
                {typeof pg.availableBeds === 'number' && (
                  <View
                    style={[
                      styles.vacantPill,
                      pg.availableBeds > 0
                        ? { backgroundColor: '#ECFDF5', borderColor: '#A7F3D0' }
                        : { backgroundColor: '#FEF2F2', borderColor: '#FECACA' },
                    ]}
                  >
                    <Text
                      style={[
                        styles.vacantPillText,
                        { color: pg.availableBeds > 0 ? '#047857' : '#DC2626' },
                      ]}
                    >
                      {pg.availableBeds > 0 ? `${pg.availableBeds} vacant beds` : 'Full'}
                    </Text>
                  </View>
                )}
              </View>
              {pg.rooms.map((r: any) => {
                const freeBeds = Number(r.freeBeds ?? 0);
                const vacantBedsList = Array.isArray(r.vacantBeds) ? r.vacantBeds : [];
                return (
                  <View key={r.id} style={styles.roomItemCard}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1, paddingRight: 8 }}>
                        <BedDouble size={18} color={COLORS.primary[600]} />
                        <View style={{ flex: 1 }}>
                          <Text style={styles.roomName}>
                            Room {r.name}
                            {r.floor !== undefined && r.floor !== null ? ` · Floor ${r.floor}` : ''}
                          </Text>
                          <Text style={styles.roomType}>{r.type?.replace(/_/g, ' ')}</Text>
                        </View>
                      </View>
                      <View style={{ alignItems: 'flex-end' }}>
                        <Text style={styles.roomPrice}>
                          ₹{Number(r.price || 0).toLocaleString('en-IN')}/mo
                        </Text>
                        <Text
                          style={[
                            styles.roomBeds,
                            { color: freeBeds > 0 ? '#15803d' : COLORS.neutral[400] },
                          ]}
                        >
                          {freeBeds} of {r.totalBeds} beds free
                        </Text>
                      </View>
                    </View>
                    {freeBeds > 0 ? (
                      <View style={styles.roomBookRow}>
                        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, flex: 1 }}>
                          {vacantBedsList.slice(0, 4).map((b: any) => (
                            <TouchableOpacity
                              key={b.id || b.name}
                              onPress={() => openRoomBooking(r, b.name)}
                              style={styles.bedChip}
                            >
                              <Text style={styles.bedChipText}>Bed {b.name}</Text>
                            </TouchableOpacity>
                          ))}
                        </View>
                        <TouchableOpacity
                          onPress={() => openRoomBooking(r)}
                          style={styles.bookRoomBtn}
                        >
                          <Text style={styles.bookRoomBtnText}>Book Room</Text>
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
            <View style={[styles.sectionCard, SHADOWS.card]}>
              <Text style={styles.sectionTitle}>About this PG</Text>
              <Text style={styles.descriptionText}>{pg.description}</Text>
            </View>
          ) : null}

          {/* Rules & Policies */}
          <View style={[styles.sectionCard, SHADOWS.card]}>
            <Text style={styles.sectionTitle}>Rules &amp; Policies</Text>
            <View style={styles.rulesGrid}>
              {rules.map(({ label, value, icon: Icon }) => (
                <View
                  key={label}
                  style={[
                    styles.ruleItem,
                    value ? styles.ruleItemActive : styles.ruleItemInactive,
                  ]}
                >
                  <Icon size={14} color={value ? COLORS.success : COLORS.neutral[400]} />
                  <Text
                    style={[
                      styles.ruleLabel,
                      value ? styles.ruleLabelActive : styles.ruleLabelInactive,
                    ]}
                    numberOfLines={2}
                  >
                    {label}
                  </Text>
                </View>
              ))}
            </View>
          </View>

          {/* Additional Charges */}
          {hasExtraCharges && (
            <View style={[styles.sectionCard, SHADOWS.card]}>
              <Text style={styles.sectionTitle}>Additional Charges</Text>
              <View style={styles.chargesGrid}>
                {pg.electricityCharge ? (
                  <View style={styles.chargeBox}>
                    <Text style={styles.chargeLabel}>Electricity</Text>
                    <Text style={styles.chargeValue}>₹{pg.electricityCharge}/unit</Text>
                  </View>
                ) : null}
                {pg.maintenanceCharge ? (
                  <View style={styles.chargeBox}>
                    <Text style={styles.chargeLabel}>Maintenance</Text>
                    <Text style={styles.chargeValue}>₹{pg.maintenanceCharge}/mo</Text>
                  </View>
                ) : null}
                {pg.foodCharge ? (
                  <View style={styles.chargeBox}>
                    <Text style={styles.chargeLabel}>Food Charge</Text>
                    <Text style={styles.chargeValue}>₹{pg.foodCharge}/mo</Text>
                  </View>
                ) : null}
                {pg.setupFee ? (
                  <View style={styles.chargeBox}>
                    <Text style={styles.chargeLabel}>Setup Fee</Text>
                    <Text style={styles.chargeValue}>₹{pg.setupFee} one-time</Text>
                  </View>
                ) : null}
              </View>
            </View>
          )}

          {/* Amenities */}
          {pg.amenities && pg.amenities.length > 0 && (
            <View style={[styles.sectionCard, SHADOWS.card]}>
              <Text style={styles.sectionTitle}>Amenities</Text>
              <View style={styles.amenitiesWrap}>
                {pg.amenities.map(({ amenity }: any) => {
                  const Icon = amenityIcons[amenity.slug] || CheckCircle;
                  return (
                    <View key={amenity.id} style={styles.amenityChip}>
                      <Icon size={13} color={COLORS.primary[700]} />
                      <Text style={styles.amenityText}>{amenity.name}</Text>
                    </View>
                  );
                })}
              </View>
            </View>
          )}

          {/* Reviews */}
          <View style={[styles.sectionCard, SHADOWS.card]}>
            <View style={styles.sectionHeaderBetween}>
              <Text style={styles.sectionTitle}>Reviews ({reviews.length})</Text>
              <TouchableOpacity onPress={() => requireTenantAuth('write a review', () => setReviewModal(true))}>
                <Text style={styles.writeReviewLink}>+ Write Review</Text>
              </TouchableOpacity>
            </View>
            {reviews.length > 0 ? (
              reviews.map((rev: any) => (
                <View key={rev.id} style={styles.reviewBox}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                    <Text style={styles.reviewerName}>{rev.user?.name || 'Tenant'}</Text>
                    <View style={styles.reviewStarsPill}>
                      <Star size={11} color="#f59e0b" fill="#f59e0b" />
                      <Text style={styles.reviewRatingText}>{rev.rating}</Text>
                    </View>
                  </View>
                  {rev.comment ? <Text style={styles.reviewComment}>{rev.comment}</Text> : null}
                </View>
              ))
            ) : (
              <Text style={styles.noReviewsText}>No reviews yet. Be the first to review!</Text>
            )}
          </View>
        </View>
      </ScrollView>

      {/* Bottom Sticky Footer */}
      <View
        style={[
          styles.stickyFooter,
          { paddingBottom: Math.max(insets.bottom, 12) },
          SHADOWS.tabBar,
        ]}
      >
        <View style={{ paddingRight: 8 }}>
          <Text style={styles.footerPriceLabel}>Starts from</Text>
          <Text style={styles.footerPriceValue}>
            ₹{(pg.priceMin || 0).toLocaleString('en-IN')}
            <Text style={styles.footerPriceUnit}>/mo</Text>
          </Text>
        </View>

        <View style={styles.footerActions}>
          <TouchableOpacity
            onPress={handleCallOwner}
            style={styles.footerCallBtn}
            activeOpacity={0.85}
          >
            <Phone size={15} color="#fff" />
            <Text style={styles.footerBtnText}>Call</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleWhatsAppOwner}
            style={styles.footerWaBtn}
            activeOpacity={0.85}
          >
            <MessageCircle size={15} color="#fff" />
            <Text style={styles.footerBtnText}>WhatsApp</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => requireTenantAuth('schedule a PG visit', () => setVisitModal(true))}
            style={styles.footerVisitBtn}
            activeOpacity={0.85}
            accessibilityLabel="Schedule visit"
          >
            <Calendar size={17} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Fullscreen Image Lightbox Modal */}
      <Modal
        visible={photoViewerOpen}
        animationType="fade"
        transparent={false}
        statusBarTranslucent
        onRequestClose={() => setPhotoViewerOpen(false)}
      >
        <View style={styles.viewerContainer}>
          <View style={[styles.viewerTopBar, { paddingTop: insets.top + 10 }]}>
            <View style={{ flex: 1, paddingRight: 12 }}>
              <Text style={styles.viewerTitle} numberOfLines={1}>
                {pg.title}
              </Text>
              <Text style={styles.viewerCounter}>
                {viewerIndex + 1} of {resolvedPhotos.length} photos
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => setPhotoViewerOpen(false)}
              style={styles.viewerCloseBtn}
              activeOpacity={0.8}
            >
              <X size={22} color="#FFFFFF" />
            </TouchableOpacity>
          </View>

          <ScrollView
            ref={viewerScrollRef}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={(e) => {
              const idx = Math.round(e.nativeEvent.contentOffset.x / SCREEN_WIDTH);
              setViewerIndex(idx);
            }}
          >
            {resolvedPhotos.map((uri: string, idx: number) => (
              <View
                key={idx}
                style={{
                  width: SCREEN_WIDTH,
                  height: SCREEN_HEIGHT - 160,
                  justifyContent: 'center',
                  alignItems: 'center',
                }}
              >
                <Image
                  source={{ uri }}
                  style={{ width: SCREEN_WIDTH, height: '100%' }}
                  resizeMode="contain"
                />
              </View>
            ))}
          </ScrollView>

          {resolvedPhotos.length > 1 && (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={[
                styles.viewerThumbs,
                { paddingBottom: Math.max(insets.bottom, 16) },
              ]}
            >
              {resolvedPhotos.map((uri: string, idx: number) => (
                <TouchableOpacity
                  key={idx}
                  onPress={() => {
                    setViewerIndex(idx);
                    viewerScrollRef.current?.scrollTo({ x: idx * SCREEN_WIDTH, animated: true });
                  }}
                  style={[
                    styles.viewerThumbBtn,
                    viewerIndex === idx && styles.viewerThumbBtnActive,
                  ]}
                >
                  <Image
                    source={{ uri }}
                    style={{ width: '100%', height: '100%' }}
                    resizeMode="cover"
                  />
                </TouchableOpacity>
              ))}
            </ScrollView>
          )}
        </View>
      </Modal>

      {/* Enquiry / Room Booking Modal */}
      <Modal visible={enquiryModal} animationType="slide" transparent>
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalSheet, { paddingBottom: Math.max(insets.bottom, 22) }]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {selectedRoom ? `Book Room ${selectedRoom.name}` : 'Send Enquiry'}
              </Text>
              <TouchableOpacity
                onPress={() => {
                  setEnquiryModal(false);
                  setSelectedRoom(null);
                  setSelectedBedName('');
                }}
              >
                <X size={22} color={COLORS.neutral[900]} />
              </TouchableOpacity>
            </View>
            {selectedRoom ? (
              <View style={styles.selectedRoomBox}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Text style={styles.selectedRoomTitle}>
                    Room {selectedRoom.name} ({selectedRoom.type?.replace(/_/g, ' ')})
                  </Text>
                  <Text style={styles.selectedRoomPrice}>
                    ₹{Number(selectedRoom.price || 0).toLocaleString('en-IN')}/mo
                  </Text>
                </View>
                {Array.isArray(selectedRoom.vacantBeds) && selectedRoom.vacantBeds.length > 0 ? (
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
                    {selectedRoom.vacantBeds.map((b: any) => {
                      const active = selectedBedName === b.name;
                      return (
                        <TouchableOpacity
                          key={b.id || b.name}
                          onPress={() => setSelectedBedName(b.name)}
                          style={[
                            styles.modalBedChip,
                            active && { backgroundColor: COLORS.primary[600], borderColor: COLORS.primary[600] },
                          ]}
                        >
                          <Text style={[styles.modalBedChipText, active && { color: '#FFFFFF' }]}>
                            Bed {b.name}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                ) : null}
              </View>
            ) : null}
            <TextInput
              value={leadName}
              onChangeText={setLeadName}
              placeholder="Your Name"
              style={styles.modalInput}
              placeholderTextColor={COLORS.neutral[400]}
            />
            <TextInput
              value={leadPhone}
              onChangeText={setLeadPhone}
              placeholder="10-digit Phone"
              keyboardType="numeric"
              maxLength={10}
              style={styles.modalInput}
              placeholderTextColor={COLORS.neutral[400]}
            />
            {selectedRoom ? (
              <TextInput
                value={moveInDate}
                onChangeText={setMoveInDate}
                placeholder="Preferred Move-in (YYYY-MM-DD)"
                style={styles.modalInput}
                placeholderTextColor={COLORS.neutral[400]}
              />
            ) : null}
            <TextInput
              value={leadMessage}
              onChangeText={setLeadMessage}
              placeholder={
                selectedRoom
                  ? 'Optional note for owner (timing, preferences...)'
                  : 'Message (e.g. Looking for 2-sharing from next month)'
              }
              multiline
              style={[styles.modalInput, { height: 84, textAlignVertical: 'top', paddingTop: 12 }]}
              placeholderTextColor={COLORS.neutral[400]}
            />
            <TouchableOpacity
              onPress={handleSubmitLead}
              disabled={submitting}
              style={styles.modalPrimaryBtn}
              activeOpacity={0.85}
            >
              <Text style={styles.modalPrimaryBtnText}>
                {submitting ? 'Sending...' : selectedRoom ? 'Send Booking Request' : 'Submit Enquiry'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Visit Modal */}
      <Modal visible={visitModal} animationType="slide" transparent>
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalSheet, { paddingBottom: Math.max(insets.bottom, 22) }]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Schedule a Visit</Text>
              <TouchableOpacity onPress={() => setVisitModal(false)}>
                <X size={22} color={COLORS.neutral[900]} />
              </TouchableOpacity>
            </View>
            <TextInput
              value={leadName}
              onChangeText={setLeadName}
              placeholder="Your Name"
              style={styles.modalInput}
              placeholderTextColor={COLORS.neutral[400]}
            />
            <TextInput
              value={leadPhone}
              onChangeText={setLeadPhone}
              placeholder="10-digit Phone"
              keyboardType="numeric"
              maxLength={10}
              style={styles.modalInput}
              placeholderTextColor={COLORS.neutral[400]}
            />
            <TextInput
              value={visitDate}
              onChangeText={setVisitDate}
              placeholder="YYYY-MM-DD"
              style={styles.modalInput}
              placeholderTextColor={COLORS.neutral[400]}
            />
            <TouchableOpacity
              onPress={handleBookVisit}
              disabled={submitting}
              style={[styles.modalPrimaryBtn, { backgroundColor: COLORS.neutral[900] }]}
              activeOpacity={0.85}
            >
              <Text style={styles.modalPrimaryBtnText}>
                {submitting ? 'Booking...' : 'Confirm Visit'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Review Modal */}
      <Modal visible={reviewModal} animationType="slide" transparent>
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalSheet, { paddingBottom: Math.max(insets.bottom, 22) }]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Write a Review</Text>
              <TouchableOpacity onPress={() => setReviewModal(false)}>
                <X size={22} color={COLORS.neutral[900]} />
              </TouchableOpacity>
            </View>
            <View style={{ flexDirection: 'row', gap: 10, marginBottom: 14 }}>
              {[1, 2, 3, 4, 5].map((r) => (
                <TouchableOpacity key={r} onPress={() => setRating(r)} style={{ padding: 4 }}>
                  <Star size={28} color="#f59e0b" fill={r <= rating ? '#f59e0b' : 'none'} />
                </TouchableOpacity>
              ))}
            </View>
            <TextInput
              value={reviewComment}
              onChangeText={setReviewComment}
              placeholder="Share your experience..."
              multiline
              style={[styles.modalInput, { height: 88, textAlignVertical: 'top', paddingTop: 12 }]}
              placeholderTextColor={COLORS.neutral[400]}
            />
            <TouchableOpacity
              onPress={handleSubmitReview}
              disabled={submitting}
              style={styles.modalPrimaryBtn}
              activeOpacity={0.85}
            >
              <Text style={styles.modalPrimaryBtnText}>
                {submitting ? 'Posting...' : 'Post Review'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Tenant Registration / Login Gate Modal for Contacting PG Owner */}
      <Modal visible={authGateModal} animationType="slide" transparent>
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalSheet, { paddingBottom: Math.max(insets.bottom, 22) }]}>
            <View style={styles.modalHeader}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <View style={styles.gateIconBox}>
                  <ShieldCheck size={18} color={COLORS.primary[700]} />
                </View>
                <Text style={styles.modalTitle}>Register to Contact</Text>
              </View>
              <TouchableOpacity onPress={() => setAuthGateModal(false)}>
                <X size={22} color={COLORS.neutral[900]} />
              </TouchableOpacity>
            </View>

            <Text style={styles.gateDesc}>
              Please create a free Tenant account (or sign in) to {authGateAction} for{' '}
              <Text style={{ fontWeight: '800', color: COLORS.neutral[900] }}>{pg.title}</Text>.
            </Text>

            <TouchableOpacity
              onPress={() => {
                setAuthGateModal(false);
                router.push({
                  pathname: '/(auth)/register',
                  params: { role: 'TENANT', redirect: `/(tenant)/listing/${listingId}` },
                } as any);
              }}
              style={[styles.modalPrimaryBtn, { marginBottom: 10 }, SHADOWS.elevated]}
              activeOpacity={0.85}
            >
              <Text style={styles.modalPrimaryBtnText}>Register Free as Tenant</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => {
                setAuthGateModal(false);
                router.push({
                  pathname: '/(auth)/login',
                  params: { role: 'TENANT', redirect: `/(tenant)/listing/${listingId}` },
                } as any);
              }}
              style={styles.gateSecondaryBtn}
              activeOpacity={0.85}
            >
              <Text style={styles.gateSecondaryBtnText}>Already Registered? Sign In</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  errorContainer: {
    flex: 1,
    backgroundColor: COLORS.canvas,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  errorTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.error,
    marginBottom: 6,
  },
  errorSub: {
    fontSize: 12.5,
    color: COLORS.neutral[500],
    textAlign: 'center',
    marginBottom: 20,
  },
  errorBackBtn: {
    backgroundColor: COLORS.primary[600],
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  errorBackText: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
  stickyHeader: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 30,
    paddingHorizontal: 16,
    paddingBottom: 10,
  },
  stickyHeaderSolid: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.neutral[200],
  },
  stickyHeaderInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  headerIconBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255,255,255,0.94)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerIconBtnBordered: {
    backgroundColor: COLORS.neutral[100],
  },
  stickyHeaderTitle: {
    flex: 1,
    fontSize: 15.5,
    fontWeight: '800',
    color: COLORS.neutral[900],
  },
  expandHintPill: {
    position: 'absolute',
    bottom: 28,
    left: 16,
    backgroundColor: 'rgba(15,23,42,0.65)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  expandHintText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  photoCounterPill: {
    position: 'absolute',
    bottom: 28,
    right: 16,
    backgroundColor: 'rgba(15,23,42,0.68)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
  },
  photoCounterText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },
  contentSheet: {
    paddingHorizontal: 16,
    paddingTop: 16,
    marginTop: -18,
    backgroundColor: COLORS.canvas,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  sectionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.neutral[200],
  },
  badgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 10,
  },
  genderBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 14,
  },
  genderBadgeText: {
    fontSize: 11,
    fontWeight: '800',
  },
  verifiedBadge: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  verifiedBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#15803d',
  },
  featuredBadge: {
    backgroundColor: '#FFEDD5',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 14,
  },
  featuredBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#C2410C',
  },
  ratingBadge: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ratingBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#92400E',
  },
  pgTitle: {
    fontSize: 21,
    fontWeight: '900',
    color: COLORS.neutral[900],
    marginBottom: 6,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  locationText: {
    flex: 1,
    fontSize: 12.5,
    fontWeight: '500',
    color: COLORS.neutral[600],
    marginLeft: 6,
    textDecorationLine: 'underline',
  },
  priceGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 18,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.neutral[100],
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  priceLabel: {
    fontSize: 11,
    color: COLORS.neutral[500],
    marginBottom: 2,
  },
  priceValue: {
    fontSize: 22,
    fontWeight: '900',
    color: COLORS.primary[700],
  },
  priceUnit: {
    fontSize: 12,
    color: COLORS.neutral[500],
    marginLeft: 2,
  },
  priceSecondary: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.neutral[800],
  },
  zeroBrokerageBanner: {
    backgroundColor: '#F0FDF4',
    borderWidth: 1,
    borderColor: '#BBF7D0',
    borderRadius: 13,
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  zeroBrokerageText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#166534',
    flex: 1,
  },
  ctaRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },
  ctaPrimaryDark: {
    flex: 1,
    height: 46,
    borderRadius: 13,
    backgroundColor: COLORS.neutral[900],
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingHorizontal: 10,
  },
  ctaDarkText: {
    color: '#FFFFFF',
    fontSize: 13.5,
    fontWeight: '800',
  },
  ctaSecondaryLight: {
    flex: 1,
    height: 46,
    borderRadius: 13,
    backgroundColor: COLORS.primary[50],
    borderWidth: 1,
    borderColor: COLORS.primary[200],
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingHorizontal: 10,
  },
  ctaLightText: {
    color: COLORS.primary[700],
    fontSize: 13.5,
    fontWeight: '800',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '900',
    color: COLORS.neutral[900],
    marginBottom: 10,
  },
  sectionHeaderBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  infoLabel: {
    fontSize: 12.5,
    color: COLORS.neutral[500],
    fontWeight: '500',
  },
  infoValue: {
    fontSize: 12.5,
    fontWeight: '800',
    color: COLORS.neutral[900],
  },
  vacantPill: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
  },
  vacantPillText: {
    fontSize: 11,
    fontWeight: '800',
  },
  roomItemCard: {
    backgroundColor: COLORS.neutral[50],
    borderWidth: 1,
    borderColor: COLORS.neutral[200],
    borderRadius: 14,
    padding: 12,
    marginBottom: 8,
  },
  roomName: {
    fontSize: 13.5,
    fontWeight: '800',
    color: COLORS.neutral[900],
  },
  roomType: {
    fontSize: 11.5,
    color: COLORS.neutral[500],
    marginTop: 1,
  },
  roomPrice: {
    fontSize: 13.5,
    fontWeight: '900',
    color: COLORS.primary[700],
  },
  roomBeds: {
    fontSize: 11,
    fontWeight: '700',
    marginTop: 1,
  },
  roomBookRow: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.neutral[200],
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  bedChip: {
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  bedChipText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#047857',
  },
  bookRoomBtn: {
    backgroundColor: COLORS.primary[600],
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
  },
  bookRoomBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  descriptionText: {
    fontSize: 13.5,
    color: COLORS.neutral[600],
    lineHeight: 21,
  },
  rulesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 8,
  },
  ruleItem: {
    width: '48.5%',
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  ruleItemActive: {
    borderColor: '#BBF7D0',
    backgroundColor: '#F0FDF4',
  },
  ruleItemInactive: {
    borderColor: COLORS.neutral[200],
    backgroundColor: COLORS.neutral[50],
  },
  ruleLabel: {
    fontSize: 11.5,
    fontWeight: '600',
    marginLeft: 7,
    flex: 1,
  },
  ruleLabelActive: {
    color: '#166534',
  },
  ruleLabelInactive: {
    color: COLORS.neutral[400],
    textDecorationLine: 'line-through',
  },
  chargesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 8,
  },
  chargeBox: {
    width: '48.5%',
    backgroundColor: COLORS.neutral[50],
    borderWidth: 1,
    borderColor: COLORS.neutral[200],
    borderRadius: 12,
    padding: 11,
    alignItems: 'center',
  },
  chargeLabel: {
    fontSize: 11,
    color: COLORS.neutral[500],
  },
  chargeValue: {
    fontSize: 13.5,
    fontWeight: '800',
    color: COLORS.neutral[900],
    marginTop: 2,
  },
  amenitiesWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
  },
  amenityChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.primary[50],
    borderWidth: 1,
    borderColor: COLORS.primary[100],
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },
  amenityText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: COLORS.primary[800],
  },
  writeReviewLink: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.primary[600],
  },
  reviewBox: {
    backgroundColor: COLORS.neutral[50],
    borderWidth: 1,
    borderColor: COLORS.neutral[100],
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
  },
  reviewerName: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.neutral[900],
  },
  reviewStarsPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
    gap: 3,
  },
  reviewRatingText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#B45309',
  },
  reviewComment: {
    fontSize: 12,
    color: COLORS.neutral[600],
    lineHeight: 18,
  },
  noReviewsText: {
    fontSize: 12,
    color: COLORS.neutral[400],
  },
  stickyFooter: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: COLORS.neutral[200],
    paddingHorizontal: 16,
    paddingTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  footerPriceLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.neutral[400],
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  footerPriceValue: {
    fontSize: 17,
    fontWeight: '900',
    color: COLORS.primary[700],
  },
  footerPriceUnit: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.neutral[500],
  },
  footerActions: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 8,
  },
  footerCallBtn: {
    height: 42,
    paddingHorizontal: 14,
    borderRadius: 12,
    backgroundColor: COLORS.primary[600],
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  footerWaBtn: {
    height: 42,
    paddingHorizontal: 14,
    borderRadius: 12,
    backgroundColor: COLORS.success,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  footerVisitBtn: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: COLORS.neutral[900],
    alignItems: 'center',
    justifyContent: 'center',
  },
  footerBtnText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '800',
  },
  viewerContainer: {
    flex: 1,
    backgroundColor: '#000000',
    justifyContent: 'space-between',
  },
  viewerTopBar: {
    paddingHorizontal: 18,
    paddingBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  viewerTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
  viewerCounter: {
    color: 'rgba(255,255,255,0.65)',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
  },
  viewerCloseBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  viewerThumbs: {
    paddingHorizontal: 16,
    paddingTop: 10,
    gap: 8,
    alignItems: 'center',
  },
  viewerThumbBtn: {
    width: 56,
    height: 56,
    borderRadius: 10,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'transparent',
    opacity: 0.6,
  },
  viewerThumbBtnActive: {
    borderColor: COLORS.primary[400],
    opacity: 1,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.52)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    padding: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  modalTitle: {
    fontSize: 17.5,
    fontWeight: '900',
    color: COLORS.neutral[900],
  },
  selectedRoomBox: {
    backgroundColor: COLORS.primary[50],
    borderWidth: 1,
    borderColor: COLORS.primary[200],
    borderRadius: 14,
    padding: 12,
    marginBottom: 12,
  },
  selectedRoomTitle: {
    fontSize: 13.5,
    fontWeight: '900',
    color: COLORS.primary[900],
  },
  selectedRoomPrice: {
    fontSize: 13.5,
    fontWeight: '900',
    color: COLORS.primary[700],
  },
  modalBedChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.primary[200],
    backgroundColor: '#FFFFFF',
  },
  modalBedChipText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: COLORS.primary[800],
  },
  modalInput: {
    height: 46,
    backgroundColor: COLORS.neutral[50],
    borderWidth: 1,
    borderColor: COLORS.neutral[200],
    borderRadius: 12,
    paddingHorizontal: 14,
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.neutral[900],
    marginBottom: 11,
  },
  modalPrimaryBtn: {
    width: '100%',
    height: 48,
    borderRadius: 13,
    backgroundColor: COLORS.primary[600],
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalPrimaryBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
  gateIconBox: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: COLORS.primary[50],
    borderWidth: 1,
    borderColor: COLORS.primary[100],
    alignItems: 'center',
    justifyContent: 'center',
  },
  gateDesc: {
    fontSize: 13.5,
    color: COLORS.neutral[600],
    lineHeight: 20,
    marginBottom: 18,
  },
  gateSecondaryBtn: {
    width: '100%',
    height: 46,
    borderRadius: 13,
    backgroundColor: COLORS.neutral[100],
    borderWidth: 1,
    borderColor: COLORS.neutral[200],
    alignItems: 'center',
    justifyContent: 'center',
  },
  gateSecondaryBtnText: {
    color: COLORS.neutral[800],
    fontSize: 14,
    fontWeight: '700',
  },
});
