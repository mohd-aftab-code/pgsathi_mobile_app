import { View, Text, TouchableOpacity, SafeAreaView, FlatList, ActivityIndicator, Image } from 'react-native';
import { useAuthStore } from '../../src/store/authStore';
import { useRouter } from 'expo-router';
import { User, LogOut, MapPin, IndianRupee } from 'lucide-react-native';
import { useQuery } from '@tanstack/react-query';
import { fetchListings, Listing } from '../../src/services/listingService';
import { Skeleton } from '../../src/components/Skeleton';

export default function TenantDashboard() {
  const { user, logout } = useAuthStore();
  const router = useRouter();

  const { data: listings, isLoading, error } = useQuery({
    queryKey: ['listings'],
    queryFn: () => fetchListings(10),
  });

  const handleLogout = async () => {
    await logout();
    router.replace('/');
  };

  const renderListing = ({ item }: { item: Listing }) => {
    const imageUrl = item.photos && item.photos.length > 0 ? item.photos[0].url : 'https://placehold.co/600x400/e2e8f0/64748b?text=No+Image';
    const location = `${item.locality?.name || ''}, ${item.city?.name || ''}`.replace(/^, /, '');
    
    return (
      <TouchableOpacity 
        className="bg-white rounded-2xl mb-4 overflow-hidden border border-neutral-100 shadow-sm"
        onPress={() => router.push(`/(tenant)/listing/${item.id}`)}
      >
        <Image source={{ uri: imageUrl }} className="w-full h-48 bg-neutral-200" resizeMode="cover" />
        <View className="p-4">
          <View className="flex-row justify-between items-start mb-2">
            <Text className="text-lg font-bold text-neutral-900 flex-1 mr-2" numberOfLines={1}>{item.title}</Text>
            <View className={`px-2 py-1 rounded-md ${item.genderAllowed === 'BOYS' ? 'bg-blue-100' : item.genderAllowed === 'GIRLS' ? 'bg-pink-100' : 'bg-purple-100'}`}>
              <Text className={`text-xs font-bold ${item.genderAllowed === 'BOYS' ? 'text-blue-700' : item.genderAllowed === 'GIRLS' ? 'text-pink-700' : 'text-purple-700'}`}>
                {item.genderAllowed}
              </Text>
            </View>
          </View>
          
          <View className="flex-row items-center mb-3">
            <MapPin size={14} color="#737373" />
            <Text className="text-sm text-neutral-500 ml-1 flex-1" numberOfLines={1}>{location || item.address}</Text>
          </View>
          
          <View className="flex-row items-center justify-between border-t border-neutral-100 pt-3">
            <View>
              <Text className="text-xs text-neutral-500">Starts from</Text>
              <View className="flex-row items-center">
                <IndianRupee size={16} color="#7c3aed" />
                <Text className="text-lg font-bold text-primary-600">{item.priceMin || 0}</Text>
                <Text className="text-xs text-neutral-500 ml-1">/mo</Text>
              </View>
            </View>
            
            <View className="bg-primary-50 px-4 py-2 rounded-xl">
              <Text className="text-primary-600 font-bold text-sm">View Details</Text>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-neutral-50">
      <View className="flex-1 px-4 pt-4">
        <View className="flex-row items-center mb-6">
          <View className="h-12 w-12 rounded-full bg-violet-100 items-center justify-center mr-3">
            <User size={24} color="#7c3aed" />
          </View>
          <View className="flex-1">
            <Text className="text-xl font-bold text-neutral-900">
              Hi, {user?.name || user?.phone || 'Guest'}!
            </Text>
            <Text className="text-sm text-neutral-500">
              Find your perfect stay
            </Text>
          </View>
          <TouchableOpacity onPress={handleLogout} className="p-2 bg-neutral-200 rounded-full">
            <LogOut size={20} color="#525252" />
          </TouchableOpacity>
        </View>

        <Text className="text-lg font-extrabold text-neutral-900 mb-4">Featured PGs</Text>

        {isLoading ? (
          <View>
            {[1, 2, 3].map((key) => (
              <View key={key} className="bg-white rounded-2xl mb-4 overflow-hidden border border-neutral-100 shadow-sm p-0">
                <Skeleton height={192} borderRadius={0} />
                <View className="p-4">
                  <View className="flex-row justify-between items-start mb-3">
                    <Skeleton width="60%" height={24} />
                    <Skeleton width={60} height={24} borderRadius={12} />
                  </View>
                  <Skeleton width="40%" height={16} style={{ marginBottom: 16 }} />
                  <View className="flex-row justify-between border-t border-neutral-100 pt-3">
                    <View>
                      <Skeleton width={60} height={12} style={{ marginBottom: 6 }} />
                      <Skeleton width={80} height={24} />
                    </View>
                    <Skeleton width={100} height={36} borderRadius={12} />
                  </View>
                </View>
              </View>
            ))}
          </View>
        ) : error ? (
          <View className="flex-1 justify-center items-center bg-red-50 rounded-2xl p-6 border border-red-100">
            <Text className="text-red-700 font-bold text-lg mb-2">Oops!</Text>
            <Text className="text-red-600 text-center">Failed to load PGs. Please make sure the local server is running.</Text>
          </View>
        ) : (
          <FlatList
            data={listings}
            keyExtractor={(item) => item.id.toString()}
            renderItem={renderListing}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 24 }}
            ListEmptyComponent={
              <View className="py-10 items-center">
                <Text className="text-neutral-500">No PGs found in your area.</Text>
              </View>
            }
          />
        )}
      </View>
    </SafeAreaView>
  );
}
