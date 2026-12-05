import { View, Text, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { Building2, MapPin, ChevronRight, UserCircle } from 'lucide-react-native';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../../src/services/api';
import { EmptyState, StatusBadge } from '../../../src/components';
import { COLORS, GRADIENTS, SHADOWS } from '../../../src/theme/tokens';
import { useAuthStore } from '../../../src/store/authStore';

export default function ManagerDashboard() {
  const router = useRouter();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  const { data: listings, isLoading, error } = useQuery({
    queryKey: ['manager-listings'],
    queryFn: async () => {
      const response = await api.get('/manager/listings');
      return response.data.data;
    },
    enabled: isAuthenticated,
  });

  const renderListing = ({ item }: { item: any }) => (
    <TouchableOpacity
      className="bg-white p-5 rounded-3xl mb-4 border border-neutral-200/80"
      style={SHADOWS.card}
      onPress={() => router.push(`/(manager)/manage/${item.id}`)}
      activeOpacity={0.85}
    >
      <View className="flex-row items-center justify-between mb-4">
        <View className="flex-row items-center flex-1">
          <View className="w-12 h-12 bg-primary-50 rounded-2xl items-center justify-center mr-3.5 border border-primary-100">
            <Building2 size={22} color={COLORS.primary[600]} />
          </View>
          <View className="flex-1 pr-3">
            <Text className="text-lg font-black text-neutral-900" numberOfLines={1}>
              {item.title || item.name}
            </Text>
            <View className="flex-row items-center mt-1">
              <MapPin size={13} color={COLORS.neutral[500]} />
              <Text className="text-xs font-medium text-neutral-500 ml-1" numberOfLines={1}>
                {[item.city?.name || item.city, item.state?.name || item.state].filter(Boolean).join(', ')}
              </Text>
            </View>
          </View>
        </View>
        {item.status ? <StatusBadge label={item.status} /> : <ChevronRight size={20} color={COLORS.neutral[400]} />}
      </View>

      <View className="flex-row items-center justify-between pt-3.5 border-t border-neutral-100">
        <View>
          <Text className="text-[11px] font-bold text-neutral-400 uppercase tracking-wider mb-0.5">Total Beds</Text>
          <Text className="text-lg font-black text-neutral-900">{item.totalBeds || 0}</Text>
        </View>
        <View>
          <Text className="text-[11px] font-bold text-neutral-400 uppercase tracking-wider mb-0.5">Occupied</Text>
          <Text className="text-lg font-black text-green-600">{item.occupiedBeds || 0}</Text>
        </View>
        <TouchableOpacity
          className="bg-primary-600 px-4 py-2 rounded-xl"
          onPress={() => router.push(`/(manager)/manage/${item.id}`)}
        >
          <Text className="text-white text-xs font-bold">Manage PG</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top']}>
      <LinearGradient
        colors={[...GRADIENTS.primary]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ paddingHorizontal: 20, paddingTop: 22, paddingBottom: 24, borderBottomLeftRadius: 28, borderBottomRightRadius: 28 }}
      >
        <View className="flex-row justify-between items-center">
          <View>
            <Text className="text-primary-100 text-xs font-bold uppercase tracking-widest mb-1">Welcome back</Text>
            <Text className="text-2xl font-black text-white tracking-tight">Manager Area</Text>
          </View>
          <TouchableOpacity
            className="w-11 h-11 rounded-full bg-white/20 items-center justify-center border border-white/25"
            onPress={() => router.push('/(manager)/profile')}
          >
            <UserCircle size={24} color="#ffffff" />
          </TouchableOpacity>
        </View>
      </LinearGradient>

      <View className="flex-1 px-5 pt-5">
        <Text className="text-lg font-black text-neutral-900 mb-3.5">Assigned Properties</Text>

        {isLoading ? (
          <View className="flex-1 justify-center items-center">
            <ActivityIndicator size="large" color={COLORS.primary[600]} />
          </View>
        ) : error ? (
          <EmptyState
            icon={<Building2 size={28} color={COLORS.error} />}
            title="Could not load properties"
            description="Check your connection and pull down to try again."
          />
        ) : (
          <FlatList
            data={listings || []}
            keyExtractor={(item) => item.id.toString()}
            renderItem={renderListing}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 40 }}
            ListEmptyComponent={
              <EmptyState
                icon={<Building2 size={28} color={COLORS.primary[600]} />}
                title="No Assigned Properties"
                description="You haven't been assigned to manage any PG properties yet."
              />
            }
          />
        )}
      </View>
    </SafeAreaView>
  );
}
