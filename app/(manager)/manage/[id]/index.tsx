import { View, Text, SafeAreaView, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { 
  ArrowLeft, 
  BedDouble, 
  Users, 
  AlertTriangle, 
  TrendingUp, 
  Receipt,
  AlertCircle,
  Mail
} from 'lucide-react-native';
import { api } from '../../../../src/services/api';

export default function ManagerPgDashboard() {
  const { id } = useLocalSearchParams();
  const router = useRouter();

  const { data: pg, isLoading, error } = useQuery({
    queryKey: ['manager-pg-details', id],
    queryFn: async () => {
      const response = await api.get(`/manager/listings/${id}`);
      return response.data.data;
    },
    enabled: !!id,
  });

  const menuItems = [
    {
      title: 'Rooms & Beds',
      description: 'Manage inventory',
      icon: <BedDouble size={24} color="#7c3aed" />,
      route: `/(manager)/manage/${id}/rooms`,
      color: 'bg-violet-50',
    },
    {
      title: 'Tenants',
      description: 'View active tenants',
      icon: <Users size={24} color="#059669" />,
      route: `/(manager)/manage/${id}/tenants`,
      color: 'bg-emerald-50',
    },
    {
      title: 'Complaints',
      description: 'Resolve issues',
      icon: <AlertTriangle size={24} color="#dc2626" />,
      route: `/(manager)/manage/${id}/complaints`,
      color: 'bg-red-50',
    },
    {
      title: 'Payments',
      description: 'Track incoming payments',
      icon: <Receipt size={24} color="#2563eb" />,
      route: `/(manager)/manage/${id}/payments`,
      color: 'bg-blue-50',
    },
    {
      title: 'Expenses',
      description: 'Log daily PG expenses',
      icon: <TrendingUp size={24} color="#0891b2" />,
      route: `/(manager)/manage/${id}/expenses`,
      color: 'bg-cyan-50',
    },
    {
      title: 'Mess Menu',
      description: 'Manage weekly food menu',
      icon: <AlertCircle size={24} color="#ea580c" />,
      route: `/(manager)/manage/${id}/mess`,
      color: 'bg-orange-50',
    },
    {
      title: 'Announcements',
      description: 'Broadcast notices to tenants',
      icon: <AlertCircle size={24} color="#7c3aed" />,
      route: `/(manager)/manage/${id}/announcements`,
      color: 'bg-purple-50',
    },
    {
      title: 'Enquiries',
      description: 'Manage prospective tenants',
      icon: <Mail size={24} color="#db2777" />,
      route: `/(manager)/manage/${id}/enquiries`,
      color: 'bg-pink-50',
    }
  ];

  return (
    <SafeAreaView className="flex-1 bg-neutral-50">
      <View className="px-5 pt-6 pb-4 flex-row items-center border-b border-neutral-200 bg-white">
        <TouchableOpacity onPress={() => router.back()} className="mr-3">
          <ArrowLeft size={24} color="#171717" />
        </TouchableOpacity>
        <View className="flex-1">
          <Text className="text-xl font-black text-neutral-900" numberOfLines={1}>
            {pg?.name || 'Loading...'}
          </Text>
          <Text className="text-xs text-neutral-500 font-medium">Manager Dashboard</Text>
        </View>
      </View>

      {isLoading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#7c3aed" />
        </View>
      ) : error ? (
        <View className="flex-1 justify-center items-center px-6">
          <Text className="text-red-500 text-center font-bold">Failed to load property details.</Text>
        </View>
      ) : (
        <ScrollView className="flex-1 px-5 pt-6" showsVerticalScrollIndicator={false}>
          <Text className="text-lg font-black text-neutral-900 mb-4">Daily Operations</Text>
          
          <View className="flex-row flex-wrap justify-between">
            {menuItems.map((item, index) => (
              <TouchableOpacity
                key={index}
                className="bg-white w-[48%] p-4 rounded-3xl mb-4 border border-neutral-100 shadow-sm"
                onPress={() => router.push(item.route as any)}
              >
                <View className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-3 ${item.color}`}>
                  {item.icon}
                </View>
                <Text className="text-base font-black text-neutral-900 mb-1">{item.title}</Text>
                <Text className="text-xs font-medium text-neutral-500 leading-relaxed">
                  {item.description}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          
          <View className="h-10" />
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
