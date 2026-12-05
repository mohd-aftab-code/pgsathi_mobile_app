import React from 'react';
import { View, Text, FlatList, ActivityIndicator, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { History } from 'lucide-react-native';
import { useQuery } from '@tanstack/react-query';
import { fetchManageAudit } from '../../../../src/services/ownerService';
import { ScreenHeader, EmptyState } from '../../../../src/components';
import { COLORS, SHADOWS } from '../../../../src/theme/tokens';

export default function AuditLogsScreen() {
  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['pg-audit'],
    queryFn: () => fetchManageAudit(1),
  });

  const logs = data?.data || [];

  return (
    <SafeAreaView edges={['top', 'bottom']} className="flex-1 bg-canvas">
      <ScreenHeader title="Audit Logs" subtitle="Property activity & staff trail" />

      {isLoading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color={COLORS.primary[600]} />
        </View>
      ) : (
        <FlatList
          data={logs}
          keyExtractor={(item) => item.id.toString()}
          refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => { refetch(); }} />}
          contentContainerStyle={{ padding: 20, paddingBottom: 32 }}
          ListEmptyComponent={
            <EmptyState
              icon={<History size={28} color={COLORS.primary[600]} />}
              title="No Audit Logs"
              description="Important property, billing, and tenant events will appear here."
            />
          }
          renderItem={({ item }) => (
            <View className="bg-white p-4 rounded-2xl mb-3 border border-neutral-200/80" style={SHADOWS.card}>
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
