import { View, Text, SafeAreaView, TouchableOpacity, FlatList, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Plus, UserSquare2, PhoneCall } from 'lucide-react-native';
import { api } from '../../../../src/services/api';

export default function Staff() {
  const { id } = useLocalSearchParams();
  const router = useRouter();

  const { data: staffList, isLoading, error } = useQuery({
    queryKey: ['pg-staff', id],
    queryFn: async () => {
      const response = await api.get(`/manage/staff?listingId=${id}`);
      return response.data.data;
    },
    enabled: !!id,
  });

  const renderStaff = ({ item }: { item: any }) => (
    <View className="bg-white p-4 rounded-2xl mb-4 border border-neutral-100 shadow-sm flex-row items-center justify-between">
      <View className="flex-row items-center flex-1">
        <View className="w-12 h-12 rounded-xl bg-indigo-50 flex items-center justify-center mr-4">
          <UserSquare2 size={24} color="#4f46e5" />
        </View>
        <View className="flex-1">
          <Text className="text-lg font-bold text-neutral-900" numberOfLines={1}>{item.name}</Text>
          <Text className="text-xs text-neutral-500 font-medium capitalize">{item.role}</Text>
        </View>
      </View>
      <View className="items-end">
        <TouchableOpacity className="bg-neutral-50 p-2 rounded-xl mb-1">
          <PhoneCall size={16} color="#52525b" />
        </TouchableOpacity>
        <Text className="text-xs font-bold text-indigo-600">₹{item.salary}/mo</Text>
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
          <Text className="text-xl font-black text-neutral-900">PG Staff</Text>
        </View>
        <TouchableOpacity 
          className="bg-indigo-600 w-10 h-10 rounded-full flex items-center justify-center"
        >
          <Plus size={24} color="#ffffff" />
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#4f46e5" />
        </View>
      ) : error ? (
        <View className="flex-1 justify-center items-center px-6">
          <Text className="text-red-500 text-center font-bold">Failed to load staff list.</Text>
        </View>
      ) : (
        <FlatList
          data={staffList || []}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderStaff}
          contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View className="items-center justify-center mt-10 p-6 bg-white rounded-3xl border border-neutral-100 shadow-sm">
              <View className="w-16 h-16 bg-neutral-100 rounded-full flex items-center justify-center mb-4">
                <UserSquare2 size={28} color="#9ca3af" />
              </View>
              <Text className="text-lg font-black text-neutral-900 mb-2">No Staff Added</Text>
              <Text className="text-neutral-500 text-center mb-6">Keep track of your guards, cooks, and cleaners along with their salaries.</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}
