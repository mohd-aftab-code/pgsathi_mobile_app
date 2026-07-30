import { View, Text, SafeAreaView, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { ArrowLeft, Star, MessageSquare } from 'lucide-react-native';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../src/services/api';

export default function Reviews() {
  const router = useRouter();

  const { data: reviews, isLoading, error } = useQuery({
    queryKey: ['owner-reviews'],
    queryFn: async () => {
      // Endpoint should return reviews for all listings owned by the user
      // const response = await api.get('/owner/reviews');
      // return response.data.data;
      
      // Mock data
      return [
        { id: 1, tenantName: 'Rahul S.', rating: 5, comment: 'Great PG, clean rooms and good food!', createdAt: new Date().toISOString(), propertyName: 'Sunshine Boys PG' },
        { id: 2, tenantName: 'Amit V.', rating: 4, comment: 'Wifi can be a bit slow sometimes.', createdAt: new Date(Date.now() - 86400000).toISOString(), propertyName: 'Sunshine Boys PG' },
        { id: 3, tenantName: 'Priya K.', rating: 5, comment: 'Very safe and manager is helpful.', createdAt: new Date(Date.now() - 86400000 * 3).toISOString(), propertyName: 'Girls Elite PG' }
      ];
    }
  });

  const renderReview = ({ item }: { item: any }) => (
    <View className="bg-white p-4 rounded-2xl mb-4 border border-neutral-100 shadow-sm">
      <View className="flex-row justify-between items-center mb-2">
        <Text className="text-sm font-bold text-neutral-900">{item.tenantName}</Text>
        <View className="flex-row items-center bg-orange-50 px-2 py-1 rounded-md">
          <Star size={12} color="#f59e0b" fill="#f59e0b" />
          <Text className="text-xs font-bold text-orange-700 ml-1">{item.rating}</Text>
        </View>
      </View>
      <Text className="text-xs text-neutral-500 font-medium mb-3">at {item.propertyName}</Text>
      <Text className="text-sm text-neutral-700 leading-relaxed mb-4">{item.comment}</Text>
      
      <View className="flex-row justify-between items-center pt-3 border-t border-neutral-50">
        <Text className="text-[10px] text-neutral-400">{new Date(item.createdAt).toLocaleDateString()}</Text>
        <TouchableOpacity className="flex-row items-center">
          <MessageSquare size={14} color="#7c3aed" />
          <Text className="text-xs font-bold text-violet-600 ml-1">Reply</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView className="flex-1 bg-neutral-50">
      <View className="px-5 pt-6 pb-4 flex-row items-center border-b border-neutral-200 bg-white">
        <TouchableOpacity onPress={() => router.back()} className="mr-3">
          <ArrowLeft size={24} color="#171717" />
        </TouchableOpacity>
        <Text className="text-xl font-black text-neutral-900">Tenant Reviews</Text>
      </View>

      {isLoading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#f59e0b" />
        </View>
      ) : error ? (
        <View className="flex-1 justify-center items-center px-6">
          <Text className="text-red-500 text-center font-bold">Failed to load reviews.</Text>
        </View>
      ) : (
        <FlatList
          data={reviews || []}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderReview}
          contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View className="items-center justify-center mt-10 p-6 bg-white rounded-3xl border border-neutral-100 shadow-sm">
              <View className="w-16 h-16 bg-neutral-100 rounded-full flex items-center justify-center mb-4">
                <Star size={28} color="#9ca3af" />
              </View>
              <Text className="text-lg font-black text-neutral-900 mb-2">No Reviews Yet</Text>
              <Text className="text-neutral-500 text-center">Reviews from your tenants will appear here.</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}
