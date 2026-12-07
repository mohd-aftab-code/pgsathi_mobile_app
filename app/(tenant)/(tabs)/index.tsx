import React, { useState, useRef } from 'react';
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
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuthStore } from '../../../src/store/authStore';
import { useRouter } from 'expo-router';
import {
  MapPin,
  IndianRupee,
  Home,
  Bell,
  FileText,
  AlertCircle,
  Search,
  Filter,
  ShieldCheck,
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
} from 'lucide-react-native';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  fetchHomeOverview,
  fetchListings,
  fetchCities,
  fetchTenantDashboard,
  fetchNotifications,
  toggleSaveListing,
  Listing,
} from '../../../src/services/listingService';
import { Skeleton, BrandLogo, EmptyState } from '../../../src/components';
import { resolveImageUrl } from '../../../src/services/api';
import { COLORS, GRADIENTS, SHADOWS } from '../../../src/theme/tokens';

type SortMode = 'featured' | 'price_asc' | 'price_desc' | 'newest';

export default function TenantDashboard() {
  const { user, isAuthenticated } = useAuthStore();
  const router = useRouter();
  const queryClient = useQueryClient();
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
        limit: 25,
        city: selectedCity?.slug,
        gender: selectedGender || undefined,
        q: searchText.trim() || undefined,
        maxPrice,
        foodIncluded: foodIncluded || undefined,
        sort: sortBy,
      }),
  });

  const isAssigned = Boolean(isAuthenticated && dashboard?.isAssigned && viewMode === 'auto');
  const unreadCount = notifData?.unreadCount || 0;

  // Build active PG cities list dynamically from backend data (only cities with active PGs)
  const activeCities = React.useMemo(() => {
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

  const popularCities = activeCities.slice(0, 3);

  const pgTypeFilters = [
    { id: 'BOYS', name: 'Boys PG' },
    { id: 'GIRLS', name: 'Girls PG' },
    { id: 'COED', name: 'Co-ed PG' },
  ];

  const categories = [{ id: '', name: 'All PGs' }, ...pgTypeFilters];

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
    if (!isAuthenticated) {
      Alert.alert('Login Required', 'Please log in to save PGs.', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Login', onPress: () => router.push('/(auth)/login') },
      ]);
      return;
    }
    try {
      const res = await toggleSaveListing(id);
      Alert.alert(res.saved ? 'Saved' : 'Removed', res.saved ? 'PG added to your saved list.' : 'Removed from saved PGs.');
      queryClient.invalidateQueries({ queryKey: ['tenant-saved'] });
    } catch {
      Alert.alert('Error', 'Could not update saved list.');
    }
  };

  const renderAssignedDashboard = () => {
    const stay = dashboard.activeTenancy;
    const todayDow = (new Date().getDay() + 6) % 7;
    const todayMenu = (dashboard.messMenu || []).find((m: any) => m.dayOfWeek === todayDow || m.dayOfWeek === todayDow + 1);

    return (
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={false} onRefresh={() => { refetchDash(); }} />}
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        <View className="px-5 pt-4 pb-5 flex-row items-center justify-between">
          <View className="flex-row items-center flex-1">
            <View className="h-12 w-12 rounded-full bg-primary-100 items-center justify-center mr-3 border border-primary-200">
              <Text className="text-primary-700 font-bold text-lg">
                {(user?.name || 'T').charAt(0).toUpperCase()}
              </Text>
            </View>
            <View className="flex-1">
              <Text className="text-xs font-bold text-neutral-500 uppercase tracking-widest mb-0.5">
                Welcome back,
              </Text>
              <Text className="text-xl font-black text-neutral-900" numberOfLines={1}>
                {user?.name || user?.phone || 'Tenant'}
              </Text>
            </View>
          </View>
          <View className="flex-row items-center gap-2">
            <TouchableOpacity
              onPress={() => setViewMode('explore')}
              className="bg-primary-50 border border-primary-200 px-3 py-2 rounded-xl"
            >
              <Text className="text-xs font-bold text-primary-700">Explore PGs</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => router.push('/(tenant)/notifications')}
              className="w-10 h-10 bg-white border border-neutral-200 rounded-full items-center justify-center relative"
              style={SHADOWS.card}
            >
              <Bell size={18} color={COLORS.neutral[900]} />
              {unreadCount > 0 && (
                <View className="absolute -top-1 -right-1 bg-red-500 w-5 h-5 rounded-full items-center justify-center">
                  <Text className="text-[10px] text-white font-bold">{unreadCount}</Text>
                </View>
              )}
            </TouchableOpacity>
          </View>
        </View>

        <View className="px-5 mb-6">
          <LinearGradient
            colors={[...GRADIENTS.primary]}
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
              <Text className="font-bold text-neutral-800 text-xs text-center">Rent & Receipts</Text>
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
                <Text className="text-base font-black text-neutral-900 ml-2">Today's Mess Menu</Text>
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
    <View className="px-5 pt-2.5 pb-3 flex-row items-center justify-between bg-white border-b border-neutral-200/70">
      <View className="flex-row items-center gap-2.5">
        {isListingView && (
          <TouchableOpacity
            onPress={handleBackToHome}
            className="w-8 h-8 rounded-full bg-neutral-100 border border-neutral-200 items-center justify-center"
            accessibilityLabel="Back to home"
          >
            <ArrowLeft size={16} color={COLORS.neutral[800]} />
          </TouchableOpacity>
        )}
        <BrandLogo variant="horizontal" width={120} height={34} />
      </View>

      <View className="flex-row items-center gap-2">
        {dashboard?.isAssigned && (
          <TouchableOpacity
            onPress={() => setViewMode('auto')}
            className="bg-primary-600 px-3 py-1.5 rounded-xl"
          >
            <Text className="text-xs font-bold text-white">My PG</Text>
          </TouchableOpacity>
        )}
        {!isAuthenticated ? (
          <TouchableOpacity
            onPress={() => router.push('/(auth)/login')}
            className="bg-primary-600 px-3.5 py-1.5 rounded-xl"
          >
            <Text className="text-xs font-bold text-white">Login</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            onPress={() => router.push('/(tenant)/notifications')}
            className="w-9 h-9 bg-neutral-100 border border-neutral-200 rounded-full items-center justify-center relative"
            accessibilityLabel="Notifications"
          >
            <Bell size={16} color={COLORS.neutral[900]} />
            {unreadCount > 0 && (
              <View className="absolute -top-1 -right-1 bg-red-500 w-4 h-4 rounded-full items-center justify-center">
                <Text className="text-[9px] text-white font-bold">{unreadCount}</Text>
              </View>
            )}
          </TouchableOpacity>
        )}
      </View>
    </View>
  );

  const renderDiscoveryHeader = () => (
    <View className="pb-2">
      {/* Main Heading & Subtitle (only on Home View) */}
      {!isListingView ? (
        <View className="px-5 pt-4 pb-3">
          <Text className="text-2xl font-black text-neutral-900 tracking-tight">
            Find Your Perfect PG
          </Text>
          <Text className="text-xs font-medium text-neutral-500 mt-0.5">
            Discover PGs that feel like home.
          </Text>
        </View>
      ) : null}

      {/* Search Bar + Filter Icon (kept in same tree slot so keyboard focus stays intact) */}
      <View className={`px-5 ${isListingView ? 'pt-3.5' : ''} pb-3.5`}>
        <View className="flex-row items-center gap-2.5">
          <View
            className="flex-1 h-12 bg-white border border-neutral-200 rounded-2xl flex-row items-center px-3.5"
            style={SHADOWS.card}
          >
            <Search size={17} color={COLORS.neutral[400]} />
            <TextInput
              value={searchText}
              onChangeText={setSearchText}
              placeholder="Search city, area or PG name..."
              className="flex-1 ml-2.5 py-2.5 font-medium text-sm text-neutral-900"
              placeholderTextColor={COLORS.neutral[400]}
              returnKeyType="search"
              onSubmitEditing={() => setShowAllListings(true)}
            />
            {searchText.length > 0 && (
              <TouchableOpacity onPress={() => setSearchText('')} accessibilityLabel="Clear search">
                <X size={16} color={COLORS.neutral[500]} />
              </TouchableOpacity>
            )}
          </View>
          <TouchableOpacity
            onPress={() => setFilterModalOpen(true)}
            accessibilityLabel="Open filters"
            className={`h-12 w-12 rounded-2xl items-center justify-center ${
              maxPrice || foodIncluded || sortBy !== 'featured'
                ? 'bg-neutral-900'
                : 'bg-primary-600'
            }`}
            style={SHADOWS.elevated}
          >
            <Filter size={17} color="#ffffff" />
          </TouchableOpacity>
        </View>
      </View>

      {!isListingView ? (
        <>
          {/* Two Primary Action Cards: Find PG & Explore Cities */}
          <View className="px-5 flex-row gap-3 mb-5">
            <TouchableOpacity
              onPress={() => setShowAllListings(true)}
              activeOpacity={0.88}
              className="flex-1 bg-primary-600 rounded-2xl p-3.5"
              style={SHADOWS.elevated}
            >
              <View className="w-9 h-9 rounded-xl bg-white/20 items-center justify-center mb-2">
                <Search size={17} color="#ffffff" />
              </View>
              <Text className="text-white font-black text-[15px]">Find PG</Text>
              <Text className="text-primary-100 text-[11px] font-medium mt-0.5">
                Browse PG listings
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setCityModalOpen(true)}
              activeOpacity={0.88}
              className="flex-1 bg-white rounded-2xl p-3.5 border border-primary-200"
              style={SHADOWS.card}
            >
              <View className="w-9 h-9 rounded-xl bg-primary-50 items-center justify-center mb-2">
                <MapPin size={17} color={COLORS.primary[600]} />
              </View>
              <Text className="text-neutral-900 font-black text-[15px]">Explore Cities</Text>
              <Text className="text-neutral-500 text-[11px] font-medium mt-0.5">
                Choose your city
              </Text>
            </TouchableOpacity>
          </View>

          {/* Popular Cities (3 cities initially + View All) */}
          {popularCities.length > 0 && (
            <View className="px-5 mb-5">
              <View className="flex-row justify-between items-center mb-2.5">
                <Text className="text-base font-black text-neutral-900">Popular Cities</Text>
                <TouchableOpacity
                  onPress={() => setCityModalOpen(true)}
                  className="flex-row items-center gap-1 py-0.5"
                >
                  <Text className="text-xs font-extrabold text-primary-600">View All</Text>
                  <ArrowRight size={13} color={COLORS.primary[600]} />
                </TouchableOpacity>
              </View>

              <View className="flex-row gap-2.5">
                {popularCities.map((city) => {
                  const cityImg = city.image ? resolveImageUrl(city.image, '') : '';
                  return (
                    <TouchableOpacity
                      key={city.slug}
                      onPress={() => setSelectedCity({ slug: city.slug, name: city.name })}
                      activeOpacity={0.88}
                      className="flex-1 h-28 rounded-2xl overflow-hidden bg-primary-900 relative"
                      style={SHADOWS.card}
                    >
                      {cityImg ? (
                        <Image
                          source={{ uri: cityImg }}
                          className="w-full h-full"
                          resizeMode="cover"
                        />
                      ) : (
                        <View className="w-full h-full bg-primary-700 items-center justify-center">
                          <MapPin size={22} color="#ffffff" />
                        </View>
                      )}
                      <LinearGradient
                        colors={['transparent', 'rgba(15,23,42,0.82)']}
                        style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 56 }}
                      />
                      <View className="absolute bottom-2.5 left-2.5 right-2.5">
                        <Text className="text-xs font-black text-white" numberOfLines={1}>
                          {city.name}
                        </Text>
                        {typeof city.pgCount === 'number' && city.pgCount > 0 ? (
                          <Text className="text-[10px] font-semibold text-white/80" numberOfLines={1}>
                            {city.pgCount} {city.pgCount === 1 ? 'PG' : 'PGs'}
                          </Text>
                        ) : null}
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          )}

          {/* Browse PG Type: Boys PG, Girls PG, Co-ed PG */}
          <View className="px-5 mb-5">
            <Text className="text-xs font-extrabold uppercase tracking-wider text-neutral-500 mb-2">
              Browse PG Type
            </Text>
            <View className="flex-row gap-2">
              {pgTypeFilters.map((item) => {
                const active = selectedGender === item.id;
                return (
                  <TouchableOpacity
                    key={item.id}
                    onPress={() => setSelectedGender(item.id)}
                    activeOpacity={0.85}
                    className={`flex-1 py-2.5 rounded-xl items-center justify-center border ${
                      active
                        ? 'bg-primary-600 border-primary-600'
                        : 'bg-white border-primary-100'
                    }`}
                    style={SHADOWS.card}
                  >
                    <Text
                      className={`font-bold text-xs ${
                        active ? 'text-white' : 'text-neutral-800'
                      }`}
                    >
                      {item.name}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Recommended PGs Header */}
          <View className="px-5 flex-row justify-between items-center mb-2.5">
            <Text className="text-base font-black text-neutral-900">Recommended PGs</Text>
            <TouchableOpacity
              onPress={() => setShowAllListings(true)}
              className="flex-row items-center gap-1 py-0.5"
            >
              <Text className="text-xs font-extrabold text-primary-600">View All</Text>
              <ArrowRight size={13} color={COLORS.primary[600]} />
            </TouchableOpacity>
          </View>
        </>
      ) : (
        <>
          {/* Full Listing Filters (City + Gender + Food Chips) */}
          <View className="pl-5 mb-4">
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <TouchableOpacity
                onPress={() => setCityModalOpen(true)}
                className={`px-3.5 py-2 rounded-full mr-2 flex-row items-center gap-1 border ${
                  selectedCity ? 'bg-primary-50 border-primary-300' : 'bg-white border-neutral-200'
                }`}
              >
                <MapPin size={12} color={COLORS.primary[600]} />
                <Text className="font-bold text-xs text-primary-700">
                  {selectedCity ? selectedCity.name : 'All Cities'}
                </Text>
                <ChevronDown size={12} color={COLORS.primary[600]} />
              </TouchableOpacity>

              {categories.map((item) => {
                const active = selectedGender === item.id;
                return (
                  <TouchableOpacity
                    key={item.id || 'all'}
                    onPress={() => setSelectedGender(item.id)}
                    className={`px-4 py-2 rounded-full mr-2 flex-row items-center border ${
                      active ? 'bg-primary-600 border-primary-600' : 'bg-white border-neutral-200'
                    }`}
                  >
                    <Text className={`font-bold text-xs ${active ? 'text-white' : 'text-neutral-700'}`}>
                      {item.name}
                    </Text>
                  </TouchableOpacity>
                );
              })}

              <TouchableOpacity
                onPress={() => setFoodIncluded((v) => !v)}
                className={`px-4 py-2 rounded-full mr-5 flex-row items-center gap-1.5 border ${
                  foodIncluded ? 'bg-emerald-600 border-emerald-600' : 'bg-white border-neutral-200'
                }`}
              >
                <Utensils size={12} color={foodIncluded ? '#ffffff' : COLORS.success} />
                <Text className={`font-bold text-xs ${foodIncluded ? 'text-white' : 'text-neutral-700'}`}>
                  Food Included
                </Text>
              </TouchableOpacity>
            </ScrollView>
          </View>

          {/* Listings Header */}
          <View className="px-5 flex-row justify-between items-center mb-3">
            <View className="flex-1 pr-2">
              <Text className="text-xl font-black text-neutral-900">
                {selectedCity ? `PGs in ${selectedCity.name}` : 'All PGs'}
              </Text>
              <Text className="text-xs text-neutral-500">
                {isLoading ? 'Loading PGs...' : `${(listings || []).length} properties available`}
              </Text>
            </View>
            {hasActiveFilters && (
              <TouchableOpacity
                onPress={resetFilters}
                className="bg-primary-50 px-3 py-1.5 rounded-lg border border-primary-200"
              >
                <Text className="text-primary-700 font-bold text-xs">Reset</Text>
              </TouchableOpacity>
            )}
          </View>
        </>
      )}
    </View>
  );

  const recommendedListings = (listings || []).slice(0, 3);
  const displayedListings = isListingView ? listings || [] : recommendedListings;

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top']}>
      {isAssigned ? (
        renderAssignedDashboard()
      ) : (
        <View className="flex-1">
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
                <View className="px-5">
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
            renderItem={({ item }) => {
              if (isLoading) {
                if (!isListingView) {
                  return (
                    <View
                      className="mx-5 bg-white rounded-2xl mb-3 p-3 flex-row border border-neutral-200/80"
                      style={SHADOWS.card}
                    >
                      <Skeleton width={88} height={88} borderRadius={12} />
                      <View className="flex-1 ml-3 justify-center">
                        <Skeleton width="75%" height={16} style={{ marginBottom: 8 }} />
                        <Skeleton width="55%" height={12} style={{ marginBottom: 10 }} />
                        <Skeleton width="45%" height={16} />
                      </View>
                    </View>
                  );
                }
                return (
                  <View
                    className="mx-5 bg-white rounded-3xl mb-5 overflow-hidden border border-neutral-200/80"
                    style={SHADOWS.card}
                  >
                    <Skeleton height={200} borderRadius={0} />
                    <View className="p-4">
                      <Skeleton width="60%" height={22} style={{ marginBottom: 10 }} />
                      <Skeleton width="40%" height={16} />
                    </View>
                  </View>
                );
              }

              const listing = item as Listing;
              const rawPhoto = listing.photos && listing.photos.length > 0 ? listing.photos[0].url : undefined;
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

              if (!isListingView) {
                return (
                  <TouchableOpacity
                    className="mx-5 bg-white rounded-2xl mb-3 p-3 flex-row border border-neutral-200/90"
                    style={SHADOWS.card}
                    activeOpacity={0.88}
                    onPress={() => router.push(`/(tenant)/listing/${listing.id}`)}
                  >
                    {imageUrl ? (
                      <Image
                        source={{ uri: imageUrl }}
                        className="w-[88px] h-[88px] rounded-xl bg-neutral-200"
                        resizeMode="cover"
                      />
                    ) : (
                      <View className="w-[88px] h-[88px] rounded-xl bg-primary-50 border border-primary-100 items-center justify-center">
                        <Building2 size={26} color={COLORS.primary[600]} />
                      </View>
                    )}
                    <View className="flex-1 ml-3 justify-between">
                      <View>
                        <Text className="text-sm font-black text-neutral-900" numberOfLines={1}>
                          {listing.title}
                        </Text>
                        <View className="flex-row items-center mt-0.5">
                          <MapPin size={11} color={COLORS.accent} />
                          <Text className="text-[11px] font-medium text-neutral-500 ml-1 flex-1" numberOfLines={1}>
                            {location || listing.address || listing.city?.name || ''}
                          </Text>
                        </View>
                      </View>

                      <View className="flex-row items-center flex-wrap gap-1.5 mt-1.5">
                        <View className="bg-primary-50 border border-primary-100 px-2 py-0.5 rounded-md">
                          <Text className="text-primary-700 font-bold text-[10px]">{genderLabel}</Text>
                        </View>
                        {listing.foodIncluded && (
                          <View className="bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-md">
                            <Text className="text-emerald-700 font-bold text-[10px]">Food</Text>
                          </View>
                        )}
                        {hasAvailability && (
                          <View className="bg-green-50 border border-green-100 px-2 py-0.5 rounded-md">
                            <Text className="text-green-700 font-bold text-[10px]">
                              {availableBeds} {availableBeds === 1 ? 'bed' : 'beds'} left
                            </Text>
                          </View>
                        )}
                      </View>

                      <View className="flex-row items-center justify-between mt-1.5">
                        {hasPrice ? (
                          <View className="flex-row items-baseline">
                            <Text className="text-sm font-black text-primary-700">
                              ₹{listing.priceMin.toLocaleString('en-IN')}
                            </Text>
                            <Text className="text-[10px] font-medium text-neutral-500">/mo</Text>
                          </View>
                        ) : (
                          <Text className="text-[11px] font-semibold text-neutral-500">
                            Contact for rent
                          </Text>
                        )}
                        <View className="flex-row items-center gap-0.5">
                          <Text className="text-[11px] font-bold text-primary-600">View</Text>
                          <ArrowRight size={11} color={COLORS.primary[600]} />
                        </View>
                      </View>
                    </View>
                  </TouchableOpacity>
                );
              }

              return (
                <TouchableOpacity
                  className="mx-5 bg-white rounded-3xl mb-5 overflow-hidden border border-neutral-200/90"
                  style={SHADOWS.card}
                  activeOpacity={0.9}
                  onPress={() => router.push(`/(tenant)/listing/${listing.id}`)}
                >
                  <View className="relative">
                    {imageUrl ? (
                      <Image source={{ uri: imageUrl }} className="w-full h-52 bg-neutral-200" resizeMode="cover" />
                    ) : (
                      <View className="w-full h-44 bg-primary-50 items-center justify-center border-b border-primary-100">
                        <Building2 size={38} color={COLORS.primary[600]} />
                      </View>
                    )}
                    <LinearGradient
                      colors={['transparent', 'rgba(0,0,0,0.45)']}
                      style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 84 }}
                    />
                    {listing.isFeatured && (
                      <View className="absolute top-3.5 left-3.5 bg-orange-500 px-2.5 py-1 rounded-md">
                        <Text className="text-white font-extrabold text-[10px] uppercase tracking-wider">
                          Featured
                        </Text>
                      </View>
                    )}
                    <TouchableOpacity
                      onPress={() => handleSaveToggle(listing.id)}
                      className="absolute top-3.5 right-3.5 w-10 h-10 bg-black/45 rounded-full items-center justify-center"
                    >
                      <Heart size={18} color="#fff" />
                    </TouchableOpacity>
                    <View className="absolute bottom-3 left-3.5 flex-row items-center gap-1.5">
                      <View className="bg-white/95 px-2.5 py-1 rounded-lg">
                        <Text className="text-primary-900 font-extrabold text-[11px]">{genderLabel}</Text>
                      </View>
                      {hasAvailability && (
                        <View className="bg-emerald-600/95 px-2.5 py-1 rounded-lg">
                          <Text className="text-white font-bold text-[10px]">
                            {availableBeds} {availableBeds === 1 ? 'bed' : 'beds'} left
                          </Text>
                        </View>
                      )}
                    </View>
                  </View>

                  <View className="p-4">
                    <Text className="text-lg font-black text-neutral-900 mb-1" numberOfLines={1}>
                      {listing.title}
                    </Text>
                    <View className="flex-row items-center mb-3">
                      <MapPin size={13} color={COLORS.accent} />
                      <Text className="text-xs font-medium text-neutral-500 ml-1 flex-1" numberOfLines={1}>
                        {location || listing.address || listing.city?.name || ''}
                      </Text>
                    </View>

                    <View className="flex-row flex-wrap gap-1.5 mb-3">
                      <View className="flex-row items-center gap-1 bg-neutral-100 px-2 py-1 rounded-md">
                        <Wifi size={11} color={COLORS.neutral[600]} />
                        <Text className="text-[11px] font-semibold text-neutral-600">WiFi</Text>
                      </View>
                      <View className="flex-row items-center gap-1 bg-neutral-100 px-2 py-1 rounded-md">
                        <Wind size={11} color={COLORS.neutral[600]} />
                        <Text className="text-[11px] font-semibold text-neutral-600">AC Opt.</Text>
                      </View>
                      {listing.foodIncluded && (
                        <View className="flex-row items-center gap-1 bg-emerald-50 border border-emerald-100 px-2 py-1 rounded-md">
                          <Utensils size={11} color={COLORS.success} />
                          <Text className="text-[11px] font-bold text-emerald-700">Food Included</Text>
                        </View>
                      )}
                    </View>

                    <View className="flex-row items-baseline gap-1 mb-3">
                      {hasPrice ? (
                        <>
                          <Text className="text-xl font-black text-primary-700">
                            ₹{listing.priceMin.toLocaleString('en-IN')}
                            {listing.priceMax && listing.priceMax > listing.priceMin
                              ? `–${listing.priceMax.toLocaleString('en-IN')}`
                              : ''}
                          </Text>
                          <Text className="text-xs font-medium text-neutral-500">/month</Text>
                        </>
                      ) : (
                        <Text className="text-sm font-bold text-neutral-600">Contact for rent</Text>
                      )}
                    </View>

                    <View className="pt-3 border-t border-neutral-100 flex-row items-center justify-between">
                      <View className="flex-row items-center gap-1 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-lg">
                        <CheckCircle2 size={12} color={COLORS.success} />
                        <Text className="text-[10px] font-bold text-emerald-800">
                          {listing.isVerified ? 'Verified On-Site' : 'Direct Owner'}
                        </Text>
                      </View>
                      <View className="flex-row items-center gap-1">
                        <Text className="text-xs font-extrabold text-primary-600">View Details</Text>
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
        <View className="flex-1 bg-black/50 justify-end">
          <View className="bg-white rounded-t-3xl p-6 max-h-[70%]">
            <View className="flex-row justify-between items-center mb-4">
              <Text className="text-lg font-black text-neutral-900">Select City</Text>
              <TouchableOpacity onPress={() => setCityModalOpen(false)}>
                <X size={22} color={COLORS.neutral[900]} />
              </TouchableOpacity>
            </View>
            <ScrollView>
              <TouchableOpacity
                onPress={() => {
                  setSelectedCity(null);
                  setShowAllListings(true);
                  setCityModalOpen(false);
                }}
                className="py-3.5 border-b border-neutral-100"
              >
                <Text className="font-bold text-primary-600">All Cities</Text>
              </TouchableOpacity>
              {activeCities.map((c) => (
                <TouchableOpacity
                  key={c.slug}
                  onPress={() => {
                    setSelectedCity({ slug: c.slug, name: c.name });
                    setCityModalOpen(false);
                  }}
                  className="py-3.5 border-b border-neutral-100 flex-row justify-between items-center"
                >
                  <View className="flex-row items-center gap-2.5 flex-1 pr-2">
                    <MapPin size={15} color={COLORS.primary[600]} />
                    <View className="flex-1">
                      <Text className="font-semibold text-neutral-800">{c.name}</Text>
                      {typeof c.pgCount === 'number' && c.pgCount > 0 ? (
                        <Text className="text-[11px] text-neutral-500">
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
        <View className="flex-1 bg-black/50 justify-end">
          <View className="bg-white rounded-t-3xl p-6">
            <View className="flex-row justify-between items-center mb-4">
              <Text className="text-lg font-black text-neutral-900">Filter & Sort PGs</Text>
              <TouchableOpacity onPress={() => setFilterModalOpen(false)}>
                <X size={22} color={COLORS.neutral[900]} />
              </TouchableOpacity>
            </View>

            <Text className="text-xs font-bold text-neutral-500 uppercase tracking-wider mb-2">Sort Order</Text>
            <View className="flex-row flex-wrap gap-2 mb-5">
              {[
                { key: 'featured', label: 'Featured' },
                { key: 'price_asc', label: 'Rent: Low to High' },
                { key: 'price_desc', label: 'Rent: High to Low' },
                { key: 'newest', label: 'Newest' },
              ].map((s) => (
                <TouchableOpacity
                  key={s.key}
                  onPress={() => setSortBy(s.key as SortMode)}
                  className={`px-3.5 py-2 rounded-xl border ${
                    sortBy === s.key ? 'bg-primary-600 border-primary-600' : 'bg-neutral-50 border-neutral-200'
                  }`}
                >
                  <Text className={`font-bold text-xs ${sortBy === s.key ? 'text-white' : 'text-neutral-700'}`}>{s.label}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text className="text-xs font-bold text-neutral-500 uppercase tracking-wider mb-2">Max Monthly Budget</Text>
            <View className="flex-row flex-wrap gap-2 mb-6">
              {[undefined, 5000, 8000, 12000, 15000, 20000].map((val) => (
                <TouchableOpacity
                  key={String(val)}
                  onPress={() => setMaxPrice(val)}
                  className={`px-3.5 py-2 rounded-xl border ${
                    maxPrice === val ? 'bg-primary-600 border-primary-600' : 'bg-neutral-50 border-neutral-200'
                  }`}
                >
                  <Text className={`font-bold text-xs ${maxPrice === val ? 'text-white' : 'text-neutral-700'}`}>
                    {val ? `Up to ₹${val.toLocaleString('en-IN')}` : 'Any Budget'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity
              onPress={() => setFilterModalOpen(false)}
              className="bg-primary-600 py-3.5 rounded-xl items-center"
            >
              <Text className="text-white font-bold">Apply Filters</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
