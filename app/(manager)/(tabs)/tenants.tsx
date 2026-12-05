import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Linking,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Users, Search, Phone, MessageCircle, UserPlus } from 'lucide-react-native';
import { useQuery } from '@tanstack/react-query';
import { fetchManagerListings, fetchManagerTenants } from '../../../src/services/ownerService';
import { useAuthStore } from '../../../src/store/authStore';
import { EmptyState, StatusBadge } from '../../../src/components';
import { COLORS, SHADOWS } from '../../../src/theme/tokens';

export default function ManagerTenantsScreen() {
  const router = useRouter();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const [search, setSearch] = useState('');

  const { data: tenants, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['manager-tenants', 'all'],
    queryFn: () => fetchManagerTenants(),
    enabled: isAuthenticated,
  });

  const { data: listings } = useQuery({
    queryKey: ['manager-listings'],
    queryFn: fetchManagerListings,
    enabled: isAuthenticated,
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (tenants || []).filter((t: any) => {
      if (!q) return true;
      return (
        String(t.name || '').toLowerCase().includes(q) ||
        String(t.phone || '').includes(q) ||
        String(t.listing?.title || '').toLowerCase().includes(q)
      );
    });
  }, [tenants, search]);

  const firstListingId = listings?.[0]?.id;

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top']}>
      <View className="px-5 pt-5 pb-4 bg-white border-b border-neutral-200 flex-row items-center justify-between">
        <View>
          <Text className="text-2xl font-black text-neutral-900">All Tenants</Text>
          <Text className="text-xs font-semibold text-neutral-500 mt-0.5">
            {filtered.length} across assigned PGs
          </Text>
        </View>
        {firstListingId ? (
          <TouchableOpacity
            onPress={() => router.push(`/(manager)/manage/${firstListingId}/add-tenant` as any)}
            className="bg-primary-600 px-3.5 py-2.5 rounded-xl flex-row items-center gap-1.5"
          >
            <UserPlus size={15} color="#fff" />
            <Text className="text-white text-xs font-bold">Onboard</Text>
          </TouchableOpacity>
        ) : null}
      </View>

      <View className="px-5 pt-3 pb-2 bg-white border-b border-neutral-100">
        <View className="flex-row items-center bg-neutral-100 rounded-xl px-3.5 h-11">
          <Search size={16} color={COLORS.neutral[400]} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search tenant name, phone, PG..."
            className="flex-1 ml-2 text-sm text-neutral-900"
            placeholderTextColor={COLORS.neutral[400]}
          />
        </View>
      </View>

      {isLoading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color={COLORS.primary[600]} />
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id.toString()}
          refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => { refetch(); }} />}
          contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
          ListEmptyComponent={
            <EmptyState
              icon={<Users size={28} color={COLORS.primary[600]} />}
              title="No Tenants Found"
              description="Onboarded tenants in your assigned PGs will appear here."
            />
          }
          renderItem={({ item }) => (
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => router.push(`/(manager)/manage/${item.listingId}/tenants` as any)}
              className="bg-white rounded-2xl p-4 mb-3 border border-neutral-200/80"
              style={SHADOWS.card}
            >
              <View className="flex-row justify-between items-start mb-2">
                <View className="flex-1 pr-2">
                  <Text className="text-base font-black text-neutral-900">{item.name}</Text>
                  <Text className="text-xs text-neutral-500 mt-0.5">
                    {item.listing?.title || 'PG'} • Room {item.bed?.room?.name || item.room?.name || '-'} • Bed {item.bed?.name || '-'}
                  </Text>
                </View>
                <StatusBadge label={item.status || 'ACTIVE'} />
              </View>

              <View className="flex-row justify-between items-center pt-3 border-t border-neutral-100 mt-1">
                <Text className="text-sm font-black text-primary-700">₹{(item.monthlyRent || 0).toLocaleString('en-IN')}/mo</Text>
                <View className="flex-row gap-2">
                  <TouchableOpacity
                    onPress={() => Linking.openURL(`tel:${item.phone}`)}
                    className="w-9 h-9 bg-blue-50 rounded-xl items-center justify-center border border-blue-100"
                  >
                    <Phone size={15} color="#1d4ed8" />
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() =>
                      Linking.openURL(
                        `https://wa.me/91${String(item.phone || '').replace(/\D/g, '').slice(-10)}`
                      )
                    }
                    className="w-9 h-9 bg-green-50 rounded-xl items-center justify-center border border-green-100"
                  >
                    <MessageCircle size={15} color="#15803d" />
                  </TouchableOpacity>
                </View>
              </View>
            </TouchableOpacity>
          )}
        />
      )}
    </SafeAreaView>
  );
}
