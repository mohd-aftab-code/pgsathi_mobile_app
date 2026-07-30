import { View, Text, SafeAreaView, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { Building2, MapPin, ChevronRight, UserCircle } from 'lucide-react-native';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../src/services/api';

export default function ManagerDashboard() {
  const router = useRouter();

  // Fetch PGs assigned to the logged-in manager
  const { data: listings, isLoading, error } = useQuery({
    queryKey: ['manager-listings'],
    queryFn: async () => {
      // Endpoint should return listings scoped to the team member's listingIds
      const response = await api.get('/manager/listings');
      return response.data.data;
    }
  });

  const renderListing = ({ item }: { item: any }) => (
    <TouchableOpacity 
      className="bg-white p-5 rounded-3xl mb-4 border border-neutral-100 shadow-sm"
      onPress={() => router.push(`/(manager)/manage/${item.id}`)}
    >
      <View className="flex-row items-center justify-between mb-4">
        <View className="flex-row items-center flex-1">
          <View className="w-12 h-12 bg-violet-100 rounded-2xl flex items-center justify-center mr-4">
            <Building2 size={24} color="#7c3aed" />
          </View>
          <View className="flex-1 pr-4">
            <Text className="text-xl font-black text-neutral-900" numberOfLines={1}>{item.name}</Text>
            <View className="flex-row items-center mt-1">
              <MapPin size={14} color="#6b7280" />
              <Text className="text-sm font-medium text-neutral-500 ml-1" numberOfLines={1}>
                {item.city}, {item.state}
              </Text>
            </View>
          </View>
        </View>
        <ChevronRight size={20} color="#9ca3af" />
      </View>

      <View className="flex-row items-center justify-between pt-4 border-t border-neutral-100">
        <View>
          <Text className="text-xs font-bold text-neutral-500 uppercase tracking-wider mb-1">Total Beds</Text>
          <Text className="text-lg font-black text-neutral-900">{item.totalBeds || 0}</Text>
        </View>
        <View>
          <Text className="text-xs font-bold text-neutral-500 uppercase tracking-wider mb-1">Occupied</Text>
          <Text className="text-lg font-black text-green-600">{item.occupiedBeds || 0}</Text>
        </View>
        <TouchableOpacity 
          className="bg-violet-600 px-4 py-2 rounded-xl"
          onPress={() => router.push(`/(manager)/manage/${item.id}`)}
        >
          <Text className="text-white text-xs font-bold">Manage</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView className="flex-1 bg-neutral-50">
      <View className="px-5 pt-8 pb-6 bg-white border-b border-neutral-200 flex-row justify-between items-center">
        <View>
          <Text className="text-neutral-500 font-bold mb-1">Welcome back,</Text>
          <Text className="text-2xl font-black text-neutral-900">Manager Area</Text>
        </View>
        <TouchableOpacity 
          className="w-12 h-12 rounded-full bg-neutral-100 items-center justify-center border border-neutral-200"
          onPress={() => router.push('/(manager)/profile')}
        >
          <UserCircle size={28} color="#52525b" />
        </TouchableOpacity>
      </View>

      <View className="flex-1 px-5 pt-6">
        <Text className="text-lg font-black text-neutral-900 mb-4">Assigned Properties</Text>
        
        {isLoading ? (
          <View className="flex-1 justify-center items-center">
            <ActivityIndicator size="large" color="#7c3aed" />
          </View>
        ) : error ? (
          <View className="flex-1 justify-center items-center">
            <Text className="text-red-500 font-bold">Failed to load assigned properties</Text>
          </View>
        ) : (
          <FlatList
            data={listings || []}
            keyExtractor={(item) => item.id.toString()}
            renderItem={renderListing}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 40 }}
            ListEmptyComponent={
              <View className="items-center justify-center mt-10 p-6 bg-white rounded-3xl border border-neutral-100 shadow-sm">
                <View className="w-16 h-16 bg-neutral-100 rounded-full flex items-center justify-center mb-4">
                  <Building2 size={28} color="#9ca3af" />
                </View>
                <Text className="text-lg font-black text-neutral-900 mb-2">No Properties</Text>
                <Text className="text-neutral-500 text-center mb-6">You haven't been assigned to manage any properties yet.</Text>
              </View>
            }
          />
        )}
      </View>
    </SafeAreaView>
  );
}
