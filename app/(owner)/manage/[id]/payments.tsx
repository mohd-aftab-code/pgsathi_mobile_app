import { View, Text, SafeAreaView, TouchableOpacity, FlatList, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Plus, CreditCard, CheckCircle } from 'lucide-react-native';
import { api } from '../../../../src/services/api';

export default function Payments() {
  const { id } = useLocalSearchParams();
  const router = useRouter();

  const { data: payments, isLoading, error } = useQuery({
    queryKey: ['pg-payments', id],
    queryFn: async () => {
      const response = await api.get(`/manage/payments?listingId=${id}`);
      return response.data.data;
    },
    enabled: !!id,
  });

  const renderPayment = ({ item }: { item: any }) => (
    <View className="bg-white p-4 rounded-2xl mb-4 border border-neutral-100 shadow-sm flex-row items-center justify-between">
      <View className="flex-row items-center flex-1">
        <View className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center mr-4">
          <CreditCard size={24} color="#2563eb" />
        </View>
        <View className="flex-1">
          <Text className="text-lg font-bold text-neutral-900" numberOfLines={1}>{item.tenant?.name || 'Tenant'}</Text>
          <Text className="text-xs text-neutral-500 font-medium">Type: {item.type} • {item.method}</Text>
        </View>
      </View>
      <View className="items-end">
        <Text className="text-base font-black text-blue-600">+₹{item.amount}</Text>
        <Text className="text-xs text-neutral-400 mt-1">{new Date(item.paidOn).toLocaleDateString()}</Text>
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
          <Text className="text-xl font-black text-neutral-900">Payments Received</Text>
        </View>
        <TouchableOpacity 
          className="bg-blue-600 w-10 h-10 rounded-full flex items-center justify-center"
        >
          <Plus size={24} color="#ffffff" />
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#2563eb" />
        </View>
      ) : error ? (
        <View className="flex-1 justify-center items-center px-6">
          <Text className="text-red-500 text-center font-bold">Failed to load payments.</Text>
        </View>
      ) : (
        <FlatList
          data={payments || []}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderPayment}
          contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View className="items-center justify-center mt-10 p-6 bg-white rounded-3xl border border-neutral-100 shadow-sm">
              <View className="w-16 h-16 bg-neutral-100 rounded-full flex items-center justify-center mb-4">
                <CheckCircle size={28} color="#9ca3af" />
              </View>
              <Text className="text-lg font-black text-neutral-900 mb-2">No Payments Received</Text>
              <Text className="text-neutral-500 text-center mb-6">Record incoming payments from tenants to keep your accounts up to date.</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}
