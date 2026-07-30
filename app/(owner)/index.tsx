import { View, Text, ScrollView, TouchableOpacity, SafeAreaView } from 'react-native';
import { useAuthStore } from '../../src/store/authStore';
import { TrendingUp, Users, Building2, Settings, LogOut, MessageSquare, ChevronRight } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { fetchOwnerAnalytics } from '../../src/services/listingService';
import { Skeleton } from '../../src/components/Skeleton';
import * as Haptics from 'expo-haptics';

export default function OwnerDashboard() {
  const { user, logout } = useAuthStore();
  const router = useRouter();

  const { data: analytics, isLoading } = useQuery({
    queryKey: ['owner-analytics'],
    queryFn: fetchOwnerAnalytics,
  });

  const handleLogout = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    await logout();
    router.replace('/(auth)/login');
  };

  const handleNavigate = (path: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push(path as any);
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="bg-indigo-700 px-6 pt-10 pb-16 rounded-b-[40px] shadow-sm">
          <View className="flex-row justify-between items-center mb-6">
            <View>
              <Text className="text-indigo-100 text-sm font-medium mb-1 tracking-wide">Welcome back,</Text>
              <Text className="text-white text-3xl font-black tracking-tight">{user?.name || 'Owner'}</Text>
            </View>
            <TouchableOpacity 
              onPress={handleLogout}
              activeOpacity={0.7}
              className="w-11 h-11 bg-indigo-600 rounded-full items-center justify-center border border-indigo-500 shadow-sm"
            >
              <LogOut size={20} color="#e0e7ff" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Stats Grid */}
        <View className="px-5 -mt-12">
          <View className="flex-row gap-4 mb-4">
            <View className="flex-1 bg-white p-5 rounded-2xl border border-gray-100 shadow-[0_8px_30px_rgb(0,0,0,0.06)]">
              <View className="w-12 h-12 bg-blue-50 rounded-full items-center justify-center mb-4">
                <Users size={22} color="#3b82f6" />
              </View>
              {isLoading ? (
                <Skeleton width={60} height={32} style={{ marginBottom: 4 }} />
              ) : (
                <Text className="text-3xl font-black text-gray-900 mb-1 tracking-tight">{analytics?.stats?.leads30 || 0}</Text>
              )}
              <Text className="text-xs font-bold text-gray-400 uppercase tracking-widest">Leads (30d)</Text>
            </View>

            <View className="flex-1 bg-white p-5 rounded-2xl border border-gray-100 shadow-[0_8px_30px_rgb(0,0,0,0.06)]">
              <View className="w-12 h-12 bg-purple-50 rounded-full items-center justify-center mb-4">
                <TrendingUp size={22} color="#a855f7" />
              </View>
              {isLoading ? (
                <Skeleton width={60} height={32} style={{ marginBottom: 4 }} />
              ) : (
                <Text className="text-3xl font-black text-gray-900 mb-1 tracking-tight">{analytics?.stats?.views || 0}</Text>
              )}
              <Text className="text-xs font-bold text-gray-400 uppercase tracking-widest">Total Views</Text>
            </View>
          </View>

          <View className="flex-row gap-4 mb-8">
            <View className="flex-1 bg-white p-5 rounded-2xl border border-gray-100 shadow-[0_8px_30px_rgb(0,0,0,0.06)]">
              <View className="w-12 h-12 bg-orange-50 rounded-full items-center justify-center mb-4">
                <Building2 size={22} color="#f97316" />
              </View>
              {isLoading ? (
                <Skeleton width={40} height={32} style={{ marginBottom: 4 }} />
              ) : (
                <Text className="text-3xl font-black text-gray-900 mb-1 tracking-tight">{analytics?.stats?.totalListings || 0}</Text>
              )}
              <Text className="text-xs font-bold text-gray-400 uppercase tracking-widest">Active PGs</Text>
            </View>
            
            <View className="flex-1 bg-white p-5 rounded-2xl border border-gray-100 shadow-[0_8px_30px_rgb(0,0,0,0.06)]">
              <View className="w-12 h-12 bg-emerald-50 rounded-full items-center justify-center mb-4">
                <TrendingUp size={22} color="#10b981" />
              </View>
              {isLoading ? (
                <Skeleton width={50} height={32} style={{ marginBottom: 4 }} />
              ) : (
                <Text className="text-3xl font-black text-gray-900 mb-1 tracking-tight">{analytics?.stats?.conversion || 0}%</Text>
              )}
              <Text className="text-xs font-bold text-gray-400 uppercase tracking-widest">Conversion</Text>
            </View>
          </View>

          {/* Quick Actions */}
          <Text className="text-lg font-extrabold text-gray-900 mb-4 px-1">Quick Actions</Text>
          <View className="bg-white rounded-3xl border border-gray-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden mb-10">
            <TouchableOpacity 
              className="flex-row items-center p-5 border-b border-gray-50 active:bg-gray-50"
              onPress={() => handleNavigate('/(owner)/listings')}
              activeOpacity={0.7}
            >
              <View className="w-12 h-12 bg-indigo-50 rounded-2xl items-center justify-center mr-4">
                <Building2 size={22} color="#4f46e5" />
              </View>
              <View className="flex-1">
                <Text className="text-base font-bold text-gray-900">Manage Properties</Text>
                <Text className="text-xs text-gray-500 mt-1">Edit PG details, rooms, and photos</Text>
              </View>
              <ChevronRight size={20} color="#cbd5e1" />
            </TouchableOpacity>

            <TouchableOpacity 
              className="flex-row items-center p-5 border-b border-gray-50 active:bg-gray-50"
              onPress={() => handleNavigate('/(owner)/leads')}
              activeOpacity={0.7}
            >
              <View className="w-12 h-12 bg-emerald-50 rounded-2xl items-center justify-center mr-4">
                <MessageSquare size={22} color="#10b981" />
              </View>
              <View className="flex-1">
                <Text className="text-base font-bold text-gray-900">View Leads</Text>
                <Text className="text-xs text-gray-500 mt-1">Check new inquiries and visits</Text>
              </View>
              <ChevronRight size={20} color="#cbd5e1" />
            </TouchableOpacity>

            <TouchableOpacity 
              className="flex-row items-center p-5 border-b border-gray-50 active:bg-gray-50"
              onPress={() => handleNavigate('/(owner)/complaints')}
              activeOpacity={0.7}
            >
              <View className="w-12 h-12 bg-orange-50 rounded-2xl items-center justify-center mr-4">
                <Settings size={22} color="#f97316" />
              </View>
              <View className="flex-1">
                <Text className="text-base font-bold text-gray-900">Complaints & Issues</Text>
                <Text className="text-xs text-gray-500 mt-1">Manage and resolve tenant complaints</Text>
              </View>
              <ChevronRight size={20} color="#cbd5e1" />
            </TouchableOpacity>

            <TouchableOpacity 
              className="flex-row items-center p-5 active:bg-gray-50"
              onPress={() => handleNavigate('/(owner)/profile')}
              activeOpacity={0.7}
            >
              <View className="w-12 h-12 bg-rose-50 rounded-2xl items-center justify-center mr-4">
                <Settings size={22} color="#f43f5e" />
              </View>
              <View className="flex-1">
                <Text className="text-base font-bold text-gray-900">Account Settings</Text>
                <Text className="text-xs text-gray-500 mt-1">Manage profile and subscription</Text>
              </View>
              <ChevronRight size={20} color="#cbd5e1" />
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
