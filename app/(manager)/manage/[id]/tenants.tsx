import React from 'react';
import { View, Text, TouchableOpacity, FlatList, ActivityIndicator, Linking, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Phone, MessageCircle, UserPlus } from 'lucide-react-native';
import { fetchManagerTenants } from '../../../../src/services/ownerService';

export default function ManagerPropertyTenants() {
  const { id } = useLocalSearchParams();
  const router = useRouter();

  const { data: tenants, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['manager-tenants', id],
    queryFn: () => fetchManagerTenants(id as string),
    enabled: !!id,
  });

  return (
    <SafeAreaView edges={['top', 'bottom']} className="flex-1 bg-neutral-50">
      <View className="px-5 pt-6 pb-4 flex-row items-center justify-between border-b border-neutral-200 bg-white">
        <View className="flex-row items-center">
          <TouchableOpacity onPress={() => router.back()} className="mr-3">
            <ArrowLeft size={24} color="#171717" />
          </TouchableOpacity>
          <Text className="text-xl font-black text-neutral-900">Property Tenants</Text>
        </View>
        <TouchableOpacity
          onPress={() => router.push(`/(manager)/manage/${id}/add-tenant` as any)}
          className="bg-violet-600 w-10 h-10 rounded-full items-center justify-center"
        >
          <UserPlus size={20} color="#fff" />
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#059669" />
        </View>
      ) : (
        <FlatList
          data={tenants || []}
          keyExtractor={(item) => item.id.toString()}
          refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => { refetch(); }} />}
          contentContainerStyle={{ padding: 20 }}
          ListEmptyComponent={
            <View className="bg-white p-8 rounded-3xl border border-neutral-100 items-center mt-8">
              <Text className="text-neutral-500 font-medium">No active tenants in this PG.</Text>
            </View>
          }
          renderItem={({ item }) => (
            <View className="bg-white p-4 rounded-2xl mb-3 border border-neutral-100 shadow-sm flex-row items-center justify-between">
              <View className="flex-1 pr-2">
                <Text className="font-bold text-neutral-900 text-base">{item.name}</Text>
                <Text className="text-xs text-neutral-500 mt-0.5">
                  Room {item.bed?.room?.name || item.room?.name || '-'} • Bed {item.bed?.name || '-'} • ₹{item.monthlyRent}/mo
                </Text>
              </View>
              <View className="flex-row gap-2">
                <TouchableOpacity onPress={() => Linking.openURL(`tel:${item.phone}`)} className="w-9 h-9 bg-blue-50 rounded-xl items-center justify-center">
                  <Phone size={15} color="#1d4ed8" />
                </TouchableOpacity>
                <TouchableOpacity onPress={() => Linking.openURL(`https://wa.me/91${String(item.phone || '').replace(/\D/g, '').slice(-10)}`)} className="w-9 h-9 bg-green-50 rounded-xl items-center justify-center">
                  <MessageCircle size={15} color="#15803d" />
                </TouchableOpacity>
              </View>
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
}
