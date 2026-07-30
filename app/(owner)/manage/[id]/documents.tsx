import { View, Text, SafeAreaView, TouchableOpacity, FlatList, ActivityIndicator, Linking } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, FileText, Download, ExternalLink } from 'lucide-react-native';
import { api } from '../../../../src/services/api';

export default function Documents() {
  const { id } = useLocalSearchParams();
  const router = useRouter();

  // Usually this combines PgAgreement and PgTenantDocument
  // We'll mock the data fetching or assume an endpoint exists
  const { data: documents, isLoading, error } = useQuery({
    queryKey: ['pg-documents', id],
    queryFn: async () => {
      // Fake delay/mock for now assuming endpoint is generic /manage/documents
      // const response = await api.get(`/manage/documents?listingId=${id}`);
      // return response.data.data;
      
      return [
        { id: 1, title: 'Rahul Sharma - Aadhar Card', type: 'KYC', url: 'https://example.com/doc1.pdf', createdAt: new Date().toISOString(), tenantName: 'Rahul Sharma' },
        { id: 2, title: 'Room 101 Rental Agreement', type: 'AGREEMENT', url: 'https://example.com/doc2.pdf', createdAt: new Date().toISOString(), tenantName: 'Rahul Sharma' }
      ];
    },
    enabled: !!id,
  });

  const renderDocument = ({ item }: { item: any }) => (
    <View className="bg-white p-4 rounded-2xl mb-4 border border-neutral-100 shadow-sm flex-row items-center justify-between">
      <View className="flex-row items-center flex-1">
        <View className="w-12 h-12 rounded-xl bg-amber-50 flex items-center justify-center mr-4">
          <FileText size={24} color="#d97706" />
        </View>
        <View className="flex-1 pr-2">
          <Text className="text-sm font-bold text-neutral-900" numberOfLines={2}>{item.title}</Text>
          <Text className="text-xs text-neutral-500 font-medium mt-1">{item.type} • {item.tenantName}</Text>
        </View>
      </View>
      <TouchableOpacity 
        className="bg-neutral-50 p-2 rounded-xl"
        onPress={() => Linking.openURL(item.url)}
      >
        <ExternalLink size={20} color="#52525b" />
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView className="flex-1 bg-neutral-50">
      <View className="px-5 pt-6 pb-4 flex-row justify-between items-center border-b border-neutral-200 bg-white">
        <View className="flex-row items-center">
          <TouchableOpacity onPress={() => router.back()} className="mr-3">
            <ArrowLeft size={24} color="#171717" />
          </TouchableOpacity>
          <Text className="text-xl font-black text-neutral-900">Documents</Text>
        </View>
      </View>

      {isLoading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#d97706" />
        </View>
      ) : error ? (
        <View className="flex-1 justify-center items-center px-6">
          <Text className="text-red-500 text-center font-bold">Failed to load documents.</Text>
        </View>
      ) : (
        <FlatList
          data={documents || []}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderDocument}
          contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View className="items-center justify-center mt-10 p-6 bg-white rounded-3xl border border-neutral-100 shadow-sm">
              <View className="w-16 h-16 bg-neutral-100 rounded-full flex items-center justify-center mb-4">
                <FileText size={28} color="#9ca3af" />
              </View>
              <Text className="text-lg font-black text-neutral-900 mb-2">No Documents</Text>
              <Text className="text-neutral-500 text-center">Tenant agreements and KYC documents will appear here.</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}
