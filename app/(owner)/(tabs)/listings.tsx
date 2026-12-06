import React, { useMemo, useState } from 'react';
import { View, Text, FlatList, Image, TouchableOpacity, RefreshControl, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { fetchOwnerListings } from '../../../src/services/ownerService';
import { resolveImageUrl } from '../../../src/services/api';
import { MapPin, MessageSquare, Eye, Building2, Plus, Search, BedDouble, Edit3, Settings, Check } from 'lucide-react-native';
import { Skeleton, ScreenHeader, StatusBadge, EmptyState } from '../../../src/components';
import { COLORS, SHADOWS } from '../../../src/theme/tokens';
import { useRouter } from 'expo-router';
import { useAuthStore } from '../../../src/store/authStore';
import { useOwnerStore } from '../../../src/store/ownerStore';

export default function OwnerListings() {
  const router = useRouter();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const { selectedListingId, setSelectedListingId } = useOwnerStore();
  const [search, setSearch] = useState('');

  const { data: listings, isLoading, error, refetch, isRefetching } = useQuery({
    queryKey: ['owner-listings'],
    queryFn: fetchOwnerListings,
    enabled: isAuthenticated,
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return listings || [];
    return (listings || []).filter(
      (item: any) =>
        String(item.title || '').toLowerCase().includes(q) ||
        String(item.address || '').toLowerCase().includes(q) ||
        String(item.city?.name || '').toLowerCase().includes(q)
    );
  }, [listings, search]);

  const renderListing = ({ item }: { item: any }) => {
    const imageUrl = resolveImageUrl(
      item.photos && item.photos.length > 0 ? item.photos[0].url : undefined,
      'https://placehold.co/600x400/f5f3ff/6d28d9?text=PGSathi'
    );
    const location = `${item.locality?.name || item.areaLocality || ''}, ${item.city?.name || ''}`.replace(/^, /, '');

    const isSelected = selectedListingId === item.id;

    return (
      <TouchableOpacity
        className={`bg-white rounded-2xl mb-3 overflow-hidden border ${
          isSelected ? 'border-primary-600' : 'border-neutral-200/80'
        }`}
        style={SHADOWS.card}
        onPress={() => {
          setSelectedListingId(item.id);
          router.push(`/(owner)/manage/${item.id}`);
        }}
        activeOpacity={0.9}
      >
        {/* Compact Property Visual Banner */}
        <View className="h-32 bg-neutral-100 relative">
          <Image source={{ uri: imageUrl }} className="w-full h-full" resizeMode="cover" />
          <View className="absolute top-2.5 left-2.5 flex-row items-center gap-1.5">
            {isSelected && (
              <View className="bg-primary-600 px-2 py-0.5 rounded-full flex-row items-center gap-1">
                <Check size={10} color="#fff" />
                <Text className="text-[10px] font-black text-white uppercase">Active</Text>
              </View>
            )}
          </View>
          <View className="absolute top-2.5 right-2.5">
            <StatusBadge label={item.status || 'PENDING'} />
          </View>
          <View className="absolute bottom-2.5 left-2.5 bg-white/95 px-2.5 py-0.5 rounded-full flex-row items-center gap-1">
            <BedDouble size={12} color={COLORS.primary[700]} />
            <Text className="text-[11px] font-black text-neutral-900">
              ₹{(item.priceMin || 0).toLocaleString('en-IN')}+ /mo
            </Text>
          </View>
        </View>

        <View className="p-3.5">
          <Text className="font-black text-neutral-900 text-base" numberOfLines={1}>
            {item.title}
          </Text>
          <View className="flex-row items-center gap-1 mt-0.5 mb-2">
            <MapPin size={12} color={COLORS.neutral[500]} />
            <Text className="text-[11px] text-neutral-500 flex-1" numberOfLines={1}>
              {location || item.address}
            </Text>
          </View>

          <View className="flex-row flex-wrap gap-1.5 mb-2.5">
            <View className="bg-primary-50 px-2 py-0.5 rounded-full border border-primary-100">
              <Text className="text-[10px] font-bold text-primary-700">
                {item.genderAllowed === 'BOYS' ? 'Boys PG' : item.genderAllowed === 'GIRLS' ? 'Girls PG' : 'Co-ed PG'}
              </Text>
            </View>
            {(item.roomTypes || []).slice(0, 2).map((rt: string) => (
              <View key={rt} className="bg-neutral-100 px-2 py-0.5 rounded-full">
                <Text className="text-[10px] font-semibold text-neutral-700 capitalize">
                  {rt.replace('_', ' ').toLowerCase()}
                </Text>
              </View>
            ))}
          </View>

          <View className="flex-row items-center justify-between pt-2.5 border-t border-neutral-100">
            <View className="flex-row items-center gap-3">
              <View className="flex-row items-center gap-1">
                <MessageSquare size={13} color={COLORS.success} />
                <Text className="font-black text-[11px] text-neutral-800">{item._count?.leads || 0}</Text>
              </View>
              <View className="flex-row items-center gap-1">
                <Eye size={13} color={COLORS.primary[600]} />
                <Text className="font-black text-[11px] text-neutral-800">{item.totalViews || 0}</Text>
              </View>
            </View>

            <View className="flex-row items-center gap-1.5">
              <TouchableOpacity
                className={`px-2.5 py-1.5 rounded-xl flex-row items-center gap-1 border ${
                  isSelected ? 'bg-primary-50 border-primary-300' : 'bg-neutral-50 border-neutral-200'
                }`}
                onPress={() => setSelectedListingId(isSelected ? undefined : item.id)}
              >
                <Check size={11} color={isSelected ? COLORS.primary[700] : COLORS.neutral[600]} />
                <Text className={`font-bold text-[11px] ${isSelected ? 'text-primary-700' : 'text-neutral-700'}`}>
                  {isSelected ? 'Active' : 'Switch'}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                className="bg-neutral-100 border border-neutral-200 px-2.5 py-1.5 rounded-xl flex-row items-center gap-1"
                onPress={() => router.push(`/(owner)/edit-pg?listingId=${item.id}`)}
              >
                <Edit3 size={11} color={COLORS.neutral[700]} />
                <Text className="text-neutral-800 font-bold text-[11px]">Edit</Text>
              </TouchableOpacity>
              <TouchableOpacity
                className="bg-primary-600 px-3 py-1.5 rounded-xl flex-row items-center gap-1"
                onPress={() => {
                  setSelectedListingId(item.id);
                  router.push(`/(owner)/manage/${item.id}`);
                }}
              >
                <Settings size={11} color="#fff" />
                <Text className="text-white font-bold text-[11px]">Manage</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top']}>
      <ScreenHeader
        title="My Properties"
        subtitle={`${filtered.length} PG${filtered.length === 1 ? '' : 's'} registered`}
        showBack={false}
        rightSlot={
          <TouchableOpacity
            onPress={() => router.push('/(owner)/add-pg')}
            className="bg-primary-600 px-3.5 py-2 rounded-full flex-row items-center gap-1"
            style={SHADOWS.card}
          >
            <Plus size={16} color="#fff" />
            <Text className="text-white text-xs font-bold">Add PG</Text>
          </TouchableOpacity>
        }
      />

      <View className="bg-white px-3.5 py-2 border-b border-neutral-100">
        <View className="flex-row items-center bg-neutral-100 rounded-xl px-3 h-9">
          <Search size={15} color={COLORS.neutral[400]} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search your PGs or areas..."
            placeholderTextColor={COLORS.neutral[400]}
            className="flex-1 ml-2 text-xs text-neutral-900"
          />
        </View>
      </View>

      {isLoading ? (
        <View className="px-4 pt-4">
          {[1, 2].map((key) => (
            <View key={key} className="bg-white rounded-3xl mb-4 p-4 border border-neutral-200/80">
              <Skeleton width="100%" height={180} borderRadius={16} />
            </View>
          ))}
        </View>
      ) : error ? (
        <View className="flex-1 justify-center items-center px-6">
          <Text className="text-red-500 text-center font-bold mb-3">Failed to load your PGs.</Text>
          <TouchableOpacity onPress={() => refetch()} className="bg-primary-600 px-5 py-2.5 rounded-xl">
            <Text className="text-white font-bold text-xs">Retry</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderListing}
          refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => { refetch(); }} />}
          contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 16, paddingBottom: 32 }}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <EmptyState
              icon={<Building2 size={30} color={COLORS.primary[600]} />}
              title="No listings yet"
              description="Create your first PG listing to start getting leads and managing tenants."
              actionLabel="Create Your First PG"
              onAction={() => router.push('/(owner)/add-pg')}
            />
          }
        />
      )}
    </SafeAreaView>
  );
}
