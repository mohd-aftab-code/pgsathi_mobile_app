import { View, Text, SafeAreaView, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { ArrowLeft, CheckCircle2, Zap } from 'lucide-react-native';

export default function Subscription() {
  const router = useRouter();

  return (
    <SafeAreaView className="flex-1 bg-neutral-50">
      <View className="px-5 pt-6 pb-4 flex-row items-center border-b border-neutral-200 bg-white">
        <TouchableOpacity onPress={() => router.back()} className="mr-3">
          <ArrowLeft size={24} color="#171717" />
        </TouchableOpacity>
        <Text className="text-xl font-black text-neutral-900">Subscription</Text>
      </View>

      <ScrollView className="flex-1 px-5 pt-6" showsVerticalScrollIndicator={false}>
        
        <View className="bg-neutral-900 p-6 rounded-3xl mb-6 shadow-sm overflow-hidden">
          <View className="absolute -right-4 -top-4 opacity-10">
            <Zap size={120} color="#ffffff" />
          </View>
          
          <View className="bg-neutral-800 self-start px-3 py-1 rounded-full mb-4">
            <Text className="text-neutral-300 text-xs font-bold uppercase tracking-wider">Current Plan</Text>
          </View>
          
          <Text className="text-3xl font-black text-white mb-2">Pro Manager</Text>
          <Text className="text-neutral-400 font-medium mb-6">Billed annually at ₹12,000/year.</Text>
          
          <View className="flex-row items-center mb-2">
            <CheckCircle2 size={18} color="#22c55e" />
            <Text className="text-neutral-200 font-medium ml-2">Unlimited Listings</Text>
          </View>
          <View className="flex-row items-center mb-2">
            <CheckCircle2 size={18} color="#22c55e" />
            <Text className="text-neutral-200 font-medium ml-2">Advanced Analytics</Text>
          </View>
          <View className="flex-row items-center mb-6">
            <CheckCircle2 size={18} color="#22c55e" />
            <Text className="text-neutral-200 font-medium ml-2">Up to 5 Manager Accounts</Text>
          </View>
          
          <TouchableOpacity className="bg-white py-3 rounded-xl items-center">
            <Text className="text-neutral-900 font-bold">Manage Billing</Text>
          </TouchableOpacity>
        </View>

        <Text className="text-lg font-black text-neutral-900 mb-4">Billing History</Text>
        
        <View className="bg-white p-4 rounded-2xl mb-4 border border-neutral-100 shadow-sm flex-row justify-between items-center">
          <View>
            <Text className="text-base font-bold text-neutral-900">Annual Pro Plan</Text>
            <Text className="text-xs text-neutral-500 font-medium mt-1">Jan 01, 2026</Text>
          </View>
          <View className="items-end">
            <Text className="text-base font-black text-neutral-900">₹12,000</Text>
            <View className="bg-green-50 border border-green-200 px-2 py-0.5 rounded-md mt-1">
              <Text className="text-[10px] font-bold text-green-700 uppercase tracking-wider">Paid</Text>
            </View>
          </View>
        </View>
        
        <View className="h-10" />
      </ScrollView>
    </SafeAreaView>
  );
}
