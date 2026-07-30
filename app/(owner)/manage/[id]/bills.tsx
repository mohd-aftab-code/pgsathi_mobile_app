import { View, Text, SafeAreaView, TouchableOpacity, FlatList, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Plus, Receipt, FileText } from 'lucide-react-native';
import { api } from '../../../../src/services/api';

export default function RentBills() {
  const { id } = useLocalSearchParams();
  const router = useRouter();

  const { data: bills, isLoading, error } = useQuery({
    queryKey: ['pg-bills', id],
    queryFn: async () => {
      const response = await api.get(`/manage/billing?listingId=${id}`);
      return response.data.data;
    },
    enabled: !!id,
  });

  const renderBill = ({ item }: { item: any }) => (
    <View className="bg-white p-4 rounded-2xl mb-4 border border-neutral-100 shadow-sm flex-row items-center justify-between">
      <View className="flex-row items-center flex-1">
        <View className="w-12 h-12 rounded-xl bg-green-50 flex items-center justify-center mr-4">
          <Receipt size={24} color="#16a34a" />
        </View>
        <View className="flex-1">
          <Text className="text-lg font-bold text-neutral-900" numberOfLines={1}>{item.tenant?.name || 'Tenant'}</Text>
          <Text className="text-xs text-neutral-500 font-medium">Month: {item.forMonth}</Text>
          <Text className="text-sm font-bold text-neutral-900 mt-1">₹{item.rentAmount + (item.electricity || 0) + (item.otherAmount || 0)}</Text>
        </View>
      </View>
      <View className="items-end">
        <View className={`px-2 py-1 rounded-md border ${
          item.status === 'PAID' ? 'bg-green-50 border-green-200' : 'bg-orange-50 border-orange-200'
        }`}>
          <Text className={`text-[10px] font-bold uppercase tracking-wider ${
            item.status === 'PAID' ? 'text-green-700' : 'text-orange-700'
          }`}>
            {item.status || 'PENDING'}
          </Text>
        </View>
        <Text className="text-xs text-neutral-400 mt-2">Due: {new Date(item.dueDate).toLocaleDateString()}</Text>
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
          <Text className="text-xl font-black text-neutral-900">Rent Bills</Text>
        </View>
        <TouchableOpacity 
          className="bg-green-600 w-10 h-10 rounded-full flex items-center justify-center"
          // onPress={() => router.push(`/(owner)/manage/${id}/add-bill`)} // Will build later if needed
        >
          <Plus size={24} color="#ffffff" />
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#16a34a" />
        </View>
      ) : error ? (
        <View className="flex-1 justify-center items-center px-6">
          <Text className="text-red-500 text-center font-bold">Failed to load bills.</Text>
        </View>
      ) : (
        <FlatList
          data={bills || []}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderBill}
          contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View className="items-center justify-center mt-10 p-6 bg-white rounded-3xl border border-neutral-100 shadow-sm">
              <View className="w-16 h-16 bg-neutral-100 rounded-full flex items-center justify-center mb-4">
                <FileText size={28} color="#9ca3af" />
              </View>
              <Text className="text-lg font-black text-neutral-900 mb-2">No Bills Found</Text>
              <Text className="text-neutral-500 text-center mb-6">Generate rent bills for your tenants to start tracking payments.</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}
