import React from 'react';
import { View, Text, TouchableOpacity, FlatList, ActivityIndicator, Linking, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { FileText, ExternalLink } from 'lucide-react-native';
import { fetchManageDocuments } from '../../../../src/services/ownerService';
import { ScreenHeader, EmptyState } from '../../../../src/components';
import { COLORS, SHADOWS } from '../../../../src/theme/tokens';

export default function Documents() {
  const { id } = useLocalSearchParams();

  const { data: documents, isLoading, error, refetch, isRefetching } = useQuery({
    queryKey: ['pg-documents', id],
    queryFn: () => fetchManageDocuments(id as string),
    enabled: !!id,
  });

  const renderDocument = ({ item }: { item: any }) => (
    <View
      className="bg-white p-4 rounded-2xl mb-4 border border-neutral-200/80 flex-row items-center justify-between"
      style={SHADOWS.card}
    >
      <View className="flex-row items-center flex-1">
        <View className="w-12 h-12 rounded-xl bg-amber-50 border border-amber-100 items-center justify-center mr-4">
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
        <TouchableOpacity className="bg-neutral-50 border border-neutral-200 p-2 rounded-xl" onPress={() => Linking.openURL(item.url)}>
          <ExternalLink size={18} color="#52525b" />
        </TouchableOpacity>
      ) : null}
    </View>
  );

  return (
    <SafeAreaView edges={['top', 'bottom']} className="flex-1 bg-canvas">
      <ScreenHeader title="Documents & KYC" subtitle="Resident ID proofs and rent agreements" />

      {isLoading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color={COLORS.primary[600]} />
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
            <EmptyState
              icon={<FileText size={28} color={COLORS.primary[600]} />}
              title="No Documents"
              description="Tenant agreements and KYC documents will appear here."
            />
          }
        />
      )}
    </SafeAreaView>
  );
}
