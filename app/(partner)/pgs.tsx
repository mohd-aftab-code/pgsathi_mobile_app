import React from 'react';
import { View, Text, SafeAreaView, TouchableOpacity, FlatList } from 'react-native';
import { useRouter } from 'expo-router';
import { ArrowLeft, Building2, MapPin, Users } from 'lucide-react-native';

export default function PartnerPGsScreen() {
  const router = useRouter();

  const mockPGs = [
    { id: '1', name: 'Sunrise PG for Boys', locality: 'Koramangala', owner: 'Rajesh Kumar', beds: 45, status: 'LIVE' },
    { id: '2', name: 'Elite Girls Hostel', locality: 'HSR Layout', owner: 'Sneha Gupta', beds: 60, status: 'LIVE' },
  ];

  return (
    <SafeAreaView className="flex-1 bg-neutral-50">
      <View className="px-5 pt-6 pb-4 flex-row items-center border-b border-neutral-200 bg-white">
        <TouchableOpacity onPress={() => router.back()} className="mr-3">
          <ArrowLeft size={24} color="#171717" />
        </TouchableOpacity>
        <View>
          <Text className="text-xl font-black text-neutral-900">Referred PGs</Text>
          <Text className="text-xs text-neutral-500 font-medium">{mockPGs.length} properties listed</Text>
        </View>
      </View>
      
      <FlatList
        data={mockPGs}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 16 }}
        renderItem={({ item }) => (
          <View className="bg-white rounded-2xl p-4 mb-3 border border-neutral-100 shadow-sm flex-row items-center">
            <View className="w-14 h-14 bg-purple-50 rounded-xl items-center justify-center mr-4 border border-purple-100">
              <Building2 size={24} color="#7c3aed" />
            </View>
            <View className="flex-1">
              <Text className="font-bold text-neutral-900 text-base">{item.name}</Text>
              <View className="flex-row items-center mt-1">
                <MapPin size={12} color="#737373" />
                <Text className="text-xs text-neutral-500 ml-1">{item.locality}</Text>
              </View>
              <View className="flex-row items-center mt-1">
                <Users size={12} color="#737373" />
                <Text className="text-xs text-neutral-500 ml-1">Owner: {item.owner}</Text>
              </View>
            </View>
            <View className="items-end">
              <View className="bg-green-50 px-2 py-1 rounded-md mb-2">
                <Text className="text-[10px] font-bold text-green-700">● {item.status}</Text>
              </View>
              <Text className="text-xs font-bold text-neutral-900">{item.beds} Beds</Text>
            </View>
          </View>
        )}
      />
    </SafeAreaView>
  );
}
