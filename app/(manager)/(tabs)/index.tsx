import { View, Text, FlatList, TouchableOpacity, ActivityIndicator, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Building2, MapPin, ChevronRight, UserCircle, ClipboardList, Bell } from 'lucide-react-native';
import { useQuery } from '@tanstack/react-query';
import { fetchManagerListings } from '../../../src/services/ownerService';
import { fetchNotifications } from '../../../src/services/listingService';
import { BrandLogo, EmptyState, StatusBadge } from '../../../src/components';
import { COLORS, SHADOWS } from '../../../src/theme/tokens';
import { useAuthStore } from '../../../src/store/authStore';

export default function ManagerDashboard() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();

  const { data: listings = [], isLoading, error, refetch, isRefetching } = useQuery({
    queryKey: ['manager-listings'],
    queryFn: fetchManagerListings,
    enabled: isAuthenticated,
  });

  const { data: notifData } = useQuery({
    queryKey: ['notifications-badge'],
    queryFn: () => fetchNotifications(5),
    enabled: isAuthenticated,
    refetchInterval: 30000,
  });
  const unreadNotifs = notifData?.unreadCount || 0;

  const renderListing = ({ item }: { item: any }) => {
    const totalBeds = item.totalBeds || 0;
    const occupied = item.occupiedBeds || 0;
    const occPct = totalBeds > 0 ? Math.round((occupied / totalBeds) * 100) : 0;

    return (
      <TouchableOpacity
        className="bg-white p-3.5 rounded-2xl mb-3 border border-neutral-200/80"
        style={SHADOWS.card}
        onPress={() => router.push(`/(manager)/manage/${item.id}`)}
        activeOpacity={0.85}
      >
        <View className="flex-row items-center justify-between mb-2.5">
          <View className="flex-row items-center flex-1 pr-2">
            <View className="w-9 h-9 bg-primary-50 rounded-xl items-center justify-center mr-2.5 border border-primary-100">
              <Building2 size={16} color={COLORS.primary[700]} />
            </View>
            <View className="flex-1">
              <Text className="text-sm font-black text-neutral-900" numberOfLines={1}>
                {item.title || item.name}
              </Text>
              <View className="flex-row items-center mt-0.5">
                <MapPin size={10} color={COLORS.neutral[400]} />
                <Text className="text-[11px] font-medium text-neutral-500 ml-1" numberOfLines={1}>
                  {[item.city?.name || item.city, item.state?.name || item.state].filter(Boolean).join(', ') || 'Assigned Property'}
                </Text>
              </View>
            </View>
          </View>
          {item.status ? <StatusBadge label={item.status} /> : <ChevronRight size={18} color={COLORS.neutral[400]} />}
        </View>

        <View className="bg-neutral-50 rounded-xl px-3 py-2 border border-neutral-100 mb-2.5">
          <View className="flex-row justify-between items-center mb-1.5">
            <Text className="text-[11px] font-semibold text-neutral-600">
              Beds: <Text className="font-black text-neutral-900">{occupied}/{totalBeds}</Text> ({occPct}%)
            </Text>
            <Text className="text-[11px] font-bold text-green-700">
              {Math.max(0, totalBeds - occupied)} vacant
            </Text>
          </View>
          <View className="h-1.5 bg-neutral-200 rounded-full overflow-hidden">
            <View
              className="h-full bg-primary-600 rounded-full"
              style={{ width: `${Math.min(100, Math.max(occupied > 0 ? 4 : 0, occPct))}%` }}
            />
          </View>
        </View>

        <View className="flex-row items-center justify-between pt-2 border-t border-neutral-100">
          <TouchableOpacity
            onPress={() => router.push(`/(manager)/manage/${item.id}/rooms`)}
            className="px-3 py-1 rounded-full bg-neutral-50 border border-neutral-200"
          >
            <Text className="text-[11px] font-bold text-neutral-700">Rooms</Text>
          </TouchableOpacity>
          <TouchableOpacity
            className="bg-primary-600 px-3.5 py-1 rounded-full flex-row items-center gap-0.5"
            onPress={() => router.push(`/(manager)/manage/${item.id}`)}
          >
            <Text className="text-white text-[11px] font-bold">Manage PG</Text>
            <ChevronRight size={12} color="#fff" />
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top']}>
      {/* Compact Header matching Owner Bar */}
      <View className="bg-white border-b border-neutral-100 px-4 py-2.5 flex-row items-center justify-between">
        <View className="flex-row items-center flex-1 pr-2">
          <View className="mr-2.5">
            <BrandLogo variant="icon" width={36} height={36} />
          </View>
          <View className="flex-1">
            <Text className="text-[17px] font-black text-neutral-900 tracking-tight" numberOfLines={1}>
              {user?.name || 'Manager Portal'}
            </Text>
            <Text className="text-[11px] font-semibold text-neutral-500" numberOfLines={1}>
              {listings.length} Assigned PG{listings.length === 1 ? '' : 's'}
            </Text>
          </View>
        </View>

        <View className="flex-row items-center gap-1.5">
          <TouchableOpacity
            onPress={() => router.push('/(manager)/notifications')}
            className="w-8 h-8 rounded-full bg-neutral-100 items-center justify-center relative"
          >
            <Bell size={15} color={COLORS.neutral[700]} />
            {unreadNotifs > 0 && (
              <View className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 bg-red-500 rounded-full items-center justify-center">
                <Text className="text-[8px] text-white font-bold">{unreadNotifs}</Text>
              </View>
            )}
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => router.push('/(manager)/(tabs)/tasks')}
            className="w-8 h-8 rounded-full bg-primary-50 border border-primary-200 items-center justify-center"
          >
            <ClipboardList size={15} color={COLORS.primary[700]} />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => router.push('/(manager)/(tabs)/profile')}
            className="w-8 h-8 rounded-full bg-neutral-100 items-center justify-center"
          >
            <UserCircle size={17} color={COLORS.neutral[700]} />
          </TouchableOpacity>
        </View>
      </View>

      <View className="flex-1 px-3.5 pt-3">
        <Text className="text-xs font-black uppercase tracking-wider text-neutral-500 mb-2 px-0.5">
          Assigned Properties ({listings.length})
        </Text>

        {isLoading ? (
          <View className="flex-1 justify-center items-center">
            <ActivityIndicator size="large" color={COLORS.primary[600]} />
          </View>
        ) : error ? (
          <EmptyState
            icon={<Building2 size={28} color={COLORS.error} />}
            title="Could not load properties"
            description="Check your connection and retry."
            actionLabel="Retry"
            onAction={() => refetch()}
          />
        ) : (
          <FlatList
            data={listings}
            keyExtractor={(item) => item.id.toString()}
            renderItem={renderListing}
            refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => { refetch(); }} />}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 36 }}
            ListEmptyComponent={
              <EmptyState
                icon={<Building2 size={28} color={COLORS.primary[600]} />}
                title="No Assigned Properties"
                description="Ask your PG Owner to assign a property branch to your account."
              />
            }
          />
        )}
      </View>
    </SafeAreaView>
  );
}
