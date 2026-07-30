import { View, Text, SafeAreaView, TouchableOpacity, FlatList, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Plus, Megaphone } from 'lucide-react-native';
import { api } from '../../../../src/services/api';

export default function Announcements() {
  const { id } = useLocalSearchParams();
  const router = useRouter();

  const { data: announcements, isLoading, error } = useQuery({
    queryKey: ['pg-announcements', id],
    queryFn: async () => {
      const response = await api.get(`/manage/announcements?listingId=${id}`);
      return response.data.data;
    },
    enabled: !!id,
  });

  const renderAnnouncement = ({ item }: { item: any }) => (
    <View className="bg-white p-4 rounded-2xl mb-4 border border-neutral-100 shadow-sm">
      <View className="flex-row items-center mb-2">
        <Megaphone size={18} color="#7c3aed" />
        <Text className="text-lg font-bold text-neutral-900 ml-2 flex-1" numberOfLines={1}>{item.title}</Text>
        <Text className="text-xs text-neutral-400">{new Date(item.createdAt).toLocaleDateString()}</Text>
      </View>
      <Text className="text-sm text-neutral-600 leading-relaxed">{item.message}</Text>
      <View className="flex-row justify-end mt-3">
        <View className={`px-2 py-1 rounded-md border ${
          item.isActive ? 'bg-green-50 border-green-200' : 'bg-neutral-50 border-neutral-200'
        }`}>
          <Text className={`text-[10px] font-bold uppercase tracking-wider ${
            item.isActive ? 'text-green-700' : 'text-neutral-500'
          }`}>
            {item.isActive ? 'Active' : 'Inactive'}
          </Text>
        </View>
      </View>
    </View>
  );

  return (
    <SafeAreaView className="flex-1 bg-neutral-50">
      <View className="px-5 pt-6 pb-4 flex-row justify-between items-center border-b border-neutral-200 bg-white">
        <View className="flex-row items-center">
          <TouchableOpacity onPress={() => router.back()} className="mr-3">
            <ArrowLeft size={24} color="#171717" />
          </TouchableOpacity>
          <Text className="text-xl font-black text-neutral-900">Announcements</Text>
        </View>
        <TouchableOpacity 
          className="bg-violet-600 w-10 h-10 rounded-full flex items-center justify-center"
        >
          <Plus size={24} color="#ffffff" />
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#7c3aed" />
        </View>
      ) : error ? (
        <View className="flex-1 justify-center items-center px-6">
          <Text className="text-red-500 text-center font-bold">Failed to load announcements.</Text>
        </View>
      ) : (
        <FlatList
          data={announcements || []}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderAnnouncement}
          contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View className="items-center justify-center mt-10 p-6 bg-white rounded-3xl border border-neutral-100 shadow-sm">
              <View className="w-16 h-16 bg-neutral-100 rounded-full flex items-center justify-center mb-4">
                <Megaphone size={28} color="#9ca3af" />
              </View>
              <Text className="text-lg font-black text-neutral-900 mb-2">No Announcements</Text>
              <Text className="text-neutral-500 text-center mb-6">Broadcast important notices to all your tenants at once.</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}
