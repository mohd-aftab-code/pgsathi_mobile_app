import React, { useState } from 'react';
import { View, Text, TouchableOpacity, FlatList, TextInput, ActivityIndicator, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { MapPin, Building2, Search, ChevronRight } from 'lucide-react-native';
import { fetchPartnerPgs } from '../../src/services/partnerService';
import { ScreenHeader, EmptyState, StatusBadge } from '../../src/components';
import { COLORS, SHADOWS } from '../../src/theme/tokens';

export default function PartnerPGsScreen() {
  const router = useRouter();
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');

  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['partner-pgs', q, status],
    queryFn: () => fetchPartnerPgs(q, status, 1),
  });

  const pgs = data?.data || [];

  return (
    <SafeAreaView edges={['top', 'bottom']} className="flex-1 bg-canvas">
      <ScreenHeader
        title="Referred PGs"
        subtitle={`${data?.total ?? pgs.length} properties`}
      />

      <View className="px-4 pt-3 pb-2 bg-white border-b border-neutral-100">
        <View className="flex-row items-center bg-neutral-100 rounded-xl px-3.5 h-11 mb-3">
          <Search size={16} color={COLORS.neutral[400]} />
          <TextInput
            value={q}
            onChangeText={setQ}
            placeholder="Search PG title or pincode..."
            placeholderTextColor={COLORS.neutral[400]}
            className="flex-1 ml-2 text-sm text-neutral-900"
          />
        </View>
        <View className="flex-row gap-2 pb-1">
          {[
            { label: 'All', val: '' },
            { label: 'Active', val: 'ACTIVE' },
            { label: 'Pending', val: 'PENDING' },
          ].map((t) => (
            <TouchableOpacity
              key={t.label}
              onPress={() => setStatus(t.val)}
              className={`px-3.5 py-1.5 rounded-lg border ${status === t.val ? 'bg-primary-600 border-primary-600' : 'bg-white border-neutral-200'}`}
            >
              <Text className={`text-xs font-bold ${status === t.val ? 'text-white' : 'text-neutral-600'}`}>{t.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {isLoading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color={COLORS.primary[600]} />
        </View>
      ) : (
        <FlatList
          data={pgs}
          keyExtractor={(item) => item.id.toString()}
          refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => { refetch(); }} />}
          contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
          ListEmptyComponent={
            <EmptyState
              icon={<Building2 size={28} color={COLORS.primary[600]} />}
              title="No PGs Found"
              description="Properties you refer or onboard will appear here."
            />
          }
          renderItem={({ item }) => (
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => router.push(`/(partner)/pgs/${item.id}` as any)}
              className="bg-white rounded-2xl p-4 mb-3 border border-neutral-200/80 flex-row items-center"
              style={SHADOWS.card}
            >
              <View className="w-12 h-12 bg-primary-50 rounded-xl items-center justify-center mr-3.5 border border-primary-100">
                <Building2 size={20} color={COLORS.primary[600]} />
              </View>
              <View className="flex-1 pr-2">
                <Text className="font-bold text-neutral-900 text-base" numberOfLines={1}>{item.title}</Text>
                <View className="flex-row items-center mt-1">
                  <MapPin size={12} color={COLORS.neutral[500]} />
                  <Text className="text-xs text-neutral-500 ml-1" numberOfLines={1}>
                    {item.city || 'India'} • Owner: {item.ownerName}
                  </Text>
                </View>
                <Text className="text-[11px] font-bold text-primary-700 mt-1">
                  ₹{(item.priceMin || 0).toLocaleString('en-IN')}/mo • {item.plan}
                </Text>
              </View>
              <View className="items-end gap-1.5">
                <StatusBadge label={item.status || 'PENDING'} />
                <ChevronRight size={15} color={COLORS.neutral[400]} />
              </View>
            </TouchableOpacity>
          )}
        />
      )}
    </SafeAreaView>
  );
}
