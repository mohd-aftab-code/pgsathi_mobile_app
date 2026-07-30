import { View, Text, TouchableOpacity, SafeAreaView, FlatList, ActivityIndicator, Image, ScrollView } from 'react-native';
import { useAuthStore } from '../../src/store/authStore';
import { useRouter } from 'expo-router';
import { User, LogOut, MapPin, IndianRupee, Home, Bell, Calendar, ChevronRight, FileText, CheckCircle2, AlertCircle } from 'lucide-react-native';
import { useQuery } from '@tanstack/react-query';
import { fetchListings, Listing } from '../../src/services/listingService';
import { Skeleton } from '../../src/components/Skeleton';
import { useState } from 'react';

export default function TenantDashboard() {
  const { user, logout } = useAuthStore();
  const router = useRouter();

  // For demonstration, we'll assume the tenant is assigned to a PG if they have an ID > 0.
  // In a real app, this would come from a /tenant/profile API.
  const isAssigned = true; 

  const { data: listings, isLoading, error } = useQuery({
    queryKey: ['listings'],
    queryFn: () => fetchListings(10),
  });

  const renderAssignedDashboard = () => (
    <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
      <View className="px-5 mb-6">
        <View className="bg-violet-600 rounded-3xl p-5 shadow-sm">
          <View className="flex-row items-center justify-between mb-4">
            <View>
              <Text className="text-violet-100 font-medium text-sm mb-1">Your Stay</Text>
              <Text className="text-white font-black text-xl">Sunshine PG</Text>
            </View>
            <View className="bg-white/20 p-2 rounded-xl">
              <Home size={24} color="#fff" />
            </View>
          </View>
          
          <View className="flex-row items-center gap-4 bg-black/10 rounded-2xl p-4 mb-4">
            <View className="flex-1">
              <Text className="text-violet-200 text-xs font-bold uppercase tracking-wider mb-1">Room</Text>
              <Text className="text-white font-bold text-lg">102</Text>
            </View>
            <View className="w-px h-8 bg-white/20" />
            <View className="flex-1">
              <Text className="text-violet-200 text-xs font-bold uppercase tracking-wider mb-1">Bed</Text>
              <Text className="text-white font-bold text-lg">B</Text>
            </View>
          </View>

          {/* Rent Status (Matches Web App) */}
          <View className="pt-4 border-t border-violet-500/30">
            {/* Can change this to 'PAID' or 'PARTIAL' to test */}
            {(() => {
              const rentStatus: string = 'PENDING'; 
              const rentDue = 5000;

              if (rentStatus === 'PAID') {
                return (
                  <View className="flex-row items-center gap-2">
                    <CheckCircle2 size={18} color="#86efac" />
                    <Text className="text-green-300 font-bold text-sm">This month's rent is fully paid ✓</Text>
                  </View>
                );
              } else if (rentStatus === 'PARTIAL') {
                return (
                  <View className="flex-row items-center justify-between">
                    <View className="flex-row items-center gap-2">
                      <AlertCircle size={18} color="#fcd34d" />
                      <Text className="text-amber-300 font-bold text-sm">Partial payment — ₹{rentDue} remaining</Text>
                    </View>
                  </View>
                );
              } else {
                return (
                  <View className="flex-row items-center justify-between">
                    <View className="flex-row items-center gap-2">
                      <AlertCircle size={18} color="#fca5a5" />
                      <Text className="text-red-300 font-bold text-sm">Rent Due: ₹{rentDue}</Text>
                    </View>
                    <TouchableOpacity 
                      onPress={() => router.push('/(tenant)/rent')}
                      className="bg-white px-3 py-1.5 rounded-lg"
                    >
                      <Text className="text-violet-700 text-xs font-bold">View Bill</Text>
                    </TouchableOpacity>
                  </View>
                );
              }
            })()}
          </View>
        </View>
      </View>

      <View className="px-5 mb-6">
        <View className="flex-row items-center justify-between mb-4">
          <Text className="text-lg font-black text-neutral-900">Quick Actions</Text>
        </View>
        <View className="flex-row gap-4">
          <TouchableOpacity 
            onPress={() => router.push('/(tenant)/rent')}
            className="flex-1 bg-white p-4 rounded-2xl items-center border border-neutral-100 shadow-sm"
          >
            <View className="w-12 h-12 rounded-full bg-blue-50 items-center justify-center mb-3">
              <IndianRupee size={24} color="#3b82f6" />
            </View>
            <Text className="font-bold text-neutral-800 text-center">Pay Rent</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            onPress={() => router.push('/(tenant)/complaints')}
            className="flex-1 bg-white p-4 rounded-2xl items-center border border-neutral-100 shadow-sm"
          >
            <View className="w-12 h-12 rounded-full bg-orange-50 items-center justify-center mb-3">
              <FileText size={24} color="#f97316" />
            </View>
            <Text className="font-bold text-neutral-800 text-center">Complaints</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View className="px-5 pb-8">
        <View className="flex-row items-center justify-between mb-4">
          <Text className="text-lg font-black text-neutral-900">Notice Board</Text>
          <TouchableOpacity>
            <Text className="text-violet-600 font-bold text-sm">View All</Text>
          </TouchableOpacity>
        </View>
        
        <View className="bg-white rounded-2xl border border-neutral-100 shadow-sm p-4">
          <View className="flex-row items-start gap-4 mb-4">
            <View className="w-10 h-10 rounded-full bg-green-50 items-center justify-center">
              <Bell size={20} color="#16a34a" />
            </View>
            <View className="flex-1">
              <Text className="font-bold text-neutral-900 text-base mb-1">Water Supply Maintenance</Text>
              <Text className="text-sm text-neutral-500 leading-5">Water supply will be affected tomorrow from 10 AM to 2 PM due to municipal maintenance.</Text>
              <Text className="text-xs text-neutral-400 mt-2 font-medium">2 hours ago • Manager</Text>
            </View>
          </View>
          
          <View className="h-px bg-neutral-100 mb-4" />
          
          <View className="flex-row items-start gap-4">
            <View className="w-10 h-10 rounded-full bg-blue-50 items-center justify-center">
              <Calendar size={20} color="#2563eb" />
            </View>
            <View className="flex-1">
              <Text className="font-bold text-neutral-900 text-base mb-1">Rent Due Reminder</Text>
              <Text className="text-sm text-neutral-500 leading-5">Please clear your pending rent for this month by the 5th to avoid late fees.</Text>
              <Text className="text-xs text-neutral-400 mt-2 font-medium">1 day ago • Auto-system</Text>
            </View>
          </View>
        </View>
      </View>
    </ScrollView>
  );

  const renderUnassignedDashboard = () => (
    <View className="flex-1 px-4 pt-2">
      <Text className="text-lg font-extrabold text-neutral-900 mb-4">Featured PGs</Text>

      {isLoading ? (
        <View>
          {[1, 2].map((key) => (
            <View key={key} className="bg-white rounded-2xl mb-4 overflow-hidden border border-neutral-100 shadow-sm p-0">
              <Skeleton height={192} borderRadius={0} />
              <View className="p-4">
                <View className="flex-row justify-between items-start mb-3">
                  <Skeleton width="60%" height={24} />
                  <Skeleton width={60} height={24} borderRadius={12} />
                </View>
                <Skeleton width="40%" height={16} style={{ marginBottom: 16 }} />
              </View>
            </View>
          ))}
        </View>
      ) : (
        <FlatList
          data={listings}
          keyExtractor={(item) => item.id.toString()}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 24 }}
          renderItem={({ item }) => {
            const imageUrl = item.photos && item.photos.length > 0 ? item.photos[0].url : 'https://placehold.co/600x400/e2e8f0/64748b?text=No+Image';
            const location = `${item.locality?.name || ''}, ${item.city?.name || ''}`.replace(/^, /, '');
            
            return (
              <TouchableOpacity 
                className="bg-white rounded-2xl mb-4 overflow-hidden border border-neutral-100 shadow-sm"
                onPress={() => router.push(`/(tenant)/listing/${item.id}`)}
              >
                <Image source={{ uri: imageUrl }} className="w-full h-48 bg-neutral-200" resizeMode="cover" />
                <View className="p-4">
                  <View className="flex-row justify-between items-start mb-2">
                    <Text className="text-lg font-bold text-neutral-900 flex-1 mr-2" numberOfLines={1}>{item.title}</Text>
                  </View>
                  <View className="flex-row items-center mb-3">
                    <MapPin size={14} color="#737373" />
                    <Text className="text-sm text-neutral-500 ml-1 flex-1" numberOfLines={1}>{location || item.address}</Text>
                  </View>
                </View>
              </TouchableOpacity>
            );
          }}
        />
      )}
    </View>
  );

  return (
    <SafeAreaView className="flex-1 bg-neutral-50">
      <View className="px-5 pt-6 pb-6 flex-row items-center">
        <View className="h-12 w-12 rounded-full bg-violet-100 items-center justify-center mr-3 border border-violet-200">
          <Text className="text-violet-700 font-bold text-lg">
            {(user?.name || 'T').charAt(0).toUpperCase()}
          </Text>
        </View>
        <View className="flex-1">
          <Text className="text-sm font-bold text-neutral-500 uppercase tracking-widest mb-0.5">
            Good Morning,
          </Text>
          <Text className="text-xl font-black text-neutral-900">
            {user?.name || user?.phone || 'Tenant'}
          </Text>
        </View>
      </View>

      {isAssigned ? renderAssignedDashboard() : renderUnassignedDashboard()}
    </SafeAreaView>
  );
}
