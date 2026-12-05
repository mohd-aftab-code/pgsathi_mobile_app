import React from 'react';
import { View, Text, FlatList, TouchableOpacity, ActivityIndicator, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MessageSquareWarning, Plus } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { fetchTenantComplaints } from '../../../src/services/listingService';
import { useAuthStore } from '../../../src/store/authStore';
import { ScreenHeader, StatusBadge, EmptyState } from '../../../src/components';
import { COLORS, SHADOWS } from '../../../src/theme/tokens';

export default function TenantComplaints() {
  const router = useRouter();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  const { data: complaints, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['tenant-complaints'],
    queryFn: fetchTenantComplaints,
    enabled: isAuthenticated,
  });

  const renderComplaint = ({ item }: { item: any }) => {
    return (
      <View className="bg-white rounded-2xl border border-neutral-200/80 p-4 mb-4" style={SHADOWS.card}>
        <View className="flex-row justify-between items-start mb-2">
          <View className="flex-1 mr-3">
            <View className="flex-row items-center gap-2 mb-1">
              <View className="bg-neutral-100 px-2 py-0.5 rounded">
                <Text className="text-[10px] font-bold text-neutral-600 uppercase">{item.category || 'OTHER'}</Text>
              </View>
              <Text className="text-xs text-neutral-400 font-medium">
                {new Date(item.createdAt).toLocaleDateString('en-IN')}
              </Text>
            </View>
            <Text className="font-bold text-neutral-900 text-base">{item.title}</Text>
            {item.listing?.title && (
              <Text className="text-xs text-neutral-500 mt-0.5">{item.listing.title}</Text>
            )}
          </View>
          <StatusBadge label={item.status || 'OPEN'} />
        </View>
        {item.description ? (
          <Text className="text-xs text-neutral-600 mt-1 leading-5">{item.description}</Text>
        ) : null}
      </View>
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top']}>
      <ScreenHeader
        title="Complaints"
        subtitle="Raise and track maintenance requests"
        showBack={false}
      />

      {!isAuthenticated ? (
        <View className="flex-1 justify-center px-5">
          <EmptyState
            icon={<MessageSquareWarning size={28} color={COLORS.primary[600]} />}
            title="Login Required"
            description="Please log in to raise or view maintenance complaints."
            actionLabel="Login"
            onAction={() => router.push('/(auth)/login')}
          />
        </View>
      ) : isLoading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color={COLORS.primary[600]} />
        </View>
      ) : (
        <View className="flex-1 px-5 pt-4">
          <FlatList
            data={complaints || []}
            keyExtractor={(item) => item.id.toString()}
            renderItem={renderComplaint}
            showsVerticalScrollIndicator={false}
            refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => { refetch(); }} />}
            contentContainerStyle={{ paddingBottom: 100 }}
            ListEmptyComponent={
              <EmptyState
                icon={<MessageSquareWarning size={28} color={COLORS.primary[600]} />}
                title="No Complaints Raised"
                description="Everything looking good! Tap + below if you need any maintenance help."
                actionLabel="Raise Issue"
                onAction={() => router.push('/(tenant)/add-complaint')}
              />
            }
          />
        </View>
      )}

      {isAuthenticated && (
        <View className="absolute bottom-6 right-5">
          <TouchableOpacity
            className="w-14 h-14 bg-primary-600 rounded-full items-center justify-center"
            style={SHADOWS.elevated}
            onPress={() => router.push('/(tenant)/add-complaint')}
          >
            <Plus size={24} color="#fff" />
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
}
