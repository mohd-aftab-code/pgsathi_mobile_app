import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, FlatList, ActivityIndicator, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Bell, Wallet, MessageSquare, AlertCircle, CheckCheck } from 'lucide-react-native';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchNotifications, markNotificationRead } from '../../src/services/listingService';
import { resolveNotificationRoute, syncAppBadgeCount } from '../../src/services/notificationService';
import { useAuthStore } from '../../src/store/authStore';
import { formatDistanceToNow } from 'date-fns';
import { ScreenHeader, EmptyState, PushNotificationBanner } from '../../src/components';
import { COLORS, SHADOWS } from '../../src/theme/tokens';

export default function OwnerNotificationsScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const user = useAuthStore((s) => s.user);
  const [filter, setFilter] = useState<'ALL' | 'UNREAD'>('ALL');

  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => fetchNotifications(50),
    enabled: isAuthenticated,
    refetchInterval: 30000,
  });

  const allItems = data?.items || [];
  const items = filter === 'UNREAD' ? allItems.filter((i: any) => !i.isRead) : allItems;

  useEffect(() => {
    if (typeof data?.unreadCount === 'number') {
      syncAppBadgeCount(data.unreadCount);
    }
  }, [data?.unreadCount]);

  const handleMarkAllRead = async () => {
    await markNotificationRead();
    syncAppBadgeCount(0);
    queryClient.invalidateQueries({ queryKey: ['notifications'] });
    queryClient.invalidateQueries({ queryKey: ['notifications-badge'] });
  };

  const handleNotificationPress = async (item: any) => {
    if (!item.isRead) {
      await markNotificationRead(item.id).catch(() => {});
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['notifications-badge'] });
    }
    const target = resolveNotificationRoute(user, item);
    if (target && !target.endsWith('/notifications')) {
      router.push(target as any);
    }
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'PAYMENT':
      case 'RENT_DUE':
        return <Wallet size={19} color={COLORS.warning} />;
      case 'COMPLAINT':
        return <MessageSquare size={19} color="#3b82f6" />;
      case 'LEAD':
      case 'VISIT':
        return <AlertCircle size={19} color={COLORS.error} />;
      default:
        return <Bell size={19} color={COLORS.primary[600]} />;
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top']}>
      <ScreenHeader
        title="Notifications"
        subtitle="Leads, rent payments & complaints"
        rightSlot={
          allItems.some((i: any) => !i.isRead) ? (
            <TouchableOpacity onPress={handleMarkAllRead} className="flex-row items-center bg-primary-50 border border-primary-200 px-3 py-1.5 rounded-lg">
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
          ListHeaderComponent={
            <View>
              <PushNotificationBanner />
              <View className="flex-row gap-2 mb-3">
                {(['ALL', 'UNREAD'] as const).map((tab) => (
                  <TouchableOpacity
                    key={tab}
                    onPress={() => setFilter(tab)}
                    className={`px-3.5 py-1.5 rounded-full border ${
                      filter === tab ? 'bg-primary-600 border-primary-600' : 'bg-white border-neutral-200'
                    }`}
                  >
                    <Text className={`text-xs font-bold ${filter === tab ? 'text-white' : 'text-neutral-600'}`}>
                      {tab === 'ALL' ? `All (${allItems.length})` : `Unread (${data?.unreadCount || 0})`}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          }
          ListEmptyComponent={
            <EmptyState
              icon={<Bell size={28} color={COLORS.primary[600]} />}
              title={filter === 'UNREAD' ? 'All Caught Up' : 'No Notifications Yet'}
              description="New enquiries, rent logs, and tenant complaint updates will show up here."
            />
          }
          renderItem={({ item }) => (
            <TouchableOpacity
              onPress={() => handleNotificationPress(item)}
              className={`p-4 mb-3 rounded-2xl flex-row items-start border ${
                item.isRead ? 'bg-white border-neutral-200/80' : 'bg-primary-50 border-primary-200'
              }`}
              style={SHADOWS.card}
            >
              <View className="w-10 h-10 rounded-full bg-white border border-neutral-200 items-center justify-center mr-3">
                {getIcon(item.type)}
              </View>
              <View className="flex-1">
                <View className="flex-row justify-between items-start mb-1">
                  <View className="flex-row items-center flex-1 pr-2">
                    {!item.isRead && <View className="w-2 h-2 rounded-full bg-primary-600 mr-1.5" />}
                    <Text className="font-bold text-sm text-neutral-900 flex-1">{item.title}</Text>
                  </View>
                  <Text className="text-[10px] font-medium text-neutral-500">
                    {formatDistanceToNow(new Date(item.createdAt), { addSuffix: true })}
                  </Text>
                </View>
                {item.message ? <Text className="text-xs text-neutral-600 leading-5">{item.message}</Text> : null}
              </View>
            </TouchableOpacity>
          )}
        />
      )}
    </SafeAreaView>
  );
}
