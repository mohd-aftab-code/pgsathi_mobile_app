import { View, Text, SafeAreaView, ScrollView, TouchableOpacity } from 'react-native';
import { useAuthStore } from '../../src/store/authStore';
import { Users, Wallet, Share2 } from 'lucide-react-native';

export default function PartnerDashboard() {
  const { user } = useAuthStore();

  return (
    <SafeAreaView className="flex-1 bg-neutral-50">
      <ScrollView className="flex-1">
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
      </ScrollView>
    </SafeAreaView>
  );
}
