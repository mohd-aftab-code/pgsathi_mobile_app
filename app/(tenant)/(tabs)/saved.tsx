import React, { useMemo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Image,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { MapPin, Heart, IndianRupee, Building2, ArrowRight, Sparkles } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { fetchListings, fetchTenantSaved } from '../../../src/services/listingService';
import { resolveImageUrl } from '../../../src/services/api';
import { useAuthStore } from '../../../src/store/authStore';
import { useWishlistStore } from '../../../src/store/wishlistStore';
import { ScreenHeader, StatusBadge, EmptyState } from '../../../src/components';
import { COLORS, SHADOWS } from '../../../src/theme/tokens';

export default function TenantSavedPGs() {
  const router = useRouter();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const { guestIds, toggleWishlist } = useWishlistStore();

  const {
    data: serverSaved,
    isLoading: loadingServer,
    refetch: refetchServer,
    isRefetching: refetchingServer,
  } = useQuery({
    queryKey: ['tenant-saved'],
    queryFn: fetchTenantSaved,
    enabled: isAuthenticated,
  });

  const {
    data: allListings,
    isLoading: loadingGuest,
    refetch: refetchGuest,
    isRefetching: refetchingGuest,
  } = useQuery({
    queryKey: ['listings-wishlist-lookup'],
    queryFn: () => fetchListings({ limit: 60 }),
    enabled: !isAuthenticated && guestIds.length > 0,
  });

  const wishlistPGs = useMemo(() => {
    if (isAuthenticated) return serverSaved || [];
    const idSet = new Set(guestIds.map(Number));
    return (allListings || []).filter((pg: any) => idSet.has(Number(pg.id)));
  }, [isAuthenticated, serverSaved, allListings, guestIds]);

  const isLoading = isAuthenticated ? loadingServer : guestIds.length > 0 && loadingGuest;
  const isRefetching = isAuthenticated ? refetchingServer : refetchingGuest;

  const handleUnsave = async (id: number) => {
    Haptics.selectionAsync();
    try {
      await toggleWishlist(id, isAuthenticated);
    } catch {
      // Non-fatal
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top']}>
      <ScreenHeader
        title="Wishlist"
        subtitle={`${wishlistPGs.length} ${wishlistPGs.length === 1 ? 'shortlisted PG' : 'shortlisted PGs'}`}
        showBack={false}
      />

      {isLoading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color={COLORS.primary[600]} />
        </View>
      ) : (
        <ScrollView
          className="flex-1 px-4 pt-3.5"
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={() => {
                if (isAuthenticated) refetchServer();
                else if (guestIds.length > 0) refetchGuest();
              }}
            />
          }
        >
          {!isAuthenticated && wishlistPGs.length > 0 && (
            <TouchableOpacity
              onPress={() => router.push('/(auth)/login?role=TENANT')}
              activeOpacity={0.85}
              className="bg-primary-50 border border-primary-200 rounded-2xl p-3.5 mb-3.5 flex-row items-center justify-between"
            >
              <View className="flex-row items-center flex-1 pr-2">
                <View className="w-8 h-8 rounded-xl bg-primary-600 items-center justify-center mr-2.5">
                  <Sparkles size={15} color="#fff" />
                </View>
                <View className="flex-1">
                  <Text className="text-xs font-black text-primary-900">Sync Your Wishlist</Text>
                  <Text className="text-[11px] text-primary-700 font-medium">
                    Sign in to keep shortlisted PGs &amp; contact owners anytime.
                  </Text>
                </View>
              </View>
              <View className="bg-primary-600 px-3 py-1.5 rounded-xl">
                <Text className="text-white text-[11px] font-bold">Sign In</Text>
              </View>
            </TouchableOpacity>
          )}

          {wishlistPGs.length === 0 ? (
            <EmptyState
              icon={<Heart size={28} color={COLORS.primary[600]} />}
              title="Your Wishlist is Empty"
              description="Tap the heart icon on any PG while exploring to shortlist it here."
              actionLabel="Explore PGs"
              onAction={() => router.push('/(tenant)/(tabs)')}
            />
          ) : (
            wishlistPGs.map((pg: any) => {
              const rawPhoto = pg.photos?.[0]?.url;
              const imageUrl = rawPhoto ? resolveImageUrl(rawPhoto, '') : '';
              const loc = `${pg.locality?.name || ''}, ${pg.city?.name || ''}`.replace(/^, /, '');
              return (
                <TouchableOpacity
                  key={pg.id}
                  activeOpacity={0.9}
                  className="bg-white rounded-2xl mb-3 overflow-hidden border border-neutral-200/80"
                  style={SHADOWS.card}
                  onPress={() => router.push(`/(tenant)/listing/${pg.id}`)}
                >
                  <View className="relative">
                    {imageUrl ? (
                      <Image source={{ uri: imageUrl }} className="w-full h-40 bg-neutral-100" resizeMode="cover" />
                    ) : (
                      <View className="w-full h-32 bg-primary-50 items-center justify-center border-b border-primary-100">
                        <Building2 size={32} color={COLORS.primary[600]} />
                      </View>
                    )}
                    <TouchableOpacity
                      onPress={() => handleUnsave(Number(pg.id))}
                      className="absolute top-3 right-3 w-9 h-9 bg-white rounded-full items-center justify-center"
                      style={SHADOWS.card}
                    >
                      <Heart size={18} color={COLORS.error} fill={COLORS.error} />
                    </TouchableOpacity>
                  </View>

                  <View className="p-3.5">
                    <View className="flex-row justify-between items-center mb-1.5">
                      <Text className="text-base font-black text-neutral-900 flex-1 mr-2" numberOfLines={1}>
                        {pg.title}
                      </Text>
                      <StatusBadge label={pg.genderAllowed || 'COED'} />
                    </View>

                    <View className="flex-row items-center mb-2.5">
                      <MapPin size={12} color={COLORS.neutral[500]} />
                      <Text className="text-xs text-neutral-500 ml-1 flex-1" numberOfLines={1}>
                        {loc || pg.address}
                      </Text>
                    </View>

                    <View className="flex-row items-center justify-between border-t border-neutral-100 pt-2.5">
                      <View className="flex-row items-center">
                        <IndianRupee size={14} color={COLORS.primary[600]} />
                        <Text className="text-base font-black text-primary-700">{(pg.priceMin || 0).toLocaleString('en-IN')}</Text>
                        <Text className="text-[11px] text-neutral-500 ml-0.5">/mo</Text>
                      </View>
                      <View className="flex-row items-center gap-1 bg-primary-50 px-3 py-1.5 rounded-xl border border-primary-100">
                        <Text className="text-primary-700 font-bold text-xs">View Details</Text>
                        <ArrowRight size={12} color={COLORS.primary[700]} />
                      </View>
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })
          )}
          <View className="h-8" />
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
