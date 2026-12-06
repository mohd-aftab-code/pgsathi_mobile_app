import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, ActivityIndicator, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { MapPin, Calendar, Building2, CreditCard, Clock } from 'lucide-react-native';
import { fetchTenantBookings } from '../../src/services/listingService';
import { useAuthStore } from '../../src/store/authStore';
import { ScreenHeader, StatusBadge, EmptyState } from '../../src/components';
import { COLORS, SHADOWS } from '../../src/theme/tokens';

export default function TenantBookings() {
  const router = useRouter();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['tenant-bookings'],
    queryFn: fetchTenantBookings,
    enabled: isAuthenticated,
  });

  const stays = data?.stays || [];
  const visits = data?.visits || [];

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top']}>
      <ScreenHeader title="My Stays & Visits" subtitle="Active PG stays & visit history" />

      {!isAuthenticated ? (
        <View className="flex-1 justify-center px-5">
          <EmptyState
            icon={<Building2 size={28} color={COLORS.primary[600]} />}
            title="Login Required"
            description="Please log in to view your bookings and stays."
            actionLabel="Login"
            onAction={() => router.push('/(auth)/login')}
          />
        </View>
      ) : isLoading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color={COLORS.primary[600]} />
        </View>
      ) : (
        <ScrollView
          className="flex-1 px-5 pt-5"
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => { refetch(); }} />}
        >
          <Text className="text-base font-black text-neutral-900 mb-3">PG Stays ({stays.length})</Text>
          {stays.length === 0 ? (
            <View className="bg-white rounded-2xl p-6 mb-6 border border-neutral-200/80 items-center" style={SHADOWS.card}>
              <Text className="text-neutral-500 text-sm">No active or past PG stays linked to your account.</Text>
            </View>
          ) : (
            stays.map((booking: any) => (
              <View key={booking.id} className="bg-white border border-neutral-200/80 rounded-2xl p-5 mb-4" style={SHADOWS.card}>
                <View className="flex-row items-center gap-3 mb-3">
                  <StatusBadge label={booking.status || 'ACTIVE'} />
                  <View className="flex-row items-center gap-1">
                    <Calendar size={14} color={COLORS.neutral[500]} />
                    <Text className="text-xs text-neutral-500 font-medium">
                      Joined {new Date(booking.checkInDate).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}
                    </Text>
                  </View>
                </View>

                <Text className="text-lg font-bold text-neutral-900 mb-1">{booking.listing?.title}</Text>
                <View className="flex-row items-center gap-1.5 mb-4">
                  <MapPin size={14} color="#737373" />
                  <Text className="text-neutral-500 text-xs">
                    {booking.listing?.locality?.name || ''}, {booking.listing?.city?.name || ''}
                  </Text>
                </View>

                <View className="flex-row justify-between bg-neutral-50 p-3.5 rounded-xl border border-neutral-100 mb-4">
                  <View>
                    <Text className="text-xs text-neutral-500 mb-0.5">Room / Bed</Text>
                    <View className="flex-row items-center gap-1">
                      <Building2 size={14} color="#8b5cf6" />
                      <Text className="font-bold text-neutral-900 text-sm">
                        {booking.room?.name || '-'} / {booking.bed?.name || '-'}
                      </Text>
                    </View>
                  </View>
                  <View>
                    <Text className="text-xs text-neutral-500 mb-0.5">Monthly Rent</Text>
                    <View className="flex-row items-center gap-1">
                      <CreditCard size={14} color="#8b5cf6" />
                      <Text className="font-bold text-neutral-900 text-sm">₹{booking.monthlyRent}</Text>
                    </View>
                  </View>
                  <View>
                    <Text className="text-xs text-neutral-500 mb-0.5">Due Day</Text>
                    <View className="flex-row items-center gap-1">
                      <Clock size={14} color="#f97316" />
                      <Text className="font-bold text-neutral-900 text-sm">{booking.rentDueDay}th</Text>
                    </View>
                  </View>
                </View>

                <TouchableOpacity
                  className="bg-neutral-900 py-3 rounded-xl items-center"
                  onPress={() => router.push('/(tenant)/(tabs)/rent')}
                >
                  <Text className="text-white font-bold text-sm">View Receipts & Bills</Text>
                </TouchableOpacity>
              </View>
            ))
          )}

          <Text className="text-base font-black text-neutral-900 mb-3 mt-2">Scheduled Visits ({visits.length})</Text>
          {visits.length === 0 ? (
            <View className="bg-white rounded-2xl p-6 mb-10 border border-neutral-100 items-center">
              <Text className="text-neutral-500 text-sm">No visit bookings yet.</Text>
            </View>
          ) : (
            visits.map((v: any) => (
              <TouchableOpacity
                key={v.id}
                onPress={() => router.push(`/(tenant)/listing/${v.listingId}`)}
                className="bg-white border border-neutral-200 rounded-2xl p-4 mb-3 flex-row items-center justify-between"
              >
                <View className="flex-1 pr-3">
                  <Text className="font-bold text-neutral-900 text-base">{v.listing?.title}</Text>
                  <Text className="text-xs text-neutral-500 mt-1">
                    Visit Date: {new Date(v.visitDate).toLocaleDateString('en-IN')}
                  </Text>
                </View>
                <View className="bg-violet-50 px-3 py-1 rounded-lg">
                  <Text className="text-xs font-bold text-violet-700">{v.status}</Text>
                </View>
              </TouchableOpacity>
            ))
          )}
          <View className="h-8" />
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
