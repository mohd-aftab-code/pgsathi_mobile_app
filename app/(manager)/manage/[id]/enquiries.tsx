import { View, Text, SafeAreaView, FlatList, TouchableOpacity, Linking, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../../../src/services/api';
import { Phone, MessageCircle, Mail, ArrowLeft, ExternalLink } from 'lucide-react-native';
import { formatDistanceToNow } from 'date-fns';

export default function ManagerEnquiries() {
  const { id } = useLocalSearchParams();
  const router = useRouter();

  const { data: leads, isLoading, error } = useQuery({
    queryKey: ['manager-leads', id],
    queryFn: async () => {
      // Fetch leads specifically for this PG/listing for the manager
      const response = await api.get(`/manager/leads?listingId=${id}`);
      return response.data.data;
    },
    enabled: !!id,
  });

  const handleCall = (phone: string) => Linking.openURL(`tel:${phone}`);
  
  const handleWhatsApp = (phone: string, name: string) => {
    const text = `Hi ${name}, I am reaching out regarding your inquiry on PGSathi.`;
    Linking.openURL(`whatsapp://send?phone=91${phone}&text=${encodeURIComponent(text)}`);
  };

  const renderLead = ({ item }: { item: any }) => {
    const isUnread = !item.isRead;
    
    return (
      <View className={`bg-white rounded-2xl shadow-sm border p-4 mb-4 flex flex-col gap-4 ${isUnread ? 'border-pink-200 bg-pink-50/30' : 'border-neutral-100'}`}>
        <View className="flex-row items-start justify-between gap-2">
          <View className="flex-row items-center gap-3">
            <View className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm ${isUnread ? 'bg-pink-100 text-pink-700' : 'bg-neutral-100 text-neutral-600'}`}>
              <Text className={`font-bold ${isUnread ? 'text-pink-700' : 'text-neutral-600'}`}>
                {(item.name || 'User').charAt(0).toUpperCase()}
              </Text>
            </View>
            <View>
              <View className="flex-row items-center gap-2">
                <Text className="font-extrabold text-neutral-900 text-base">{item.name || 'Anonymous User'}</Text>
                {isUnread && <View className="w-2 h-2 rounded-full bg-pink-500" />}
              </View>
              <Text className="text-xs text-neutral-500 mt-0.5 font-medium">
                {item.createdAt ? formatDistanceToNow(new Date(item.createdAt), { addSuffix: true }) : 'Recently'}
              </Text>
            </View>
          </View>
          
          <View className="bg-neutral-100 px-2 py-1 rounded border border-neutral-200">
            <Text className="text-[10px] font-bold text-neutral-700 uppercase tracking-wider">{item.status || 'NEW'}</Text>
          </View>
        </View>

        {item.message && (
          <View className="bg-neutral-50 p-2 rounded-lg border border-neutral-100">
            <Text className="text-xs text-neutral-500 italic" numberOfLines={2}>"{item.message}"</Text>
          </View>
        )}

        <View className="pt-3 border-t border-neutral-100 flex-row items-center justify-between gap-2">
          <View className="flex-row items-center gap-2">
            <TouchableOpacity 
              onPress={() => handleCall(item.phone)}
              className="w-10 h-10 flex items-center justify-center bg-blue-50 border border-blue-100 rounded-xl"
            >
              <Phone size={16} color="#1d4ed8" />
            </TouchableOpacity>
            <TouchableOpacity 
              onPress={() => handleWhatsApp(item.phone, item.name || 'User')}
              className="w-10 h-10 flex items-center justify-center bg-green-50 border border-green-100 rounded-xl"
            >
              <MessageCircle size={16} color="#15803d" />
            </TouchableOpacity>
          </View>
          
          <TouchableOpacity className="bg-neutral-900 px-4 py-2 rounded-xl">
            <Text className="text-white font-bold text-xs">Update Status</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-neutral-50">
      <View className="px-5 pt-6 pb-4 flex-row items-center border-b border-neutral-200 bg-white">
        <TouchableOpacity onPress={() => router.back()} className="mr-3">
          <ArrowLeft size={24} color="#171717" />
        </TouchableOpacity>
        <View className="flex-1">
          <Text className="text-xl font-black text-neutral-900" numberOfLines={1}>
            Enquiries
          </Text>
          <Text className="text-xs text-neutral-500 font-medium">Manage prospective tenants</Text>
        </View>
      </View>

      {isLoading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#db2777" />
        </View>
      ) : error ? (
        <View className="flex-1 justify-center items-center px-6">
          <Text className="text-red-500 text-center font-bold">Failed to load enquiries. Please check your connection.</Text>
        </View>
      ) : (
        <FlatList
          data={leads || []}
          keyExtractor={(item, index) => item.id?.toString() || index.toString()}
          renderItem={renderLead}
          contentContainerStyle={{ padding: 20, paddingBottom: 24 }}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View className="bg-white rounded-3xl p-8 items-center justify-center border border-neutral-100 shadow-sm mt-10">
              <View className="w-20 h-20 bg-pink-50 rounded-full flex items-center justify-center mb-4">
                <Mail size={32} color="#db2777" />
              </View>
              <Text className="text-xl font-black text-neutral-900 mb-2">No Enquiries</Text>
              <Text className="text-neutral-500 text-center">There are currently no tenant enquiries for this property.</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}
