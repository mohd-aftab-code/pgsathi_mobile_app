import React from 'react';
import { View, Text, TouchableOpacity, FlatList, ActivityIndicator, Linking, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { Phone, MessageCircle, UserPlus, Users } from 'lucide-react-native';
import { fetchManagerTenants } from '../../../../src/services/ownerService';
import { ScreenHeader, EmptyState, StatusBadge } from '../../../../src/components';
import { COLORS, SHADOWS } from '../../../../src/theme/tokens';

export default function ManagerPropertyTenants() {
  const { id } = useLocalSearchParams();
  const router = useRouter();

  const { data: tenants, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['manager-tenants', id],
    queryFn: () => fetchManagerTenants(id as string),
    enabled: !!id,
  });

  return (
    <SafeAreaView edges={['top', 'bottom']} className="flex-1 bg-canvas">
      <ScreenHeader
        title="Property Tenants"
        subtitle={`${tenants?.length ?? 0} assigned tenants`}
        rightSlot={
          <TouchableOpacity
            onPress={() => router.push(`/(manager)/manage/${id}/add-tenant` as any)}
            className="bg-primary-600 w-10 h-10 rounded-xl items-center justify-center"
          >
            <UserPlus size={18} color="#fff" />
          </TouchableOpacity>
        }
      />

      {isLoading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color={COLORS.primary[600]} />
        </View>
      ) : (
        <FlatList
          data={tenants || []}
          keyExtractor={(item) => item.id.toString()}
          refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => { refetch(); }} />}
          contentContainerStyle={{ padding: 20, paddingBottom: 32 }}
          ListEmptyComponent={
            <EmptyState
              icon={<Users size={28} color={COLORS.primary[600]} />}
              title="No Active Tenants"
              description="Tap + above to onboard a tenant to this property."
            />
          }
          renderItem={({ item }) => (
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => router.push(`/(manager)/tenant/${item.id}` as any)}
              className="bg-white p-4 rounded-2xl mb-3 border border-neutral-200/80"
              style={SHADOWS.card}
            >
              <View className="flex-row items-start justify-between mb-2">
                <View className="flex-1 pr-2">
                  <Text className="font-black text-neutral-900 text-base">{item.name}</Text>
                  <Text className="text-xs text-neutral-500 mt-0.5">
                    Room {item.bed?.room?.name || item.room?.name || '-'} • Bed {item.bed?.name || '-'}
                  </Text>
                </View>
                <StatusBadge label={item.status || 'ACTIVE'} />
              </View>
              <View className="flex-row items-center justify-between pt-2.5 border-t border-neutral-100 mt-1">
                <Text className="text-sm font-black text-primary-700">₹{(item.monthlyRent || 0).toLocaleString('en-IN')}/mo</Text>
                <View className="flex-row gap-2">
                  <TouchableOpacity
                    onPress={() => Linking.openURL(`tel:${item.phone}`)}
                    className="w-9 h-9 bg-blue-50 border border-blue-100 rounded-xl items-center justify-center"
                  >
                    <Phone size={15} color="#1d4ed8" />
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => Linking.openURL(`https://wa.me/91${String(item.phone || '').replace(/\D/g, '').slice(-10)}`)}
                    className="w-9 h-9 bg-green-50 border border-green-100 rounded-xl items-center justify-center"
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
