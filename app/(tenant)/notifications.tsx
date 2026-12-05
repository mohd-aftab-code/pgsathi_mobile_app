import React from 'react';
import { View, Text, TouchableOpacity, FlatList, ActivityIndicator, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Bell, Wallet, MessageSquare, AlertCircle, CheckCheck } from 'lucide-react-native';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchNotifications, markNotificationRead } from '../../src/services/listingService';
import { formatDistanceToNow } from 'date-fns';
import { ScreenHeader, EmptyState } from '../../src/components';
import { COLORS, SHADOWS } from '../../src/theme/tokens';

export default function TenantNotifications() {
  const queryClient = useQueryClient();

  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => fetchNotifications(40),
  });

  const items = data?.items || [];

  const handleMarkAllRead = async () => {
    await markNotificationRead();
    queryClient.invalidateQueries({ queryKey: ['notifications'] });
    queryClient.invalidateQueries({ queryKey: ['notifications-badge'] });
  };

  const handleMarkOne = async (id: number) => {
    await markNotificationRead(id);
    queryClient.invalidateQueries({ queryKey: ['notifications'] });
    queryClient.invalidateQueries({ queryKey: ['notifications-badge'] });
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'PAYMENT':
        return <Wallet size={20} color="#eab308" />;
      case 'COMPLAINT':
        return <MessageSquare size={20} color="#3b82f6" />;
      case 'LEAD':
      case 'VISIT':
        return <AlertCircle size={20} color="#ef4444" />;
      default:
        return <Bell size={20} color="#7c3aed" />;
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top']}>
      <ScreenHeader
        title="Notifications"
        subtitle="Rent, visit & update alerts"
        rightSlot={
          items.some((i: any) => !i.isRead) ? (
            <TouchableOpacity onPress={handleMarkAllRead} className="flex-row items-center bg-primary-50 border border-primary-200 px-3 py-1.5 rounded-lg">
              <CheckCheck size={14} color={COLORS.primary[600]} />
              <Text className="text-xs font-bold text-primary-700 ml-1">Mark all read</Text>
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
              title="No Notifications Yet"
              description="You'll receive alerts for rent bills, visit bookings, and PG notices here."
            />
          }
          renderItem={({ item }) => (
            <TouchableOpacity
              onPress={() => !item.isRead && handleMarkOne(item.id)}
              className={`p-4 mb-3 rounded-2xl flex-row items-start border ${
                item.isRead ? 'bg-white border-neutral-200/80' : 'bg-primary-50 border-primary-200'
              }`}
              style={SHADOWS.card}
            >
              <View className="w-11 h-11 rounded-full bg-white border border-neutral-100 items-center justify-center mr-3">
                {getIcon(item.type)}
              </View>
              <View className="flex-1">
                <View className="flex-row justify-between items-start mb-1">
                  <Text className="font-bold text-sm text-neutral-900 flex-1 pr-2">{item.title}</Text>
                  <Text className="text-[10px] font-medium text-neutral-500">
                    {formatDistanceToNow(new Date(item.createdAt), { addSuffix: true })}
                  </Text>
                </View>
                <Text className="text-xs text-neutral-600 leading-5">{item.message}</Text>
              </View>
            </TouchableOpacity>
          )}
        />
      )}
    </SafeAreaView>
  );
}
