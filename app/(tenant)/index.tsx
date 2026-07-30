import React, { useState } from 'react';
import { View, Text, TouchableOpacity, SafeAreaView, FlatList, ActivityIndicator, Image, TextInput } from 'react-native';
import { useAuthStore } from '../../src/store/authStore';
import { useRouter } from 'expo-router';
import { User, LogOut, MapPin, IndianRupee, Home, Bell, Calendar, ChevronRight, FileText, CheckCircle2, AlertCircle, Search, Filter, ShieldCheck, Heart } from 'lucide-react-native';
import { useQuery } from '@tanstack/react-query';
import { fetchListings, Listing } from '../../src/services/listingService';
import { Skeleton } from '../../src/components/Skeleton';
import { LinearGradient } from 'expo-linear-gradient';

export default function TenantDashboard() {
  const { user, logout } = useAuthStore();
  const router = useRouter();
  
  // Set to false to show the premium discovery UI for new users
  const isAssigned = false; 

  const { data: listings, isLoading, error } = useQuery({
    queryKey: ['listings'],
    queryFn: () => fetchListings(10),
  });

  const categories = [
    { id: '1', name: 'Boys PG', icon: '👨' },
    { id: '2', name: 'Girls PG', icon: '👩' },
    { id: '3', name: 'Co-living', icon: '👫' },
    { id: '4', name: 'Flats', icon: '🏢' },
  ];

  // Assigned Dashboard (When tenant lives in a PG)
  const renderAssignedDashboard = () => (
    <FlatList
      data={[]}
      keyExtractor={() => 'dummy'}
      renderItem={null}
      showsVerticalScrollIndicator={false}
      ListHeaderComponent={() => (
        <View className="pb-8">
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

              <View className="pt-4 border-t border-violet-500/30">
                <View className="flex-row items-center justify-between">
                  <View className="flex-row items-center gap-2">
                    <AlertCircle size={18} color="#fca5a5" />
                    <Text className="text-red-300 font-bold text-sm">Rent Due: ₹5000</Text>
                  </View>
                  <TouchableOpacity 
                    onPress={() => router.push('/(tenant)/rent')}
                    className="bg-white px-3 py-1.5 rounded-lg"
                  >
                    <Text className="text-violet-700 text-xs font-bold">View Bill</Text>
                  </TouchableOpacity>
                </View>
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
        </View>
      )}
    />
  );

  // Unassigned Dashboard (Discovery Mode)
  const renderDiscoveryHeader = () => (
    <View className="pb-2">
      {/* Premium Hero Section */}
      <View className="px-5 pt-2 pb-6">
        <View className="flex-row items-center justify-between mb-6">
          <View>
            <Text className="text-sm font-bold text-neutral-500 flex-row items-center">
              <MapPin size={14} color="#737373" className="mr-1" /> Bangalore
            </Text>
            <Text className="text-2xl font-black text-neutral-900 mt-1">Find your perfect stay</Text>
          </View>
          <View className="w-10 h-10 bg-neutral-100 rounded-full items-center justify-center">
            <Bell size={20} color="#171717" />
          </View>
        </View>

        <View className="flex-row items-center gap-3">
          <View className="flex-1 h-14 bg-white border border-neutral-200 rounded-2xl flex-row items-center px-4 shadow-sm">
            <Search size={20} color="#a3a3a3" />
            <TextInput
              placeholder="Search by area, PG name..."
              className="flex-1 ml-3 font-medium text-neutral-900"
              placeholderTextColor="#a3a3a3"
            />
          </View>
          <TouchableOpacity className="w-14 h-14 bg-violet-600 rounded-2xl items-center justify-center shadow-sm">
            <Filter size={20} color="#ffffff" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Categories */}
      <View className="pl-5 mb-8">
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={categories}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <TouchableOpacity className="bg-white border border-neutral-100 px-5 py-3 rounded-full mr-3 shadow-sm flex-row items-center">
              <Text className="mr-2 text-lg">{item.icon}</Text>
              <Text className="font-bold text-neutral-700">{item.name}</Text>
            </TouchableOpacity>
          )}
        />
      </View>

      {/* Trust Banner */}
      <View className="px-5 mb-8">
        <View className="bg-gradient-to-r from-violet-50 to-purple-50 p-4 rounded-2xl border border-violet-100 flex-row items-center justify-between">
          <View className="flex-1 pr-4">
            <View className="flex-row items-center mb-1">
              <ShieldCheck size={16} color="#6d28d9" className="mr-1" />
              <Text className="text-violet-700 font-bold text-xs uppercase tracking-wider">PGSathi Verified</Text>
            </View>
            <Text className="text-neutral-700 font-medium text-sm leading-5">Zero brokerage, transparent pricing, and 100% verified properties.</Text>
          </View>
        </View>
      </View>

      <View className="px-5 flex-row justify-between items-end mb-4">
        <Text className="text-xl font-black text-neutral-900">Featured Properties</Text>
        <TouchableOpacity>
          <Text className="text-violet-600 font-bold text-sm">See all</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView className="flex-1 bg-neutral-50 pt-8">
      {isAssigned ? (
        renderAssignedDashboard()
      ) : (
        <FlatList
          data={isLoading ? [1, 2, 3] : listings}
          keyExtractor={(item, index) => isLoading ? index.toString() : (item as Listing).id.toString()}
          ListHeaderComponent={renderDiscoveryHeader}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 100 }}
          renderItem={({ item }) => {
            if (isLoading) {
              return (
                <View className="mx-5 bg-white rounded-3xl mb-5 overflow-hidden border border-neutral-100 shadow-sm p-0">
                  <Skeleton height={220} borderRadius={0} />
                  <View className="p-4">
                    <Skeleton width="60%" height={24} style={{ marginBottom: 12 }} />
                    <Skeleton width="40%" height={16} />
                  </View>
                </View>
              );
            }
            
            const listing = item as Listing;
            const imageUrl = listing.photos && listing.photos.length > 0 
              ? listing.photos[0].url 
              : 'https://placehold.co/600x400/e2e8f0/64748b?text=No+Image';
            const location = `${listing.locality?.name || ''}, ${listing.city?.name || ''}`.replace(/^, /, '');
            
            return (
              <TouchableOpacity 
                className="mx-5 bg-white rounded-3xl mb-5 overflow-hidden shadow-sm"
                style={{ shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 2 }}
                onPress={() => router.push(`/(tenant)/listing/${listing.id}`)}
              >
                <View className="relative">
                  <Image source={{ uri: imageUrl }} className="w-full h-56 bg-neutral-200" resizeMode="cover" />
                  <TouchableOpacity className="absolute top-4 right-4 w-10 h-10 bg-white/30 rounded-full items-center justify-center backdrop-blur-md">
                    <Heart size={20} color="#fff" />
                  </TouchableOpacity>
                  <View className="absolute bottom-4 left-4 bg-white/90 px-3 py-1.5 rounded-lg">
                    <Text className="font-bold text-neutral-900 text-xs uppercase tracking-wider">Starts at ₹{listing.rent_price || '6000'}</Text>
                  </View>
                </View>
                <View className="p-5">
                  <View className="flex-row justify-between items-start mb-2">
                    <Text className="text-xl font-black text-neutral-900 flex-1 mr-2" numberOfLines={1}>{listing.title}</Text>
                    <View className="bg-green-50 px-2 py-1 rounded flex-row items-center">
                      <Text className="text-green-700 font-bold text-xs">★ 4.5</Text>
                    </View>
                  </View>
                  <View className="flex-row items-center mb-3">
                    <MapPin size={16} color="#737373" />
                    <Text className="text-sm font-medium text-neutral-500 ml-1 flex-1" numberOfLines={1}>{location || listing.address}</Text>
                  </View>
                  <View className="flex-row flex-wrap gap-2">
                    <View className="bg-neutral-100 px-3 py-1 rounded-full"><Text className="text-xs font-bold text-neutral-600">Free WiFi</Text></View>
                    <View className="bg-neutral-100 px-3 py-1 rounded-full"><Text className="text-xs font-bold text-neutral-600">AC Rooms</Text></View>
                    <View className="bg-neutral-100 px-3 py-1 rounded-full"><Text className="text-xs font-bold text-neutral-600">Food Included</Text></View>
                  </View>
                </View>
              </TouchableOpacity>
            );
          }}
        />
      )}
    </SafeAreaView>
  );
}
