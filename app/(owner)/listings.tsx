import { View, Text, SafeAreaView, FlatList, Image, TouchableOpacity } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { fetchOwnerListings } from '../../src/services/listingService';
import { MapPin, MessageSquare, Eye, Building2 } from 'lucide-react-native';
import { Skeleton } from '../../src/components/Skeleton';
import { useRouter } from 'expo-router';

export default function OwnerListings() {
  const router = useRouter();
  const { data: listings, isLoading, error } = useQuery({
    queryKey: ['owner-listings'],
    queryFn: fetchOwnerListings,
  });

  const renderListing = ({ item }: { item: any }) => {
    const imageUrl = item.photos && item.photos.length > 0 ? item.photos[0].url : 'https://placehold.co/600x400/e2e8f0/64748b?text=No+Image';
    const location = `${item.locality?.name || ''}, ${item.city?.name || ''}`.replace(/^, /, '');
    const isActive = item.status === 'ACTIVE';
    const isPending = item.status === 'PENDING';

    return (
      <TouchableOpacity 
        className="bg-white rounded-2xl mb-4 overflow-hidden border border-neutral-100 shadow-sm p-4"
        onPress={() => router.push(`/(tenant)/listing/${item.id}`)} // Or to a manage pg route
      >
        <View className="flex-row gap-4 mb-4">
          <View className="w-20 h-20 bg-neutral-100 rounded-xl overflow-hidden border border-neutral-200">
            <Image source={{ uri: imageUrl }} className="w-full h-full" resizeMode="cover" />
          </View>
          <View className="flex-1">
            <Text className="font-extrabold text-neutral-900 text-base" numberOfLines={1}>{item.title}</Text>
            <View className="flex-row items-center gap-1 mt-1">
              <MapPin size={12} color="#737373" />
              <Text className="text-xs text-neutral-500" numberOfLines={1}>{location}</Text>
            </View>
            <Text className="text-sm font-bold text-neutral-900 mt-2">
              ₹{item.priceMin} - ₹{item.priceMax} <Text className="text-neutral-500 font-medium text-xs">/mo</Text>
            </Text>
          </View>
        </View>

        <View className="flex-row items-center gap-2 mb-4">
          <View className={`px-2 py-1 rounded-md border ${
            isActive ? 'bg-green-50 border-green-200' :
            isPending ? 'bg-orange-50 border-orange-200' :
            'bg-neutral-50 border-neutral-200'
          }`}>
            <Text className={`text-[10px] font-bold uppercase tracking-wider ${
              isActive ? 'text-green-700' :
              isPending ? 'text-orange-700' :
              'text-neutral-700'
            }`}>
              {isActive ? '● Live' : `● ${item.status}`}
            </Text>
          </View>
          <View className="bg-neutral-50 px-2 py-1 rounded-md border border-neutral-200">
            <Text className="text-[10px] font-semibold text-neutral-600 capitalize">
              {(item.roomTypes || []).map((r: string) => r.replace('_', ' ').toLowerCase()).join(', ')} • {item.genderAllowed === 'BOYS' ? 'Boys' : item.genderAllowed === 'GIRLS' ? 'Girls' : 'Co-ed'}
            </Text>
          </View>
        </View>

        <View className="flex-row justify-between items-center pt-4 border-t border-neutral-100">
          <View className="flex-row gap-4">
            <View className="flex-row items-center gap-1.5">
              <MessageSquare size={16} color="#22c55e" />
              <Text className="font-black text-neutral-900">{item._count?.leads || 0}</Text>
            </View>
            <View className="flex-row items-center gap-1.5">
              <Eye size={16} color="#a855f7" />
              <Text className="font-black text-neutral-900">{item.totalViews || 0}</Text>
            </View>
          </View>
          
          <TouchableOpacity 
            className="bg-neutral-900 px-4 py-2 rounded-xl"
            onPress={() => router.push(`/(owner)/manage/${item.id}`)}
          >
            <Text className="text-white font-bold text-xs">Manage PG</Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-neutral-50">
      <View className="px-5 pt-6 pb-2">
        <Text className="text-2xl font-black text-neutral-900 mb-1">My PGs</Text>
        <Text className="text-sm text-neutral-500 mb-6">Manage your properties and track performance.</Text>
      </View>

      {isLoading ? (
        <View className="px-5">
          {[1, 2, 3].map((key) => (
            <View key={key} className="bg-white rounded-2xl mb-4 p-4 border border-neutral-100">
              <View className="flex-row gap-4 mb-4">
                <Skeleton width={80} height={80} borderRadius={12} />
                <View className="flex-1 justify-center">
                  <Skeleton width="80%" height={20} style={{ marginBottom: 8 }} />
                  <Skeleton width="60%" height={14} style={{ marginBottom: 12 }} />
                  <Skeleton width="40%" height={16} />
                </View>
              </View>
              <Skeleton width="100%" height={16} style={{ marginBottom: 16 }} />
              <Skeleton width="100%" height={32} borderRadius={8} />
            </View>
          ))}
        </View>
      ) : error ? (
        <View className="flex-1 justify-center items-center px-6">
          <Text className="text-red-500 text-center font-bold">Failed to load your PGs. Please check server connection.</Text>
        </View>
      ) : (
        <FlatList
          data={listings}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderListing}
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 24 }}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View className="bg-white rounded-3xl p-8 items-center justify-center border border-neutral-100 shadow-sm mt-10">
              <View className="w-20 h-20 bg-primary-50 rounded-full flex items-center justify-center mb-4">
                <Building2 size={32} color="#7c3aed" />
              </View>
              <Text className="text-xl font-black text-neutral-900 mb-2">No listings yet</Text>
              <Text className="text-neutral-500 text-center mb-6">You haven't added any properties yet. Create your first listing to start getting leads.</Text>
              <TouchableOpacity 
                className="bg-neutral-900 px-6 py-3.5 rounded-xl w-full items-center"
                onPress={() => router.push('/(owner)/add-pg')}
              >
                <Text className="text-white font-bold">Create Your First PG</Text>
              </TouchableOpacity>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}
