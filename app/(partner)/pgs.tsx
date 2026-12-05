import React, { useState } from 'react';
import { View, Text, TouchableOpacity, FlatList, TextInput, ActivityIndicator, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, MapPin, Building2, Search } from 'lucide-react-native';
import { fetchPartnerPgs } from '../../src/services/partnerService';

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
    <SafeAreaView edges={['top', 'bottom']} className="flex-1 bg-neutral-50">
      <View className="px-5 pt-6 pb-4 flex-row items-center border-b border-neutral-200 bg-white">
        <TouchableOpacity onPress={() => router.back()} className="mr-3">
          <ArrowLeft size={24} color="#171717" />
        </TouchableOpacity>
        <View>
          <Text className="text-xl font-black text-neutral-900">Referred PGs</Text>
          <Text className="text-xs text-neutral-500 font-medium">{data?.total ?? pgs.length} properties</Text>
        </View>
      </View>

      <View className="px-4 pt-3 pb-2">
        <View className="flex-row items-center bg-white border border-neutral-200 rounded-xl px-3.5 h-11 mb-3">
          <Search size={16} color="#a3a3a3" />
          <TextInput
            value={q}
            onChangeText={setQ}
            placeholder="Search PG title or pincode..."
            className="flex-1 ml-2 text-sm"
          />
        </View>
        <View className="flex-row gap-2">
          {[
            { label: 'All', val: '' },
            { label: 'Active', val: 'ACTIVE' },
            { label: 'Pending', val: 'PENDING' },
          ].map((t) => (
            <TouchableOpacity
              key={t.label}
              onPress={() => setStatus(t.val)}
              className={`px-3.5 py-1.5 rounded-lg border ${status === t.val ? 'bg-violet-600 border-violet-600' : 'bg-white border-neutral-200'}`}
            >
              <Text className={`text-xs font-bold ${status === t.val ? 'text-white' : 'text-neutral-600'}`}>{t.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {isLoading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#7c3aed" />
        </View>
      ) : (
        <FlatList
          data={pgs}
          keyExtractor={(item) => item.id.toString()}
          refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => { refetch(); }} />}
          contentContainerStyle={{ padding: 16 }}
          ListEmptyComponent={
            <View className="bg-white p-8 rounded-3xl border border-neutral-100 items-center mt-8">
              <Text className="text-neutral-500 font-medium">No PGs found.</Text>
            </View>
          }
          renderItem={({ item }) => (
            <View className="bg-white rounded-2xl p-4 mb-3 border border-neutral-100 shadow-sm flex-row items-center">
              <View className="w-12 h-12 bg-purple-50 rounded-xl items-center justify-center mr-3.5 border border-purple-100">
                <Building2 size={20} color="#7c3aed" />
              </View>
              <View className="flex-1 pr-2">
                <Text className="font-bold text-neutral-900 text-base" numberOfLines={1}>{item.title}</Text>
                <View className="flex-row items-center mt-1">
                  <MapPin size={12} color="#737373" />
                  <Text className="text-xs text-neutral-500 ml-1">
                    {item.city || 'India'} • Owner: {item.ownerName}
                  </Text>
                </View>
                <Text className="text-[11px] font-bold text-violet-700 mt-1">
                  ₹{item.priceMin}/mo • {item.plan}
                </Text>
              </View>
              <View className={`px-2 py-1 rounded-md ${item.status === 'ACTIVE' ? 'bg-green-50' : 'bg-orange-50'}`}>
                <Text className={`text-[10px] font-bold ${item.status === 'ACTIVE' ? 'text-green-700' : 'text-orange-700'}`}>
                  {item.status}
                </Text>
              </View>
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
}
