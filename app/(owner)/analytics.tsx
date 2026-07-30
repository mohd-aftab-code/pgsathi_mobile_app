import { View, Text, SafeAreaView, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { ArrowLeft, TrendingUp, Users, Eye, Building2 } from 'lucide-react-native';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../src/services/api';

export default function Analytics() {
  const router = useRouter();

  const { data: analytics, isLoading, error } = useQuery({
    queryKey: ['owner-analytics'],
    queryFn: async () => {
      // Endpoint should return aggregated analytics
      // const response = await api.get('/owner/analytics');
      // return response.data.data;
      
      // Mock data for UI polish
      return {
        totalViews: 12450,
        activeLeads: 42,
        totalTenants: 156,
        occupancyRate: 85,
        monthlyRevenue: 1250000,
      };
    }
  });

  return (
    <SafeAreaView className="flex-1 bg-neutral-50">
      <View className="px-5 pt-6 pb-4 flex-row justify-between items-center border-b border-neutral-200 bg-white">
        <View className="flex-row items-center">
          <TouchableOpacity onPress={() => router.back()} className="mr-3">
            <ArrowLeft size={24} color="#171717" />
          </TouchableOpacity>
          <Text className="text-xl font-black text-neutral-900">Analytics</Text>
        </View>
      </View>

      {isLoading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#7c3aed" />
        </View>
      ) : error ? (
        <View className="flex-1 justify-center items-center px-6">
          <Text className="text-red-500 text-center font-bold">Failed to load analytics.</Text>
        </View>
      ) : (
        <ScrollView className="flex-1 px-5 pt-6" showsVerticalScrollIndicator={false}>
          
          <View className="bg-violet-600 p-6 rounded-3xl mb-6 shadow-sm">
            <Text className="text-violet-100 font-bold mb-1">Total Monthly Revenue</Text>
            <Text className="text-4xl font-black text-white mb-4">₹{analytics?.monthlyRevenue.toLocaleString()}</Text>
            
            <View className="flex-row items-center bg-violet-700/50 self-start px-3 py-1.5 rounded-full">
              <TrendingUp size={16} color="#c4b5fd" />
              <Text className="text-violet-100 font-bold text-xs ml-2">+12% from last month</Text>
            </View>
          </View>

          <Text className="text-lg font-black text-neutral-900 mb-4">Performance Metrics</Text>
          
          <View className="flex-row flex-wrap justify-between">
            <View className="bg-white w-[48%] p-4 rounded-3xl mb-4 border border-neutral-100 shadow-sm">
              <View className="w-10 h-10 rounded-full bg-blue-50 items-center justify-center mb-3">
                <Eye size={20} color="#2563eb" />
              </View>
              <Text className="text-2xl font-black text-neutral-900 mb-1">{analytics?.totalViews.toLocaleString()}</Text>
              <Text className="text-xs font-bold text-neutral-500 uppercase tracking-wider">Property Views</Text>
            </View>
            
            <View className="bg-white w-[48%] p-4 rounded-3xl mb-4 border border-neutral-100 shadow-sm">
              <View className="w-10 h-10 rounded-full bg-orange-50 items-center justify-center mb-3">
                <Users size={20} color="#ea580c" />
              </View>
              <Text className="text-2xl font-black text-neutral-900 mb-1">{analytics?.activeLeads}</Text>
              <Text className="text-xs font-bold text-neutral-500 uppercase tracking-wider">Active Leads</Text>
            </View>
            
            <View className="bg-white w-[48%] p-4 rounded-3xl mb-4 border border-neutral-100 shadow-sm">
              <View className="w-10 h-10 rounded-full bg-emerald-50 items-center justify-center mb-3">
                <Building2 size={20} color="#059669" />
              </View>
              <Text className="text-2xl font-black text-neutral-900 mb-1">{analytics?.occupancyRate}%</Text>
              <Text className="text-xs font-bold text-neutral-500 uppercase tracking-wider">Occupancy</Text>
            </View>

            <View className="bg-white w-[48%] p-4 rounded-3xl mb-4 border border-neutral-100 shadow-sm">
              <View className="w-10 h-10 rounded-full bg-indigo-50 items-center justify-center mb-3">
                <Users size={20} color="#4f46e5" />
              </View>
              <Text className="text-2xl font-black text-neutral-900 mb-1">{analytics?.totalTenants}</Text>
              <Text className="text-xs font-bold text-neutral-500 uppercase tracking-wider">Total Tenants</Text>
            </View>
          </View>
          
          <View className="h-10" />
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
