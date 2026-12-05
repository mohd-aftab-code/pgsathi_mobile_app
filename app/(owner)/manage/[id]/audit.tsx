import React from 'react';
import { View, Text, TouchableOpacity, FlatList, ActivityIndicator, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ArrowLeft, History } from 'lucide-react-native';
import { useQuery } from '@tanstack/react-query';
import { fetchManageAudit } from '../../../../src/services/ownerService';

export default function AuditLogsScreen() {
  const router = useRouter();

  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['pg-audit'],
    queryFn: () => fetchManageAudit(1),
  });

  const logs = data?.data || [];

  return (
    <SafeAreaView edges={['top', 'bottom']} className="flex-1 bg-neutral-50">
      <View className="px-5 pt-6 pb-4 flex-row items-center border-b border-neutral-200 bg-white">
        <TouchableOpacity onPress={() => router.back()} className="mr-3">
          <ArrowLeft size={24} color="#171717" />
        </TouchableOpacity>
        <Text className="text-xl font-black text-neutral-900">Audit Logs</Text>
      </View>

      {isLoading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#475569" />
        </View>
      ) : (
        <FlatList
          data={logs}
          keyExtractor={(item) => item.id.toString()}
          refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => { refetch(); }} />}
          contentContainerStyle={{ padding: 20 }}
          ListEmptyComponent={
            <View className="bg-white p-8 rounded-3xl border border-neutral-100 items-center mt-8">
              <History size={28} color="#9ca3af" />
              <Text className="text-neutral-500 mt-3 font-medium">No audit logs recorded yet.</Text>
            </View>
          }
          renderItem={({ item }) => (
            <View className="bg-white p-4 rounded-2xl mb-3 border border-neutral-100 shadow-sm">
              <Text className="font-bold text-neutral-900 text-sm">{item.action}</Text>
              <Text className="text-xs text-neutral-500 mt-1">
                By {item.actor} {item.entity ? `• ${item.entity}` : ''} •{' '}
                {new Date(item.createdAt).toLocaleString('en-IN')}
              </Text>
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
}
