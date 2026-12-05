import React from 'react';
import { View, Text, FlatList, Image, TouchableOpacity, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { fetchOwnerListings } from '../../../src/services/ownerService';
import { resolveImageUrl } from '../../../src/services/api';
import { MapPin, MessageSquare, Eye, Building2, Plus } from 'lucide-react-native';
import { Skeleton, ScreenHeader, StatusBadge, EmptyState } from '../../../src/components';
import { COLORS, SHADOWS } from '../../../src/theme/tokens';
import { useRouter } from 'expo-router';
import { useAuthStore } from '../../../src/store/authStore';

export default function OwnerListings() {
  const router = useRouter();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const { data: listings, isLoading, error, refetch, isRefetching } = useQuery({
    queryKey: ['owner-listings'],
    queryFn: fetchOwnerListings,
    enabled: isAuthenticated,
  });

  const renderListing = ({ item }: { item: any }) => {
    const imageUrl = resolveImageUrl(
      item.photos && item.photos.length > 0 ? item.photos[0].url : undefined,
      'https://placehold.co/600x400/e2e8f0/64748b?text=PGSathi'
    );
    const location = `${item.locality?.name || item.areaLocality || ''}, ${item.city?.name || ''}`.replace(/^, /, '');
    const isActive = item.status === 'ACTIVE';
    const isPending = item.status === 'PENDING';

    return (
      <TouchableOpacity
        className="bg-white rounded-2xl mb-4 overflow-hidden border border-neutral-200/80 p-4"
        style={SHADOWS.card}
        onPress={() => router.push(`/(owner)/manage/${item.id}`)}
        activeOpacity={0.85}
      >
        <View className="flex-row gap-4 mb-4">
          <View className="w-20 h-20 bg-neutral-100 rounded-xl overflow-hidden border border-neutral-200">
            <Image source={{ uri: imageUrl }} className="w-full h-full" resizeMode="cover" />
          </View>
          <View className="flex-1">
            <Text className="font-extrabold text-neutral-900 text-base" numberOfLines={1}>
              {item.title}
            </Text>
            <View className="flex-row items-center gap-1 mt-1">
              <MapPin size={12} color="#737373" />
              <Text className="text-xs text-neutral-500" numberOfLines={1}>
                {location || item.address}
              </Text>
            </View>
            <Text className="text-sm font-bold text-neutral-900 mt-2">
              ₹{item.priceMin} - ₹{item.priceMax || item.priceMin}{' '}
              <Text className="text-neutral-500 font-medium text-xs">/mo</Text>
            </Text>
          </View>
        </View>

        <View className="flex-row items-center gap-2 mb-4">
          <StatusBadge label={item.status || 'PENDING'} />
          <View className="bg-neutral-50 px-2.5 py-1 rounded-full border border-neutral-200">
            <Text className="text-[10px] font-semibold text-neutral-600 capitalize">
              {(item.roomTypes || []).map((r: string) => r.replace('_', ' ').toLowerCase()).join(', ')} •{' '}
              {item.genderAllowed === 'BOYS' ? 'Boys' : item.genderAllowed === 'GIRLS' ? 'Girls' : 'Co-ed'}
            </Text>
          </View>
        </View>

        <View className="flex-row justify-between items-center pt-4 border-t border-neutral-100">
          <View className="flex-row gap-4">
            <View className="flex-row items-center gap-1.5">
              <MessageSquare size={16} color={COLORS.success} />
              <Text className="font-black text-neutral-900">{item._count?.leads || 0}</Text>
            </View>
            <View className="flex-row items-center gap-1.5">
              <Eye size={16} color={COLORS.primary[600]} />
              <Text className="font-black text-neutral-900">{item.totalViews || 0}</Text>
            </View>
          </View>

          <View className="flex-row items-center gap-2">
            <TouchableOpacity
              className="bg-neutral-100 border border-neutral-200 px-3 py-2 rounded-xl"
              onPress={() => router.push(`/(owner)/edit-pg?listingId=${item.id}`)}
            >
              <Text className="text-neutral-800 font-bold text-xs">Edit</Text>
            </TouchableOpacity>
            <TouchableOpacity
              className="bg-primary-600 px-3.5 py-2 rounded-xl"
              onPress={() => router.push(`/(owner)/manage/${item.id}`)}
            >
              <Text className="text-white font-bold text-xs">Manage</Text>
            </TouchableOpacity>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top']}>
      <ScreenHeader
        title="My PGs"
        subtitle="Manage properties, rooms & operations"
        showBack={false}
        rightSlot={
          <TouchableOpacity
            onPress={() => router.push('/(owner)/add-pg')}
            className="bg-primary-600 w-10 h-10 rounded-full items-center justify-center"
            style={SHADOWS.card}
          >
            <Plus size={20} color="#fff" />
          </TouchableOpacity>
        }
      />

      {isLoading ? (
        <View className="px-5 pt-4">
          {[1, 2, 3].map((key) => (
            <View key={key} className="bg-white rounded-2xl mb-4 p-4 border border-neutral-200/80">
              <Skeleton width="100%" height={120} borderRadius={12} />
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
          data={listings}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderListing}
          refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => { refetch(); }} />}
          contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 16, paddingBottom: 24 }}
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
