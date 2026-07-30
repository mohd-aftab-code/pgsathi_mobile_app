import { View, Text, SafeAreaView, ScrollView, TouchableOpacity } from 'react-native';
import { useAuthStore } from '../../src/store/authStore';
import { Users, Wallet, Share2, Building2, BarChart3, Bell, Settings, User } from 'lucide-react-native';
import { useRouter } from 'expo-router';

export default function PartnerDashboard() {
  const { user } = useAuthStore();
  const router = useRouter();

  const menuItems = [
    {
      title: 'Referred Owners',
      description: 'View onboarded owners',
      icon: <Users size={24} color="#2563eb" />,
      route: '/(partner)/owners',
      color: 'bg-blue-50',
    },
    {
      title: 'Referred PGs',
      description: 'View listed PGs',
      icon: <Building2 size={24} color="#7c3aed" />,
      route: '/(partner)/pgs',
      color: 'bg-purple-50',
    },
    {
      title: 'Earnings',
      description: 'Payouts & history',
      icon: <Wallet size={24} color="#16a34a" />,
      route: '/(partner)/earnings',
      color: 'bg-green-50',
    },
    {
      title: 'Reports',
      description: 'Analytics & performance',
      icon: <BarChart3 size={24} color="#0284c7" />,
      route: '/(partner)/reports',
      color: 'bg-sky-50',
    },
    {
      title: 'Notifications',
      description: 'Partner alerts',
      icon: <Bell size={24} color="#e11d48" />,
      route: '/(partner)/notifications',
      color: 'bg-rose-50',
    },
    {
      title: 'Profile',
      description: 'Manage personal info',
      icon: <User size={24} color="#ea580c" />,
      route: '/(partner)/profile',
      color: 'bg-orange-50',
    },
    {
      title: 'Settings',
      description: 'Bank details & pref',
      icon: <Settings size={24} color="#475569" />,
      route: '/(partner)/settings',
      color: 'bg-slate-50',
    },
  ];

  return (
    <SafeAreaView className="flex-1 bg-neutral-50">
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        <View className="bg-primary-600 px-6 pt-12 pb-8 rounded-b-[32px]">
          <Text className="text-white/80 text-sm font-medium mb-1">Welcome Partner,</Text>
          <Text className="text-white text-2xl font-bold">{user?.name || 'Partner'}!</Text>
        </View>

        <View className="px-6 -mt-6">
          <View className="bg-white rounded-2xl p-4 shadow-sm border border-neutral-100 flex-row justify-between mb-6">
            <View className="items-center flex-1">
              <View className="w-12 h-12 rounded-full bg-blue-50 items-center justify-center mb-2">
                <Users size={20} color="#3b82f6" />
              </View>
              <Text className="text-lg font-bold text-neutral-900">12</Text>
              <Text className="text-xs text-neutral-500 font-medium mt-0.5">Total Referrals</Text>
            </View>
            <View className="items-center flex-1">
              <View className="w-12 h-12 rounded-full bg-purple-50 items-center justify-center mb-2">
                <Wallet size={20} color="#8b5cf6" />
              </View>
              <Text className="text-lg font-bold text-neutral-900">₹8k</Text>
              <Text className="text-xs text-neutral-500 font-medium mt-0.5">Earnings</Text>
            </View>
          </View>
          
          <TouchableOpacity className="bg-primary-50 p-4 rounded-xl flex-row justify-between items-center border border-primary-100">
            <View>
              <Text className="text-primary-600 font-bold mb-1">Share your link</Text>
              <Text className="text-xs text-neutral-500">Get ₹500 per successful referral</Text>
            </View>
            <Share2 size={24} color="#7c3aed" />
          </TouchableOpacity>
        </View>

        <View className="px-6 mt-6 mb-8">
          <Text className="text-lg font-black text-neutral-900 mb-4">Quick Actions</Text>
          <View className="flex-row flex-wrap justify-between">
            {menuItems.map((item, index) => (
              <TouchableOpacity
                key={index}
                className="w-[48%] bg-white rounded-2xl p-4 mb-4 border border-neutral-100 shadow-sm"
                onPress={() => router.push(item.route as any)}
              >
                <View className={`w-12 h-12 rounded-full ${item.color} flex items-center justify-center mb-3`}>
                  {item.icon}
                </View>
                <Text className="font-bold text-neutral-900 mb-1">{item.title}</Text>
                <Text className="text-xs text-neutral-500 leading-tight">{item.description}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
