import { View, Text, ScrollView, TouchableOpacity, SafeAreaView } from 'react-native';
import { useAuthStore } from '../../src/store/authStore';
import { TrendingUp, Users, Building2, UserPlus, FileText, Settings, LogOut, MessageSquare } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { fetchOwnerAnalytics } from '../../src/services/listingService';
import { Skeleton } from '../../src/components/Skeleton';

export default function OwnerDashboard() {
  const { user, logout } = useAuthStore();
  const router = useRouter();

  const { data: analytics, isLoading } = useQuery({
    queryKey: ['owner-analytics'],
    queryFn: fetchOwnerAnalytics,
  });

  const handleLogout = async () => {
    await logout();
    router.replace('/(auth)/login');
  };

  return (
    <SafeAreaView className="flex-1 bg-neutral-50">
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="bg-primary-900 px-5 pt-8 pb-16 rounded-b-[40px]">
          <View className="flex-row justify-between items-center mb-6">
            <View>
              <Text className="text-primary-100 text-sm font-medium mb-1">Welcome back,</Text>
              <Text className="text-white text-2xl font-black">{user?.name || 'Owner'}</Text>
            </View>
            <TouchableOpacity 
              onPress={handleLogout}
              className="w-10 h-10 bg-primary-800 rounded-full items-center justify-center border border-primary-700"
            >
              <LogOut size={18} color="#e9d5ff" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Stats Grid */}
        <View className="px-5 -mt-10">
          <View className="flex-row gap-4 mb-4">
            <View className="flex-1 bg-white p-4 rounded-2xl border border-neutral-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
              <View className="w-10 h-10 bg-blue-50 rounded-xl items-center justify-center mb-3">
                <Users size={20} color="#3b82f6" />
              </View>
              {isLoading ? (
                <Skeleton width={60} height={28} style={{ marginBottom: 4 }} />
              ) : (
                <Text className="text-2xl font-black text-neutral-900 mb-1">{analytics?.stats?.leads30 || 0}</Text>
              )}
              <Text className="text-xs font-bold text-neutral-500 uppercase tracking-wider">Leads (30d)</Text>
            </View>

            <View className="flex-1 bg-white p-4 rounded-2xl border border-neutral-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
              <View className="w-10 h-10 bg-purple-50 rounded-xl items-center justify-center mb-3">
                <TrendingUp size={20} color="#a855f7" />
              </View>
              {isLoading ? (
                <Skeleton width={60} height={28} style={{ marginBottom: 4 }} />
              ) : (
                <Text className="text-2xl font-black text-neutral-900 mb-1">{analytics?.stats?.views || 0}</Text>
              )}
              <Text className="text-xs font-bold text-neutral-500 uppercase tracking-wider">Total Views</Text>
            </View>
          </View>

          <View className="flex-row gap-4 mb-6">
            <View className="flex-1 bg-white p-4 rounded-2xl border border-neutral-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
              <View className="w-10 h-10 bg-orange-50 rounded-xl items-center justify-center mb-3">
                <Building2 size={20} color="#f97316" />
              </View>
              {isLoading ? (
                <Skeleton width={40} height={28} style={{ marginBottom: 4 }} />
              ) : (
                <Text className="text-2xl font-black text-neutral-900 mb-1">{analytics?.stats?.totalListings || 0}</Text>
              )}
              <Text className="text-xs font-bold text-neutral-500 uppercase tracking-wider">Active PGs</Text>
            </View>
            
            <View className="flex-1 bg-white p-4 rounded-2xl border border-neutral-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
              <View className="w-10 h-10 bg-green-50 rounded-xl items-center justify-center mb-3">
                <TrendingUp size={20} color="#22c55e" />
              </View>
              {isLoading ? (
                <Skeleton width={50} height={28} style={{ marginBottom: 4 }} />
              ) : (
                <Text className="text-2xl font-black text-neutral-900 mb-1">{analytics?.stats?.conversion || 0}%</Text>
              )}
              <Text className="text-xs font-bold text-neutral-500 uppercase tracking-wider">Conversion</Text>
            </View>
          </View>

          {/* Quick Actions */}
          <Text className="text-lg font-extrabold text-neutral-900 mb-4">Quick Actions</Text>
          <View className="bg-white rounded-2xl border border-neutral-100 shadow-sm overflow-hidden mb-8">
            <TouchableOpacity 
              className="flex-row items-center p-4 border-b border-neutral-100 active:bg-neutral-50"
              onPress={() => router.push('/(owner)/listings')}
            >
              <View className="w-10 h-10 bg-indigo-50 rounded-full items-center justify-center mr-4">
                <Building2 size={20} color="#4f46e5" />
              </View>
              <View className="flex-1">
                <Text className="text-base font-bold text-neutral-900">Manage Properties</Text>
                <Text className="text-xs text-neutral-500 mt-0.5">Edit PG details, rooms, and photos</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity 
              className="flex-row items-center p-4 border-b border-neutral-100 active:bg-neutral-50"
              onPress={() => router.push('/(owner)/leads')}
            >
              <View className="w-10 h-10 bg-emerald-50 rounded-full items-center justify-center mr-4">
                <MessageSquare size={20} color="#10b981" />
              </View>
              <View className="flex-1">
                <Text className="text-base font-bold text-neutral-900">View Leads</Text>
                <Text className="text-xs text-neutral-500 mt-0.5">Check new inquiries and visits</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity 
              className="flex-row items-center p-4 border-b border-neutral-100 active:bg-neutral-50"
              onPress={() => router.push('/(owner)/complaints')}
            >
              <View className="w-10 h-10 bg-orange-50 rounded-full items-center justify-center mr-4">
                <Settings size={20} color="#f97316" />
              </View>
              <View className="flex-1">
                <Text className="text-base font-bold text-neutral-900">Complaints & Issues</Text>
                <Text className="text-xs text-neutral-500 mt-0.5">Manage and resolve tenant complaints</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity 
              className="flex-row items-center p-4 active:bg-neutral-50"
              onPress={() => router.push('/(owner)/profile')}
            >
              <View className="w-10 h-10 bg-rose-50 rounded-full items-center justify-center mr-4">
                <Settings size={20} color="#f43f5e" />
              </View>
              <View className="flex-1">
                <Text className="text-base font-bold text-neutral-900">Account Settings</Text>
                <Text className="text-xs text-neutral-500 mt-0.5">Manage profile and subscription</Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
