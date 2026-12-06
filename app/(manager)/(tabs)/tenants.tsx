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
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Users, Search, Phone, MessageCircle, UserPlus, X } from 'lucide-react-native';
import { useQuery } from '@tanstack/react-query';
import { fetchManagerListings, fetchManagerTenants } from '../../../src/services/ownerService';
import { buildWhatsAppUrl } from '../../../src/services/api';
import { useAuthStore } from '../../../src/store/authStore';
import { EmptyState, ScreenHeader, StatusBadge } from '../../../src/components';
import { COLORS, SHADOWS } from '../../../src/theme/tokens';

type FilterTab = 'ALL' | 'ACTIVE' | 'VACATED';

export default function ManagerTenantsScreen() {
  const router = useRouter();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState<FilterTab>('ALL');

  const { data: tenants = [], isLoading, error, refetch, isRefetching } = useQuery({
    queryKey: ['manager-tenants', 'all'],
    queryFn: () => fetchManagerTenants(),
    enabled: isAuthenticated,
  });

  const { data: listings = [] } = useQuery({
    queryKey: ['manager-listings'],
    queryFn: fetchManagerListings,
    enabled: isAuthenticated,
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tenants.filter((t: any) => {
      if (tab === 'ACTIVE' && t.status === 'VACATED') return false;
      if (tab === 'VACATED' && t.status !== 'VACATED') return false;
      if (!q) return true;
      return (
        String(t.name || '').toLowerCase().includes(q) ||
        String(t.phone || '').includes(q) ||
        String(t.listing?.title || '').toLowerCase().includes(q)
      );
    });
  }, [tenants, search, tab]);

  const firstListingId = listings?.[0]?.id;

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top']}>
      <ScreenHeader
        title="Tenants"
        subtitle={`${filtered.length} across assigned PGs`}
        showBack={false}
        rightSlot={
          firstListingId ? (
            <TouchableOpacity
              onPress={() => router.push(`/(manager)/manage/${firstListingId}/add-tenant` as any)}
              className="bg-primary-600 px-3 h-8 rounded-full flex-row items-center gap-1"
            >
              <UserPlus size={13} color="#fff" />
              <Text className="text-white text-xs font-bold">Onboard</Text>
            </TouchableOpacity>
          ) : undefined
        }
      />

      <View className="bg-white px-3.5 pt-2 pb-1.5 border-b border-neutral-100">
        <View className="flex-row items-center bg-neutral-100 rounded-xl px-3 h-9 mb-2">
          <Search size={15} color={COLORS.neutral[400]} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search tenant name, phone, PG..."
            className="flex-1 ml-2 text-xs text-neutral-900"
            placeholderTextColor={COLORS.neutral[400]}
          />
          {search ? (
            <TouchableOpacity onPress={() => setSearch('')}>
              <X size={14} color={COLORS.neutral[400]} />
            </TouchableOpacity>
          ) : null}
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {(['ALL', 'ACTIVE', 'VACATED'] as FilterTab[]).map((t) => {
            const active = tab === t;
            return (
              <TouchableOpacity
                key={t}
                onPress={() => setTab(t)}
                className={`mr-4 pb-2 border-b-2 ${active ? 'border-primary-600' : 'border-transparent'}`}
              >
                <Text className={`text-xs font-bold ${active ? 'text-primary-700' : 'text-neutral-500'}`}>
                  {t === 'ALL' ? 'All' : t === 'ACTIVE' ? 'Active' : 'Vacated'}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {isLoading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color={COLORS.primary[600]} />
        </View>
      ) : error ? (
        <View className="flex-1 justify-center items-center px-6">
          <Text className="text-red-500 text-center font-bold mb-3">Failed to load tenants.</Text>
          <TouchableOpacity onPress={() => refetch()} className="bg-primary-600 px-5 py-2 rounded-xl">
            <Text className="text-white font-bold text-xs">Retry</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id.toString()}
          refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => { refetch(); }} />}
          contentContainerStyle={{ padding: 14, paddingBottom: 32 }}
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
              onPress={() => router.push(`/(manager)/tenant/${item.id}` as any)}
              className="bg-white rounded-2xl p-3.5 mb-2.5 border border-neutral-200/80"
              style={SHADOWS.card}
            >
              <View className="flex-row justify-between items-start mb-2">
                <View className="flex-1 pr-2">
                  <Text className="text-sm font-black text-neutral-900">{item.name}</Text>
                  <Text className="text-[11px] text-neutral-500 mt-0.5">
                    {item.listing?.title || 'PG'} • Room {item.bed?.room?.name || item.room?.name || '-'} • Bed {item.bed?.name || '-'}
                  </Text>
                </View>
                <StatusBadge label={item.status || 'ACTIVE'} />
              </View>

              <View className="flex-row justify-between items-center pt-2.5 border-t border-neutral-100">
                <Text className="text-xs font-black text-primary-700">₹{(item.monthlyRent || 0).toLocaleString('en-IN')}/mo</Text>
                <View className="flex-row gap-1.5">
                  <TouchableOpacity
                    onPress={() => Linking.openURL(`tel:${item.phone}`)}
                    className="bg-green-50 border border-green-100 px-2.5 py-1 rounded-full flex-row items-center gap-1"
                  >
                    <Phone size={11} color="#15803d" />
                    <Text className="text-[11px] font-bold text-green-700">Call</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => {
                      const waUrl = buildWhatsAppUrl(item.phone, `Hi ${item.name}, reaching out from your PG on PGSathi.`);
                      if (waUrl) Linking.openURL(waUrl);
                    }}
                    className="bg-green-50 border border-green-100 px-2.5 py-1 rounded-full flex-row items-center gap-1"
                  >
                    <MessageCircle size={11} color="#15803d" />
                    <Text className="text-[11px] font-bold text-green-700">WhatsApp</Text>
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
