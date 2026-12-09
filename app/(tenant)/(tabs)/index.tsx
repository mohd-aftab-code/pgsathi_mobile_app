import React, { useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  Image,
  TextInput,
  Modal,
  ScrollView,
  RefreshControl,
  StyleSheet,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { useAuthStore } from '../../../src/store/authStore';
import { useWishlistStore } from '../../../src/store/wishlistStore';
import { useRouter } from 'expo-router';
import {
  MapPin,
  IndianRupee,
  Home,
  Bell,
  FileText,
  AlertCircle,
  Search,
  SlidersHorizontal,
  Heart,
  CheckCircle2,
  Utensils,
  Megaphone,
  ChevronDown,
  X,
  Wifi,
  Wind,
  ArrowRight,
  ArrowLeft,
  Building2,
  Sparkles,
  UserCheck,
} from 'lucide-react-native';
import { useQuery } from '@tanstack/react-query';
import {
  fetchHomeOverview,
  fetchListings,
  fetchCities,
  fetchTenantDashboard,
  fetchNotifications,
  fetchTenantSaved,
  Listing,
} from '../../../src/services/listingService';
import { Skeleton, BrandLogo, EmptyState } from '../../../src/components';
import { resolveImageUrl } from '../../../src/services/api';
import { COLORS, GRADIENTS, SHADOWS } from '../../../src/theme/tokens';

type SortMode = 'featured' | 'price_asc' | 'price_desc' | 'newest';

export default function TenantDashboard() {
  const { user, isAuthenticated } = useAuthStore();
  const { guestIds, toggleWishlist } = useWishlistStore();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const listRef = useRef<FlatList<any>>(null);

  const [viewMode, setViewMode] = useState<'auto' | 'explore'>('auto');
  const [showAllListings, setShowAllListings] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [selectedCity, setSelectedCity] = useState<{ slug: string; name: string } | null>(null);
  const [selectedGender, setSelectedGender] = useState<string>('');
  const [maxPrice, setMaxPrice] = useState<number | undefined>(undefined);
  const [foodIncluded, setFoodIncluded] = useState(false);
  const [sortBy, setSortBy] = useState<SortMode>('featured');
  const [cityModalOpen, setCityModalOpen] = useState(false);
  const [filterModalOpen, setFilterModalOpen] = useState(false);

  const { data: homeOverview } = useQuery({
    queryKey: ['home-overview'],
    queryFn: fetchHomeOverview,
  });

  const { data: dashboard, refetch: refetchDash } = useQuery({
    queryKey: ['tenant-dashboard'],
    queryFn: fetchTenantDashboard,
    enabled: isAuthenticated,
  });

  const { data: savedPGs } = useQuery({
    queryKey: ['tenant-saved'],
    queryFn: fetchTenantSaved,
    enabled: isAuthenticated,
  });

  const { data: notifData } = useQuery({
    queryKey: ['notifications-badge'],
    queryFn: () => fetchNotifications(5),
    enabled: isAuthenticated,
  });

  const { data: cities } = useQuery({
    queryKey: ['cities'],
    queryFn: fetchCities,
  });

  const {
    data: listings,
    isLoading,
    refetch: refetchListings,
    isRefetching,
  } = useQuery({
    queryKey: ['listings', selectedCity?.slug, selectedGender, searchText, maxPrice, foodIncluded, sortBy],
    queryFn: () =>
      fetchListings({
        limit: 30,
        city: selectedCity?.slug,
        gender: selectedGender || undefined,
        q: searchText.trim() || undefined,
        maxPrice,
        foodIncluded: foodIncluded || undefined,
        sort: sortBy,
      }),
  });

  const savedIdSet = useMemo(() => {
    if (isAuthenticated) {
      return new Set((savedPGs || []).map((p: any) => Number(p.id)));
    }
    return new Set(guestIds.map((id) => Number(id)));
  }, [isAuthenticated, savedPGs, guestIds]);

  const wishlistCount = savedIdSet.size;
  const isAssigned = Boolean(isAuthenticated && dashboard?.isAssigned && viewMode === 'auto');
  const unreadCount = notifData?.unreadCount || 0;

  const activeCities = useMemo(() => {
    const map = new Map<
      string,
      { id?: number; slug: string; name: string; state?: string; image?: string; pgCount?: number }
    >();
    const cityLookup = new Map<string, any>();
    for (const c of cities || []) {
      if (c?.slug) cityLookup.set(c.slug, c);
    }

    for (const tc of homeOverview?.topCities || []) {
      if (tc?.slug && tc.pgCount > 0) {
        map.set(tc.slug, {
          id: tc.id,
          slug: tc.slug,
          name: tc.name,
          state: tc.state,
          image: tc.image || cityLookup.get(tc.slug)?.imageUrl,
          pgCount: tc.pgCount,
        });
      }
    }

    for (const item of listings || []) {
      const c = item?.city;
      if (c?.slug && !map.has(c.slug)) {
        const meta = cityLookup.get(c.slug);
        map.set(c.slug, {
          id: c.id,
          slug: c.slug,
          name: c.name,
          state: meta?.state,
          image: meta?.imageUrl,
        });
      }
    }

    return Array.from(map.values());
  }, [homeOverview?.topCities, cities, listings]);

  const categories = [
    { id: '', name: 'All PGs' },
    { id: 'BOYS', name: 'Boys PG' },
    { id: 'GIRLS', name: 'Girls PG' },
    { id: 'COED', name: 'Co-ed PG' },
  ];

  const activeFilterCount =
    (maxPrice ? 1 : 0) + (sortBy !== 'featured' ? 1 : 0) + (foodIncluded ? 1 : 0);

  const hasActiveFilters = Boolean(
    selectedCity || selectedGender || maxPrice || searchText.trim() || foodIncluded || sortBy !== 'featured'
  );
  const isListingView = showAllListings || hasActiveFilters;

  const resetFilters = () => {
    setSelectedCity(null);
    setSelectedGender('');
    setMaxPrice(undefined);
    setFoodIncluded(false);
    setSortBy('featured');
    setSearchText('');
  };

  const handleBackToHome = () => {
    setShowAllListings(false);
    resetFilters();
  };

  const handleSaveToggle = async (id: string | number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    try {
      await toggleWishlist(id, isAuthenticated);
    } catch {
      // Non-fatal
    }
  };

  const renderAssignedDashboard = () => {
    const stay = dashboard.activeTenancy;
    const todayDow = (new Date().getDay() + 6) % 7;
    const todayMenu = (dashboard.messMenu || []).find(
      (m: any) => m.dayOfWeek === todayDow || m.dayOfWeek === todayDow + 1
    );

    return (
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={false} onRefresh={() => { refetchDash(); }} />}
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        <View style={styles.assignedHeader}>
          <View style={styles.assignedUserLeft}>
            <BrandLogo variant="icon" width={40} height={40} />
            <View style={{ flex: 1, marginLeft: 10 }}>
              <Text style={styles.assignedWelcome}>Welcome back,</Text>
              <Text style={styles.assignedName} numberOfLines={1}>
                {user?.name || user?.phone || 'Tenant'}
              </Text>
            </View>
          </View>
          <View style={styles.topRightActions}>
            <TouchableOpacity
              onPress={() => setViewMode('explore')}
              style={styles.exploreSwitchBtn}
            >
              <Text style={styles.exploreSwitchText}>Explore PGs</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => router.push('/(tenant)/notifications')}
              style={[styles.iconCircleBtn, SHADOWS.card]}
            >
              <Bell size={18} color={COLORS.neutral[900]} />
              {unreadCount > 0 && (
                <View style={styles.badgeDot}>
                  <Text style={styles.badgeDotText}>{unreadCount}</Text>
                </View>
              )}
            </TouchableOpacity>
          </View>
        </View>

        <View className="px-5 mb-6">
          <LinearGradient
            colors={GRADIENTS.primary}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{ borderRadius: 24, padding: 20, ...SHADOWS.elevated }}
          >
            <View className="flex-row items-center justify-between mb-4">
              <View className="flex-1 pr-2">
                <Text className="text-primary-100 font-bold text-xs uppercase tracking-wider mb-1">Your Stay</Text>
                <Text className="text-white font-black text-xl">{stay.listing?.title}</Text>
              </View>
              <View className="bg-white/20 p-2.5 rounded-xl border border-white/20">
                <Home size={22} color="#fff" />
              </View>
            </View>

            <View className="flex-row items-center gap-4 bg-black/15 rounded-2xl p-4 mb-4">
              <View className="flex-1">
                <Text className="text-primary-200 text-xs font-bold uppercase tracking-wider mb-1">Room</Text>
                <Text className="text-white font-bold text-lg">{stay.room?.name || 'N/A'}</Text>
              </View>
              <View className="w-px h-8 bg-white/20" />
              <View className="flex-1">
                <Text className="text-primary-200 text-xs font-bold uppercase tracking-wider mb-1">Bed</Text>
                <Text className="text-white font-bold text-lg">{stay.bed?.name || 'N/A'}</Text>
              </View>
              <View className="w-px h-8 bg-white/20" />
              <View className="flex-1">
                <Text className="text-primary-200 text-xs font-bold uppercase tracking-wider mb-1">Rent</Text>
                <Text className="text-white font-bold text-lg">₹{stay.monthlyRent}</Text>
              </View>
            </View>

            <View className="pt-4 border-t border-white/20 flex-row items-center justify-between">
              {dashboard.rentStatus === 'PAID' ? (
                <View className="flex-row items-center gap-2">
                  <CheckCircle2 size={18} color="#86efac" />
                  <Text className="text-green-200 font-bold text-sm">This month rent paid</Text>
                </View>
              ) : (
                <View className="flex-row items-center gap-2">
                  <AlertCircle size={18} color="#fca5a5" />
                  <Text className="text-red-200 font-bold text-sm">
                    Due: ₹{dashboard.rentDue?.toLocaleString('en-IN')}
                  </Text>
                </View>
              )}
              <TouchableOpacity
                onPress={() => router.push('/(tenant)/(tabs)/rent')}
                className="bg-white px-3.5 py-1.5 rounded-lg"
              >
                <Text className="text-primary-700 text-xs font-bold">View Bills</Text>
              </TouchableOpacity>
            </View>
          </LinearGradient>
        </View>

        <View className="px-5 mb-6">
          <Text className="text-lg font-black text-neutral-900 mb-3">Quick Actions</Text>
          <View className="flex-row gap-3">
            <TouchableOpacity
              onPress={() => router.push('/(tenant)/(tabs)/rent')}
              className="flex-1 bg-white p-4 rounded-2xl items-center border border-neutral-200/80"
              style={SHADOWS.card}
            >
              <View className="w-11 h-11 rounded-full bg-blue-50 items-center justify-center mb-2">
                <IndianRupee size={20} color="#3b82f6" />
              </View>
              <Text className="font-bold text-neutral-800 text-xs text-center">Rent &amp; Receipts</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => router.push('/(tenant)/add-complaint')}
              className="flex-1 bg-white p-4 rounded-2xl items-center border border-neutral-200/80"
              style={SHADOWS.card}
            >
              <View className="w-11 h-11 rounded-full bg-orange-50 items-center justify-center mb-2">
                <FileText size={20} color="#f97316" />
              </View>
              <Text className="font-bold text-neutral-800 text-xs text-center">Raise Issue</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => router.push('/(tenant)/bookings')}
              className="flex-1 bg-white p-4 rounded-2xl items-center border border-neutral-200/80"
              style={SHADOWS.card}
            >
              <View className="w-11 h-11 rounded-full bg-primary-50 items-center justify-center mb-2">
                <Home size={20} color={COLORS.primary[600]} />
              </View>
              <Text className="font-bold text-neutral-800 text-xs text-center">My Stays</Text>
            </TouchableOpacity>
          </View>
        </View>

        {todayMenu && (
          <View className="px-5 mb-6">
            <View className="bg-white rounded-2xl p-4 border border-neutral-200/80" style={SHADOWS.card}>
              <View className="flex-row items-center mb-3">
                <Utensils size={16} color={COLORS.secondary} />
                <Text className="text-base font-black text-neutral-900 ml-2">Today&apos;s Mess Menu</Text>
              </View>
              <View className="gap-1.5">
                {todayMenu.breakfast ? <Text className="text-xs text-neutral-600"><Text className="font-bold">Breakfast:</Text> {todayMenu.breakfast}</Text> : null}
                {todayMenu.lunch ? <Text className="text-xs text-neutral-600"><Text className="font-bold">Lunch:</Text> {todayMenu.lunch}</Text> : null}
                {todayMenu.snacks ? <Text className="text-xs text-neutral-600"><Text className="font-bold">Snacks:</Text> {todayMenu.snacks}</Text> : null}
                {todayMenu.dinner ? <Text className="text-xs text-neutral-600"><Text className="font-bold">Dinner:</Text> {todayMenu.dinner}</Text> : null}
              </View>
            </View>
          </View>
        )}

        {dashboard.announcements && dashboard.announcements.length > 0 && (
          <View className="px-5">
            <Text className="text-lg font-black text-neutral-900 mb-3">PG Notices</Text>
            {dashboard.announcements.map((a: any) => (
              <View key={a.id} className="bg-white rounded-2xl p-4 mb-3 border border-neutral-200/80 flex-row items-start" style={SHADOWS.card}>
                <View className="w-9 h-9 rounded-full bg-primary-50 items-center justify-center mr-3">
                  <Megaphone size={16} color={COLORS.primary[600]} />
                </View>
                <View className="flex-1">
                  <Text className="font-bold text-neutral-900 text-sm mb-1">{a.title}</Text>
                  <Text className="text-xs text-neutral-600 leading-5">{a.message}</Text>
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    );
  };

  const renderTopBar = () => (
    <View style={styles.topBar}>
      <View style={styles.topBarLeft}>
        {isListingView ? (
          <TouchableOpacity
            onPress={handleBackToHome}
            style={styles.backCircleBtn}
            accessibilityLabel="Back to home"
          >
            <ArrowLeft size={17} color={COLORS.neutral[800]} />
          </TouchableOpacity>
        ) : null}
        <BrandLogo
          variant="horizontal"
          width={132}
          height={35}
          style={!isListingView ? { marginLeft: -10 } : undefined}
        />
      </View>

      <View style={styles.topBarRight}>
        {dashboard?.isAssigned && (
          <TouchableOpacity
            onPress={() => setViewMode('auto')}
            style={styles.myPgPill}
          >
            <Text style={styles.myPgPillText}>My PG</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity
          onPress={() => router.push('/(tenant)/(tabs)/saved')}
          style={styles.iconCircleBtn}
          accessibilityLabel="Wishlist"
        >
          <Heart
            size={17}
            color={wishlistCount > 0 ? COLORS.error : COLORS.neutral[700]}
            fill={wishlistCount > 0 ? COLORS.error : 'none'}
          />
          {wishlistCount > 0 && (
            <View style={styles.badgeDot}>
              <Text style={styles.badgeDotText}>{wishlistCount > 9 ? '9+' : wishlistCount}</Text>
            </View>
          )}
        </TouchableOpacity>

        {!isAuthenticated ? (
          <TouchableOpacity
            onPress={() => router.push('/(auth)/login?role=TENANT')}
            style={styles.loginPillBtn}
            activeOpacity={0.85}
          >
            <UserCheck size={13} color="#FFFFFF" />
            <Text style={styles.loginPillText}>Sign In</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            onPress={() => router.push('/(tenant)/notifications')}
            style={styles.iconCircleBtn}
            accessibilityLabel="Notifications"
          >
            <Bell size={17} color={COLORS.neutral[800]} />
            {unreadCount > 0 && (
              <View style={styles.badgeDot}>
                <Text style={styles.badgeDotText}>{unreadCount > 9 ? '9+' : unreadCount}</Text>
              </View>
            )}
          </TouchableOpacity>
        )}
      </View>
    </View>
  );

  const renderDiscoveryHeader = () => (
    <View style={{ paddingBottom: 8 }}>
      {/* Hero Banner Header (Home Mode) */}
      {!isListingView ? (
        <View style={styles.heroIntro}>
          <View style={styles.heroTitleRow}>
            <View style={{ flex: 1, paddingRight: 8 }}>
              <Text style={styles.heroHeading}>
                Find Your Perfect PG
              </Text>
              <Text style={styles.heroSubtitle}>
                Discover PGs That Feel Like Home
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => setCityModalOpen(true)}
              style={styles.citySelectChip}
              activeOpacity={0.8}
            >
              <MapPin size={12} color={COLORS.primary[700]} />
              <Text style={styles.citySelectText} numberOfLines={1}>
                {selectedCity ? selectedCity.name : 'All Cities'}
              </Text>
              <ChevronDown size={12} color={COLORS.primary[700]} />
            </TouchableOpacity>
          </View>
        </View>
      ) : null}

      {/* Search Bar + Filter Button */}
      <View style={[styles.searchRowWrapper, isListingView && { paddingTop: 12 }]}>
        <View style={[styles.searchBox, SHADOWS.card]}>
          <Search size={17} color={COLORS.neutral[400]} />
          <TextInput
            value={searchText}
            onChangeText={setSearchText}
            placeholder="Search city, area, landmark or PG..."
            style={styles.searchInput}
            placeholderTextColor={COLORS.neutral[400]}
            returnKeyType="search"
            onSubmitEditing={() => setShowAllListings(true)}
          />
          {searchText.length > 0 && (
            <TouchableOpacity
              onPress={() => setSearchText('')}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <X size={16} color={COLORS.neutral[500]} />
            </TouchableOpacity>
          )}
        </View>

        <TouchableOpacity
          onPress={() => setFilterModalOpen(true)}
          accessibilityLabel="Open filters"
          activeOpacity={0.85}
          style={[
            styles.filterBtn,
            { backgroundColor: activeFilterCount > 0 ? COLORS.neutral[900] : COLORS.primary[600] },
            SHADOWS.elevated,
          ]}
        >
          <SlidersHorizontal size={17} color="#ffffff" />
          {activeFilterCount > 0 && (
            <View style={styles.filterCountBadge}>
              <Text style={styles.filterCountText}>{activeFilterCount}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      {/* Instant Quick Filter Chips (Always 1-tap away!) */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipsScroll}
      >
        <TouchableOpacity
          onPress={() => setCityModalOpen(true)}
          style={[
            styles.chipPill,
            selectedCity ? styles.chipPillActiveSoft : styles.chipPillIdle,
          ]}
        >
          <MapPin size={12} color={COLORS.primary[700]} />
          <Text style={[styles.chipText, selectedCity && { color: COLORS.primary[700] }]}>
            {selectedCity ? selectedCity.name : 'City'}
          </Text>
          <ChevronDown size={12} color={COLORS.primary[700]} />
        </TouchableOpacity>

        {categories.map((item) => {
          const active = selectedGender === item.id && (item.id !== '' || isListingView);
          return (
            <TouchableOpacity
              key={item.id || 'all'}
              onPress={() => {
                Haptics.selectionAsync();
                setSelectedGender(item.id);
                if (item.id === '' && !hasActiveFilters) {
                  setShowAllListings(true);
                }
              }}
              style={[
                styles.chipPill,
                active ? styles.chipPillActive : styles.chipPillIdle,
              ]}
            >
              <Text style={[styles.chipText, active && styles.chipTextActive]}>
                {item.name}
              </Text>
            </TouchableOpacity>
          );
        })}

        <TouchableOpacity
          onPress={() => {
            Haptics.selectionAsync();
            setFoodIncluded((v) => !v);
          }}
          style={[
            styles.chipPill,
            foodIncluded ? styles.chipPillFoodActive : styles.chipPillIdle,
          ]}
        >
          <Utensils size={12} color={foodIncluded ? '#FFFFFF' : COLORS.success} />
          <Text style={[styles.chipText, foodIncluded && styles.chipTextActive]}>
            Food Included
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => {
            Haptics.selectionAsync();
            setMaxPrice((prev) => (prev === 8000 ? undefined : 8000));
          }}
          style={[
            styles.chipPill,
            maxPrice === 8000 ? styles.chipPillActive : styles.chipPillIdle,
          ]}
        >
          <Text style={[styles.chipText, maxPrice === 8000 && styles.chipTextActive]}>
            Under ₹8k
          </Text>
        </TouchableOpacity>
      </ScrollView>

      {!isListingView ? (
        <>
          {/* Popular Cities Horizontal Carousel */}
          {activeCities.length > 0 && (
            <View style={{ marginTop: 14, marginBottom: 18 }}>
              <View style={styles.sectionHeaderRow}>
                <Text style={styles.sectionTitle}>Explore by City</Text>
                <TouchableOpacity
                  onPress={() => setCityModalOpen(true)}
                  style={styles.viewAllLink}
                >
                  <Text style={styles.viewAllText}>All Cities</Text>
                  <ArrowRight size={13} color={COLORS.primary[600]} />
                </TouchableOpacity>
              </View>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ paddingHorizontal: 18, gap: 10 }}
              >
                {activeCities.map((city) => {
                  const cityImg = city.image ? resolveImageUrl(city.image, '') : '';
                  return (
                    <TouchableOpacity
                      key={city.slug}
                      onPress={() => {
                        Haptics.selectionAsync();
                        setSelectedCity({ slug: city.slug, name: city.name });
                      }}
                      activeOpacity={0.88}
                      style={[styles.cityCard, SHADOWS.card]}
                    >
                      {cityImg ? (
                        <Image
                          source={{ uri: cityImg }}
                          style={styles.cityCardImg}
                          resizeMode="cover"
                        />
                      ) : (
                        <View style={styles.cityCardFallback}>
                          <MapPin size={22} color="#ffffff" />
                        </View>
                      )}
                      <LinearGradient
                        colors={['transparent', 'rgba(15,23,42,0.85)']}
                        style={styles.cityCardOverlay}
                      />
                      <View style={styles.cityCardLabel}>
                        <Text style={styles.cityNameText} numberOfLines={1}>
                          {city.name}
                        </Text>
                        {typeof city.pgCount === 'number' && city.pgCount > 0 ? (
                          <Text style={styles.cityCountText} numberOfLines={1}>
                            {city.pgCount} {city.pgCount === 1 ? 'PG' : 'PGs'}
                          </Text>
                        ) : null}
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>
          )}

          {/* Quick Action Strip: Browse PGs + Wishlist */}
          <View style={styles.quickActionGrid}>
            <TouchableOpacity
              onPress={() => setShowAllListings(true)}
              activeOpacity={0.86}
              style={[styles.quickActionPrimary, SHADOWS.elevated]}
            >
              <View style={styles.quickIconLight}>
                <Sparkles size={15} color="#FFFFFF" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.quickTitleLight} numberOfLines={1}>
                  Browse PGs
                </Text>
                <Text style={styles.quickSubLight} numberOfLines={1}>
                  {homeOverview?.stats?.pgCount || listings?.length || 0}+ live PGs
                </Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => router.push('/(tenant)/(tabs)/saved')}
              activeOpacity={0.86}
              style={[styles.quickActionSecondary, SHADOWS.card]}
            >
              <View style={styles.quickIconRose}>
                <Heart
                  size={15}
                  color={COLORS.error}
                  fill={wishlistCount > 0 ? COLORS.error : 'none'}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.quickTitleDark} numberOfLines={1}>
                  My Wishlist
                </Text>
                <Text style={styles.quickSubDark} numberOfLines={1}>
                  {wishlistCount} {wishlistCount === 1 ? 'PG saved' : 'saved'}
                </Text>
              </View>
            </TouchableOpacity>
          </View>

          {/* Recommended PGs Header */}
          <View style={styles.sectionHeaderRow}>
            <View style={{ flex: 1, paddingRight: 8 }}>
              <Text style={styles.sectionTitle}>Recommended PGs</Text>
              <Text style={styles.sectionSubtitle} numberOfLines={1}>
                Tap heart to save · Tap card for rooms
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => setShowAllListings(true)}
              style={styles.viewAllLink}
            >
              <Text style={styles.viewAllText}>View All</Text>
              <ArrowRight size={13} color={COLORS.primary[600]} />
            </TouchableOpacity>
          </View>
        </>
      ) : (
        <View style={styles.resultsBar}>
          <View style={{ flex: 1, paddingRight: 8 }}>
            <Text style={styles.resultsHeading}>
              {selectedCity ? `PGs in ${selectedCity.name}` : 'Matching PGs'}
            </Text>
            <Text style={styles.resultsCount}>
              {isLoading ? 'Searching PGs...' : `${(listings || []).length} properties available`}
            </Text>
          </View>
          {hasActiveFilters && (
            <TouchableOpacity onPress={resetFilters} style={styles.resetPill}>
              <Text style={styles.resetPillText}>Reset</Text>
            </TouchableOpacity>
          )}
        </View>
      )}
    </View>
  );

  const recommendedListings = (listings || []).slice(0, 6);
  const displayedListings = isListingView ? listings || [] : recommendedListings;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      {isAssigned ? (
        renderAssignedDashboard()
      ) : (
        <View style={{ flex: 1 }}>
          {renderTopBar()}
          <FlatList
            ref={listRef}
            data={(isLoading ? [1, 2, 3] : displayedListings) as any[]}
            keyExtractor={(item, index) => (isLoading ? `skel-${index}` : String(item.id))}
            ListHeaderComponent={renderDiscoveryHeader()}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            refreshControl={
              <RefreshControl
                refreshing={isRefetching}
                onRefresh={() => {
                  refetchListings();
                }}
              />
            }
            contentContainerStyle={{ paddingBottom: 32 }}
            ListEmptyComponent={
              !isLoading ? (
                <View style={{ paddingHorizontal: 18 }}>
                  <EmptyState
                    icon={<Search size={28} color={COLORS.primary[600]} />}
                    title="No PGs found"
                    description="Try clearing your search or adjusting city and filter options."
                    actionLabel={hasActiveFilters ? 'Reset Filters' : undefined}
                    onAction={hasActiveFilters ? resetFilters : undefined}
                  />
                </View>
              ) : undefined
            }
            ListFooterComponent={
              !isLoading && !isListingView && (listings || []).length > 6 ? (
                <View style={{ paddingHorizontal: 18, marginTop: 4 }}>
                  <TouchableOpacity
                    onPress={() => setShowAllListings(true)}
                    style={[styles.seeAllFooterBtn, SHADOWS.card]}
                    activeOpacity={0.85}
                  >
                    <Text style={styles.seeAllFooterText}>
                      See All {(listings || []).length} PGs
                    </Text>
                    <ArrowRight size={16} color={COLORS.primary[700]} />
                  </TouchableOpacity>
                </View>
              ) : undefined
            }
            renderItem={({ item }) => {
              if (isLoading) {
                return (
                  <View style={[styles.pgCard, SHADOWS.card]}>
                    <Skeleton height={168} borderRadius={0} />
                    <View style={{ padding: 14 }}>
                      <Skeleton width="65%" height={20} style={{ marginBottom: 8 }} />
                      <Skeleton width="45%" height={14} />
                    </View>
                  </View>
                );
              }

              const listing = item as Listing;
              const isWishlisted = savedIdSet.has(Number(listing.id));
              const rawPhoto =
                listing.photos && listing.photos.length > 0 ? listing.photos[0].url : undefined;
              const imageUrl = rawPhoto ? resolveImageUrl(rawPhoto, '') : '';
              const location = [listing.landmark, listing.locality?.name, listing.city?.name]
                .filter(Boolean)
                .join(', ');
              const genderLabel =
                listing.genderAllowed === 'BOYS'
                  ? 'Boys PG'
                  : listing.genderAllowed === 'GIRLS'
                    ? 'Girls PG'
                    : 'Co-ed PG';
              const availableBeds = (listing as any).availableBeds;
              const hasAvailability = typeof availableBeds === 'number' && availableBeds > 0;
              const hasPrice = typeof listing.priceMin === 'number' && listing.priceMin > 0;

              return (
                <TouchableOpacity
                  style={[styles.pgCard, SHADOWS.card]}
                  activeOpacity={0.9}
                  onPress={() => router.push(`/(tenant)/listing/${listing.id}`)}
                >
                  <View style={{ position: 'relative' }}>
                    {imageUrl ? (
                      <Image
                        source={{ uri: imageUrl }}
                        style={{ width: '100%', height: isListingView ? 194 : 168, backgroundColor: COLORS.neutral[200] }}
                        resizeMode="cover"
                      />
                    ) : (
                      <View
                        style={{
                          width: '100%',
                          height: isListingView ? 168 : 148,
                          backgroundColor: COLORS.primary[50],
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Building2 size={36} color={COLORS.primary[600]} />
                      </View>
                    )}

                    <LinearGradient
                      colors={['transparent', 'rgba(0,0,0,0.52)']}
                      style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 76 }}
                    />

                    {listing.isFeatured && (
                      <View style={styles.featuredBadge}>
                        <Text style={styles.featuredBadgeText}>Featured</Text>
                      </View>
                    )}

                    <TouchableOpacity
                      onPress={() => handleSaveToggle(listing.id)}
                      activeOpacity={0.8}
                      style={[
                        styles.wishlistBtn,
                        isWishlisted && styles.wishlistBtnActive,
                      ]}
                    >
                      <Heart
                        size={17}
                        color={isWishlisted ? COLORS.error : '#FFFFFF'}
                        fill={isWishlisted ? COLORS.error : 'none'}
                      />
                    </TouchableOpacity>

                    <View style={styles.imageBottomBadges}>
                      <View style={styles.genderBadge}>
                        <Text style={styles.genderBadgeText}>{genderLabel}</Text>
                      </View>
                      {hasAvailability && (
                        <View style={styles.bedsBadge}>
                          <Text style={styles.bedsBadgeText}>
                            {availableBeds} {availableBeds === 1 ? 'bed' : 'beds'} free
                          </Text>
                        </View>
                      )}
                    </View>
                  </View>

                  <View style={styles.cardBody}>
                    <View style={styles.cardTitleRow}>
                      <Text style={styles.cardTitle} numberOfLines={1}>
                        {listing.title}
                      </Text>
                      {hasPrice ? (
                        <View style={styles.priceInline}>
                          <Text style={styles.priceText}>
                            ₹{listing.priceMin.toLocaleString('en-IN')}
                          </Text>
                          <Text style={styles.priceUnit}>/mo</Text>
                        </View>
                      ) : null}
                    </View>

                    <View style={styles.locationRow}>
                      <MapPin size={12} color={COLORS.accent} />
                      <Text style={styles.locationText} numberOfLines={1}>
                        {location || listing.address || listing.city?.name || ''}
                      </Text>
                    </View>

                    <View style={styles.tagsRow}>
                      <View style={styles.miniTag}>
                        <Wifi size={11} color={COLORS.neutral[600]} />
                        <Text style={styles.miniTagText}>WiFi</Text>
                      </View>
                      <View style={styles.miniTag}>
                        <Wind size={11} color={COLORS.neutral[600]} />
                        <Text style={styles.miniTagText}>AC Opt.</Text>
                      </View>
                      {listing.foodIncluded && (
                        <View style={styles.foodTag}>
                          <Utensils size={11} color={COLORS.success} />
                          <Text style={styles.foodTagText}>Food</Text>
                        </View>
                      )}
                    </View>

                    <View style={styles.cardFooter}>
                      <View style={styles.verifiedPill}>
                        <CheckCircle2 size={12} color={COLORS.success} />
                        <Text style={styles.verifiedText}>
                          {listing.isVerified ? 'Verified On-Site' : 'Direct Owner'}
                        </Text>
                      </View>
                      <View style={styles.detailsCta}>
                        <Text style={styles.detailsCtaText}>View &amp; Book</Text>
                        <ArrowRight size={13} color={COLORS.primary[600]} />
                      </View>
                    </View>
                  </View>
                </TouchableOpacity>
              );
            }}
          />
        </View>
      )}

      {/* City Picker Modal */}
      <Modal visible={cityModalOpen} animationType="slide" transparent>
        <View style={styles.modalBackdrop}>
          <View
            style={[
              styles.modalSheet,
              { maxHeight: '72%', paddingBottom: Math.max(insets.bottom, 20) },
            ]}
          >
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select City</Text>
              <TouchableOpacity onPress={() => setCityModalOpen(false)}>
                <X size={22} color={COLORS.neutral[900]} />
              </TouchableOpacity>
            </View>
            <ScrollView showsVerticalScrollIndicator={false}>
              <TouchableOpacity
                onPress={() => {
                  setSelectedCity(null);
                  setShowAllListings(true);
                  setCityModalOpen(false);
                }}
                style={styles.cityModalRow}
              >
                <Text style={styles.cityModalAllText}>All Cities</Text>
              </TouchableOpacity>
              {activeCities.map((c) => (
                <TouchableOpacity
                  key={c.slug}
                  onPress={() => {
                    setSelectedCity({ slug: c.slug, name: c.name });
                    setCityModalOpen(false);
                  }}
                  style={styles.cityModalRow}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}>
                    <MapPin size={15} color={COLORS.primary[600]} />
                    <View style={{ flex: 1 }}>
                      <Text style={styles.cityModalName}>{c.name}</Text>
                      {typeof c.pgCount === 'number' && c.pgCount > 0 ? (
                        <Text style={styles.cityModalCount}>
                          {c.pgCount} {c.pgCount === 1 ? 'PG available' : 'PGs available'}
                        </Text>
                      ) : null}
                    </View>
                  </View>
                  <ArrowRight size={15} color={COLORS.neutral[400]} />
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Budget & Sort Filter Modal */}
      <Modal visible={filterModalOpen} animationType="slide" transparent>
        <View style={styles.modalBackdrop}>
          <View
            style={[
              styles.modalSheet,
              { paddingBottom: Math.max(insets.bottom, 20) },
            ]}
          >
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Filter &amp; Sort PGs</Text>
              <TouchableOpacity onPress={() => setFilterModalOpen(false)}>
                <X size={22} color={COLORS.neutral[900]} />
              </TouchableOpacity>
            </View>

            <Text style={styles.filterGroupLabel}>Sort Order</Text>
            <View style={styles.filterChipsWrap}>
              {[
                { key: 'featured', label: 'Featured' },
                { key: 'price_asc', label: 'Rent: Low to High' },
                { key: 'price_desc', label: 'Rent: High to Low' },
                { key: 'newest', label: 'Newest' },
              ].map((s) => {
                const active = sortBy === s.key;
                return (
                  <TouchableOpacity
                    key={s.key}
                    onPress={() => setSortBy(s.key as SortMode)}
                    style={[styles.modalChip, active && styles.modalChipActive]}
                  >
                    <Text style={[styles.modalChipText, active && styles.modalChipTextActive]}>
                      {s.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={styles.filterGroupLabel}>Max Monthly Budget</Text>
            <View style={styles.filterChipsWrap}>
              {[undefined, 5000, 8000, 12000, 15000, 20000].map((val) => {
                const active = maxPrice === val;
                return (
                  <TouchableOpacity
                    key={String(val)}
                    onPress={() => setMaxPrice(val)}
                    style={[styles.modalChip, active && styles.modalChipActive]}
                  >
                    <Text style={[styles.modalChipText, active && styles.modalChipTextActive]}>
                      {val ? `Up to ₹${val.toLocaleString('en-IN')}` : 'Any Budget'}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <TouchableOpacity
              onPress={() => setFilterModalOpen(false)}
              activeOpacity={0.85}
              style={styles.applyFilterBtn}
            >
              <Text style={styles.applyFilterText}>Apply Filters</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.canvas,
  },
  topBar: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.neutral[100],
  },
  topBarLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  backCircleBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.neutral[100],
    alignItems: 'center',
    justifyContent: 'center',
  },
  topBarRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  myPgPill: {
    backgroundColor: COLORS.primary[600],
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 12,
  },
  myPgPillText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  iconCircleBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.neutral[100],
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  badgeDot: {
    position: 'absolute',
    top: -3,
    right: -3,
    minWidth: 17,
    height: 17,
    paddingHorizontal: 4,
    borderRadius: 9,
    backgroundColor: COLORS.error,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeDotText: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  loginPillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.primary[600],
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 12,
  },
  loginPillText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  assignedHeader: {
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  assignedUserLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    paddingRight: 8,
  },
  assignedWelcome: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.neutral[500],
    textTransform: 'uppercase',
    letterSpacing: 0.7,
  },
  assignedName: {
    fontSize: 18,
    fontWeight: '900',
    color: COLORS.neutral[900],
  },
  topRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  exploreSwitchBtn: {
    backgroundColor: COLORS.primary[50],
    borderWidth: 1,
    borderColor: COLORS.primary[200],
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
  },
  exploreSwitchText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary[700],
  },
  heroIntro: {
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 10,
  },
  heroTitleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  heroHeading: {
    fontSize: 18.5,
    fontWeight: '900',
    color: COLORS.neutral[900],
    letterSpacing: -0.3,
  },
  heroSubtitle: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.neutral[600],
    marginTop: 2,
    letterSpacing: -0.1,
  },
  citySelectChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: COLORS.primary[200],
    paddingHorizontal: 10,
    paddingVertical: 6.5,
    borderRadius: 12,
    flexShrink: 0,
  },
  citySelectText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: COLORS.primary[700],
  },
  searchRowWrapper: {
    paddingHorizontal: 18,
    paddingBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  searchBox: {
    flex: 1,
    height: 46,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.neutral[200],
    paddingHorizontal: 13,
    flexDirection: 'row',
    alignItems: 'center',
  },
  searchInput: {
    flex: 1,
    height: '100%',
    marginLeft: 9,
    fontSize: 13.5,
    fontWeight: '600',
    color: COLORS.neutral[900],
    paddingVertical: 0,
    textAlignVertical: 'center',
    includeFontPadding: false,
  },
  filterBtn: {
    width: 46,
    height: 46,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  filterCountBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: COLORS.secondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterCountText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  chipsScroll: {
    paddingHorizontal: 18,
    paddingVertical: 4,
    gap: 8,
  },
  chipPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 13,
    height: 35,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: COLORS.neutral[200],
  },
  chipPillIdle: {
    backgroundColor: '#FFFFFF',
    borderColor: COLORS.neutral[200],
  },
  chipPillActive: {
    backgroundColor: COLORS.primary[600],
    borderColor: COLORS.primary[600],
  },
  chipPillActiveSoft: {
    backgroundColor: COLORS.primary[50],
    borderColor: COLORS.primary[300],
  },
  chipPillFoodActive: {
    backgroundColor: COLORS.success,
    borderColor: COLORS.success,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.neutral[700],
  },
  chipTextActive: {
    color: '#FFFFFF',
  },
  sectionHeaderRow: {
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 16.5,
    fontWeight: '900',
    color: COLORS.neutral[900],
  },
  sectionSubtitle: {
    fontSize: 11.5,
    fontWeight: '500',
    color: COLORS.neutral[500],
    marginTop: 1,
  },
  viewAllLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  viewAllText: {
    fontSize: 12.5,
    fontWeight: '800',
    color: COLORS.primary[600],
  },
  cityCard: {
    width: 118,
    height: 108,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: COLORS.primary[900],
    position: 'relative',
  },
  cityCardImg: {
    width: '100%',
    height: '100%',
  },
  cityCardFallback: {
    width: '100%',
    height: '100%',
    backgroundColor: COLORS.primary[700],
    alignItems: 'center',
    justifyContent: 'center',
  },
  cityCardOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 54,
  },
  cityCardLabel: {
    position: 'absolute',
    left: 10,
    right: 10,
    bottom: 9,
  },
  cityNameText: {
    fontSize: 12.5,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  cityCountText: {
    fontSize: 10,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.85)',
  },
  quickActionGrid: {
    paddingHorizontal: 18,
    flexDirection: 'row',
    gap: 10,
    marginBottom: 18,
  },
  quickActionPrimary: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.primary[600],
    borderRadius: 15,
    paddingHorizontal: 11,
    paddingVertical: 11,
  },
  quickIconLight: {
    width: 32,
    height: 32,
    borderRadius: 9,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickTitleLight: {
    fontSize: 13,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  quickSubLight: {
    fontSize: 10.5,
    fontWeight: '500',
    color: '#EDE9FE',
    marginTop: 1,
  },
  quickActionSecondary: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: COLORS.neutral[200],
    borderRadius: 15,
    paddingHorizontal: 11,
    paddingVertical: 11,
  },
  quickIconRose: {
    width: 32,
    height: 32,
    borderRadius: 9,
    backgroundColor: '#FEF2F2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickTitleDark: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.neutral[900],
  },
  quickSubDark: {
    fontSize: 10.5,
    fontWeight: '600',
    color: COLORS.neutral[500],
    marginTop: 1,
  },
  resultsBar: {
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 6,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  resultsHeading: {
    fontSize: 18,
    fontWeight: '900',
    color: COLORS.neutral[900],
  },
  resultsCount: {
    fontSize: 12,
    color: COLORS.neutral[500],
    marginTop: 1,
  },
  resetPill: {
    backgroundColor: COLORS.primary[50],
    borderWidth: 1,
    borderColor: COLORS.primary[200],
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
  },
  resetPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary[700],
  },
  pgCard: {
    marginHorizontal: 18,
    marginBottom: 14,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.neutral[200],
  },
  featuredBadge: {
    position: 'absolute',
    top: 12,
    left: 12,
    backgroundColor: COLORS.secondary,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 8,
  },
  featuredBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  wishlistBtn: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(15,23,42,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  wishlistBtnActive: {
    backgroundColor: '#FFFFFF',
  },
  imageBottomBadges: {
    position: 'absolute',
    bottom: 10,
    left: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  genderBadge: {
    backgroundColor: 'rgba(255,255,255,0.95)',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 8,
  },
  genderBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.primary[900],
  },
  bedsBadge: {
    backgroundColor: 'rgba(5,150,105,0.94)',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 8,
  },
  bedsBadgeText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  cardBody: {
    padding: 14,
  },
  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 4,
  },
  cardTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: '900',
    color: COLORS.neutral[900],
  },
  priceInline: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  priceText: {
    fontSize: 16,
    fontWeight: '900',
    color: COLORS.primary[700],
  },
  priceUnit: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.neutral[500],
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  locationText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.neutral[500],
    marginLeft: 4,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 10,
  },
  miniTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.neutral[100],
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 7,
  },
  miniTagText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.neutral[600],
  },
  foodTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 7,
  },
  foodTagText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#047857',
  },
  cardFooter: {
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.neutral[100],
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  verifiedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  verifiedText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#065F46',
  },
  detailsCta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  detailsCtaText: {
    fontSize: 12.5,
    fontWeight: '800',
    color: COLORS.primary[600],
  },
  seeAllFooterBtn: {
    height: 46,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: COLORS.primary[200],
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  seeAllFooterText: {
    fontSize: 13.5,
    fontWeight: '800',
    color: COLORS.primary[700],
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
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
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: COLORS.neutral[900],
  },
  cityModalRow: {
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.neutral[100],
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cityModalAllText: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.primary[600],
  },
  cityModalName: {
    fontSize: 14.5,
    fontWeight: '700',
    color: COLORS.neutral[800],
  },
  cityModalCount: {
    fontSize: 11.5,
    color: COLORS.neutral[500],
    marginTop: 1,
  },
  filterGroupLabel: {
    fontSize: 11.5,
    fontWeight: '800',
    color: COLORS.neutral[500],
    textTransform: 'uppercase',
    letterSpacing: 0.7,
    marginBottom: 8,
    marginTop: 6,
  },
  filterChipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 14,
  },
  modalChip: {
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: COLORS.neutral[50],
    borderWidth: 1,
    borderColor: COLORS.neutral[200],
  },
  modalChipActive: {
    backgroundColor: COLORS.primary[600],
    borderColor: COLORS.primary[600],
  },
  modalChipText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.neutral[700],
  },
  modalChipTextActive: {
    color: '#FFFFFF',
  },
  applyFilterBtn: {
    width: '100%',
    height: 48,
    borderRadius: 14,
    backgroundColor: COLORS.primary[600],
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
  },
  applyFilterText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#FFFFFF',
  },
});
