import React from 'react';
import { View, Text, TouchableOpacity, FlatList, ActivityIndicator, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Bell, CheckCheck } from 'lucide-react-native';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchPartnerNotifications, markPartnerNotificationsRead } from '../../src/services/partnerService';
import { formatDistanceToNow } from 'date-fns';
import { ScreenHeader, EmptyState } from '../../src/components';
import { COLORS, SHADOWS } from '../../src/theme/tokens';

export default function PartnerNotificationsScreen() {
  const queryClient = useQueryClient();

  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['partner-notifications'],
    queryFn: fetchPartnerNotifications,
  });

  const items = data?.items || [];

  const handleMarkAll = async () => {
    await markPartnerNotificationsRead();
    queryClient.invalidateQueries({ queryKey: ['partner-notifications'] });
  };

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top']}>
      <ScreenHeader
        title="Notifications"
        subtitle="Partner alerts & commission updates"
        rightSlot={
          items.some((i: any) => !i.isRead) ? (
            <TouchableOpacity onPress={handleMarkAll} className="bg-primary-50 border border-primary-200 px-3 py-1.5 rounded-lg flex-row items-center">
              <CheckCheck size={14} color={COLORS.primary[600]} />
              <Text className="text-xs font-bold text-primary-700 ml-1">Mark read</Text>
            </TouchableOpacity>
          ) : undefined
        }
      />

      {isLoading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color={COLORS.primary[600]} />
        </View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => item.id.toString()}
          refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => { refetch(); }} />}
          contentContainerStyle={{ padding: 16 }}
          ListEmptyComponent={
            <EmptyState
              icon={<Bell size={28} color={COLORS.primary[600]} />}
              title="No Partner Notifications"
              description="Commission approvals, payouts, and onboarding updates will appear here."
            />
          }
          renderItem={({ item }) => (
            <TouchableOpacity
              onPress={() => !item.isRead && markPartnerNotificationsRead(item.id).then(() => refetch())}
              className={`p-4 rounded-2xl mb-3 border ${item.isRead ? 'bg-white border-neutral-200/80' : 'border-primary-200 bg-primary-50/50'}`}
              style={SHADOWS.card}
            >
              <View className="flex-row justify-between items-start mb-1">
                <Text className="font-bold text-neutral-900 text-sm flex-1 pr-2">{item.title}</Text>
                <Text className="text-[10px] text-neutral-400">
                  {formatDistanceToNow(new Date(item.createdAt), { addSuffix: true })}
                </Text>
              </View>
              <Text className="text-xs text-neutral-600 leading-5">{item.message}</Text>
            </TouchableOpacity>
          )}
        />
      )}
    </SafeAreaView>
  );
}
