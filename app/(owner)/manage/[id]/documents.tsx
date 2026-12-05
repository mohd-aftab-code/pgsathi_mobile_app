import React from 'react';
import { View, Text, TouchableOpacity, FlatList, ActivityIndicator, Linking, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, FileText, ExternalLink } from 'lucide-react-native';
import { fetchManageDocuments } from '../../../../src/services/ownerService';

export default function Documents() {
  const { id } = useLocalSearchParams();
  const router = useRouter();

  const { data: documents, isLoading, error, refetch, isRefetching } = useQuery({
    queryKey: ['pg-documents', id],
    queryFn: () => fetchManageDocuments(id as string),
    enabled: !!id,
  });

  const renderDocument = ({ item }: { item: any }) => (
    <View className="bg-white p-4 rounded-2xl mb-4 border border-neutral-100 shadow-sm flex-row items-center justify-between">
      <View className="flex-row items-center flex-1">
        <View className="w-12 h-12 rounded-xl bg-amber-50 items-center justify-center mr-4">
          <FileText size={24} color="#d97706" />
        </View>
        <View className="flex-1 pr-2">
          <Text className="text-sm font-bold text-neutral-900" numberOfLines={2}>
            {item.title}
          </Text>
          <Text className="text-xs text-neutral-500 font-medium mt-1">
            {item.type} • {item.tenantName}
          </Text>
        </View>
      </View>
      {item.url ? (
        <TouchableOpacity className="bg-neutral-50 p-2 rounded-xl" onPress={() => Linking.openURL(item.url)}>
          <ExternalLink size={20} color="#52525b" />
        </TouchableOpacity>
      ) : null}
    </View>
  );

  return (
    <SafeAreaView edges={['top', 'bottom']} className="flex-1 bg-neutral-50">
      <View className="px-5 pt-6 pb-4 flex-row items-center border-b border-neutral-200 bg-white">
        <TouchableOpacity onPress={() => router.back()} className="mr-3">
          <ArrowLeft size={24} color="#171717" />
        </TouchableOpacity>
        <Text className="text-xl font-black text-neutral-900">Documents & KYC</Text>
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
          refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => { refetch(); }} />}
          contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
          ListEmptyComponent={
            <View className="items-center justify-center mt-10 p-6 bg-white rounded-3xl border border-neutral-100">
              <FileText size={28} color="#9ca3af" />
              <Text className="text-lg font-black text-neutral-900 mt-3 mb-2">No Documents</Text>
              <Text className="text-neutral-500 text-center text-sm">
                Tenant agreements and KYC documents will appear here.
              </Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}
