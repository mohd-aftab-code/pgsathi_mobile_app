import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  RefreshControl,
  TextInput,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { fetchOwnerListings } from '../../../src/services/ownerService';
import { resolveImageUrl } from '../../../src/services/api';
import {
  MapPin,
  MessageSquare,
  Eye,
  Building2,
  Plus,
  Search,
  Edit3,
  Check,
  ChevronRight,
  X,
} from 'lucide-react-native';
import { Skeleton, ScreenHeader, StatusBadge, EmptyState } from '../../../src/components';
import { COLORS, SHADOWS } from '../../../src/theme/tokens';
import { useRouter } from 'expo-router';
import { useAuthStore } from '../../../src/store/authStore';
import { useOwnerStore } from '../../../src/store/ownerStore';

type StatusTab = 'ALL' | 'ACTIVE' | 'PENDING' | 'DRAFT';

export default function OwnerListings() {
  const router = useRouter();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const { selectedListingId, setSelectedListingId } = useOwnerStore();
  const [search, setSearch] = useState('');
  const [statusTab, setStatusTab] = useState<StatusTab>('ALL');

  const { data: listings = [], isLoading, error, refetch, isRefetching } = useQuery({
    queryKey: ['owner-listings'],
    queryFn: fetchOwnerListings,
    enabled: isAuthenticated,
  });

  const hasMultiple = listings.length > 1;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return listings.filter((item: any) => {
      if (statusTab !== 'ALL' && String(item.status || '').toUpperCase() !== statusTab) {
        return false;
      }
      if (!q) return true;
      return (
        String(item.title || '').toLowerCase().includes(q) ||
        String(item.address || '').toLowerCase().includes(q) ||
        String(item.city?.name || '').toLowerCase().includes(q) ||
        String(item.locality?.name || item.areaLocality || '').toLowerCase().includes(q)
      );
    });
  }, [listings, search, statusTab]);

  const renderListing = ({ item }: { item: any }) => {
    const rawPhoto = item.photos && item.photos.length > 0 ? item.photos[0].url : undefined;
    const imageUrl = rawPhoto ? resolveImageUrl(rawPhoto, '') : '';
    const location =
      [item.locality?.name || item.areaLocality, item.city?.name].filter(Boolean).join(', ') ||
      item.address ||
      'Location not set';

    const totalBeds = item.bedStats?.total ?? item.totalBeds ?? 0;
    const occupiedBeds = item.bedStats?.occupied ?? 0;
    const occPct = totalBeds > 0 ? Math.round((occupiedBeds / totalBeds) * 100) : 0;
    const isSelected = selectedListingId === item.id;
    const genderLabel =
      item.genderAllowed === 'BOYS'
        ? 'Boys PG'
        : item.genderAllowed === 'GIRLS'
        ? 'Girls PG'
        : 'Co-ed PG';
    const priceStr =
      item.priceMin > 0
        ? `₹${item.priceMin.toLocaleString('en-IN')}${item.priceMax > item.priceMin ? ` - ₹${item.priceMax.toLocaleString('en-IN')}` : '+'}/mo`
        : 'Rent not set';

    return (
      <View
        className={`bg-white rounded-2xl p-3.5 mb-3 border ${
          hasMultiple && isSelected ? 'border-primary-300' : 'border-neutral-200/80'
        }`}
        style={SHADOWS.card}
      >
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => {
            setSelectedListingId(item.id);
            router.push(`/(owner)/manage/${item.id}`);
          }}
        >
          {/* Top Row: Thumbnail + Title/Location/Rent + Status Badge */}
          <View className="flex-row items-start mb-3">
            {imageUrl ? (
              <Image
                source={{ uri: imageUrl }}
                className="w-16 h-16 rounded-2xl bg-neutral-100 mr-3"
                resizeMode="cover"
              />
            ) : (
              <View className="w-16 h-16 rounded-2xl bg-primary-50 border border-primary-100 items-center justify-center mr-3">
                <Building2 size={24} color={COLORS.primary[600]} />
              </View>
            )}

            <View className="flex-1 pr-2">
              <View className="flex-row items-center gap-1.5">
                <Text className="font-black text-neutral-900 text-[15px]" numberOfLines={1}>
                  {item.title}
                </Text>
                {hasMultiple && isSelected && <View className="w-2 h-2 rounded-full bg-emerald-500" />}
              </View>

              <View className="flex-row items-center gap-1 mt-0.5">
                <MapPin size={11} color={COLORS.neutral[400]} />
                <Text className="text-[11px] text-neutral-500 flex-1" numberOfLines={1}>
                  {location}
                </Text>
              </View>

              <View className="flex-row items-center gap-1.5 mt-1.5 flex-wrap">
                <Text className="text-xs font-extrabold text-primary-700">{priceStr}</Text>
                <Text className="text-neutral-300">•</Text>
                <View className="bg-neutral-100 px-2 py-0.5 rounded-full">
                  <Text className="text-[10px] font-bold text-neutral-600">{genderLabel}</Text>
                </View>
              </View>
            </View>

            <StatusBadge label={item.status || 'PENDING'} />
          </View>

          {/* Compact 3-Metric Strip + Occupancy Track */}
          <View className="bg-neutral-50/90 rounded-xl px-3 py-2 border border-neutral-100">
            <View className="flex-row items-center justify-between">
              <View>
                <Text className="text-[10px] font-semibold text-neutral-400">Occupancy</Text>
                <Text className="text-xs font-black text-neutral-900">
                  {occupiedBeds}/{totalBeds} beds ({occPct}%)
                </Text>
              </View>
              <View className="flex-row items-center gap-4">
                <View className="items-end">
                  <Text className="text-[10px] font-semibold text-neutral-400">Leads</Text>
                  <View className="flex-row items-center gap-1">
                    <MessageSquare size={11} color={COLORS.success} />
                    <Text className="text-xs font-extrabold text-neutral-900">{item._count?.leads || 0}</Text>
                  </View>
                </View>
                <View className="items-end">
                  <Text className="text-[10px] font-semibold text-neutral-400">Views</Text>
                  <View className="flex-row items-center gap-1">
                    <Eye size={11} color={COLORS.primary[600]} />
                    <Text className="text-xs font-extrabold text-neutral-900">{item.totalViews || 0}</Text>
                  </View>
                </View>
              </View>
            </View>
            {totalBeds > 0 && (
              <View className="h-1.5 bg-neutral-200 rounded-full overflow-hidden mt-1.5">
                <View
                  className="h-full bg-primary-600 rounded-full"
                  style={{ width: `${Math.min(100, Math.max(occupiedBeds > 0 ? 4 : 0, occPct))}%` }}
                />
              </View>
            )}
          </View>
        </TouchableOpacity>

        {/* Clean Action Footer */}
        <View className="flex-row items-center justify-between mt-2.5 pt-2.5 border-t border-neutral-100">
          {hasMultiple ? (
            <TouchableOpacity
              onPress={() => setSelectedListingId(isSelected ? undefined : item.id)}
              className={`px-3 py-1.5 rounded-full flex-row items-center gap-1 border ${
                isSelected ? 'bg-primary-600 border-primary-600' : 'bg-neutral-50 border-neutral-200'
              }`}
            >
              {isSelected && <Check size={11} color="#fff" />}
              <Text className={`text-[11px] font-bold ${isSelected ? 'text-white' : 'text-neutral-700'}`}>
                {isSelected ? 'Active PG' : 'Switch PG'}
              </Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              onPress={() => router.push(`/(owner)/manage/${item.id}/rooms` as any)}
              className="px-3 py-1.5 rounded-full bg-neutral-50 border border-neutral-200"
            >
              <Text className="text-[11px] font-bold text-neutral-700">Rooms &amp; Beds</Text>
            </TouchableOpacity>
          )}

          <View className="flex-row items-center gap-2">
            <TouchableOpacity
              className="bg-neutral-50 border border-neutral-200 px-3 py-1.5 rounded-full flex-row items-center gap-1"
              onPress={() => router.push(`/(owner)/edit-pg?listingId=${item.id}`)}
            >
              <Edit3 size={11} color={COLORS.neutral[700]} />
              <Text className="text-neutral-800 font-bold text-[11px]">Edit</Text>
            </TouchableOpacity>
            <TouchableOpacity
              className="bg-primary-600 px-3.5 py-1.5 rounded-full flex-row items-center gap-1"
              onPress={() => {
                setSelectedListingId(item.id);
                router.push(`/(owner)/manage/${item.id}`);
              }}
            >
              <Text className="text-white font-bold text-[11px]">Manage</Text>
              <ChevronRight size={12} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top']}>
      <ScreenHeader
        title="My Properties"
        subtitle={`${filtered.length} of ${listings.length} PG${listings.length === 1 ? '' : 's'}`}
        showBack={false}
        rightSlot={
          <TouchableOpacity
            onPress={() => router.push('/(owner)/add-pg')}
            className="bg-primary-50 border border-primary-200 px-3 h-8 rounded-full flex-row items-center gap-1"
          >
            <Plus size={13} color={COLORS.primary[700]} />
            <Text className="text-primary-700 text-xs font-extrabold">Add PG</Text>
          </TouchableOpacity>
        }
      />

      {/* Search + Status Tabs */}
      <View className="bg-white px-3.5 pt-2 pb-1.5 border-b border-neutral-100">
        <View className="flex-row items-center bg-neutral-100 rounded-xl px-3 h-9 mb-2">
          <Search size={15} color={COLORS.neutral[400]} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search PG name, locality or city..."
            placeholderTextColor={COLORS.neutral[400]}
            className="flex-1 ml-2 text-xs text-neutral-900"
          />
          {search ? (
            <TouchableOpacity onPress={() => setSearch('')}>
              <X size={14} color={COLORS.neutral[400]} />
            </TouchableOpacity>
          ) : null}
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {(['ALL', 'ACTIVE', 'PENDING', 'DRAFT'] as StatusTab[]).map((st) => {
            const active = statusTab === st;
            return (
              <TouchableOpacity
                key={st}
                onPress={() => setStatusTab(st)}
                className={`mr-4 pb-2 border-b-2 ${active ? 'border-primary-600' : 'border-transparent'}`}
              >
                <Text className={`text-xs font-bold ${active ? 'text-primary-700' : 'text-neutral-500'}`}>
                  {st === 'ALL' ? 'All' : st === 'ACTIVE' ? 'Live' : st === 'PENDING' ? 'Pending' : 'Draft'}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {isLoading ? (
        <View className="px-3.5 pt-3">
          {[1, 2].map((key) => (
            <View key={key} className="bg-white rounded-2xl mb-3 p-3.5 border border-neutral-200/80">
              <Skeleton width="100%" height={110} borderRadius={12} />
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
          contentContainerStyle={{ paddingHorizontal: 14, paddingTop: 12, paddingBottom: 40 }}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <EmptyState
              icon={<Building2 size={28} color={COLORS.primary[600]} />}
              title={search || statusTab !== 'ALL' ? 'No matching properties' : 'No listings yet'}
              description={
                search || statusTab !== 'ALL'
                  ? 'Try clearing your search or status filter.'
                  : 'Create your first PG listing to start getting leads and managing tenants.'
              }
              actionLabel={search || statusTab !== 'ALL' ? 'Reset Filters' : 'Create Your First PG'}
              onAction={() => {
                if (search || statusTab !== 'ALL') {
                  setSearch('');
                  setStatusTab('ALL');
                } else {
                  router.push('/(owner)/add-pg');
                }
              }}
            />
          }
        />
      )}
    </SafeAreaView>
  );
}
