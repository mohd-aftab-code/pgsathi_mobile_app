import React from 'react';
import { View, Text, SafeAreaView, TouchableOpacity, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { ArrowLeft, IndianRupee, ArrowDownRight, ArrowUpRight, Clock } from 'lucide-react-native';

export default function PartnerEarningsScreen() {
  const router = useRouter();

  return (
    <SafeAreaView className="flex-1 bg-neutral-50">
      <View className="px-5 pt-6 pb-4 flex-row items-center border-b border-neutral-200 bg-white">
        <TouchableOpacity onPress={() => router.back()} className="mr-3">
          <ArrowLeft size={24} color="#171717" />
        </TouchableOpacity>
        <View>
          <Text className="text-xl font-black text-neutral-900">Earnings</Text>
          <Text className="text-xs text-neutral-500 font-medium">Track your commissions</Text>
        </View>
      </View>
      
      <ScrollView className="flex-1" contentContainerStyle={{ padding: 20 }}>
        
        <View className="bg-neutral-900 rounded-3xl p-6 mb-6 shadow-sm">
          <View className="flex-row justify-between items-start mb-6">
            <View>
              <Text className="text-neutral-400 font-bold mb-1">Total Earnings</Text>
              <Text className="text-3xl font-black text-white">₹45,500</Text>
            </View>
            <View className="bg-neutral-800 p-2 rounded-xl border border-neutral-700">
              <IndianRupee size={24} color="#22c55e" />
            </View>
          </View>
          
          <View className="flex-row items-center justify-between pt-4 border-t border-neutral-800">
            <View>
              <Text className="text-neutral-500 text-xs font-bold">Pending Payout</Text>
              <Text className="text-white font-bold mt-1">₹12,000</Text>
            </View>
            <View className="h-8 w-[1px] bg-neutral-800" />
            <View>
              <Text className="text-neutral-500 text-xs font-bold">Next Payout</Text>
              <Text className="text-white font-bold mt-1">05 Nov 2023</Text>
            </View>
          </View>
        </View>

        <Text className="text-lg font-black text-neutral-900 mb-4">Transaction History</Text>
        
        {[1, 2, 3].map((item, index) => (
          <View key={item} className="bg-white p-4 rounded-2xl mb-3 border border-neutral-100 shadow-sm flex-row items-center justify-between">
            <View className="flex-row items-center">
              <View className={`w-10 h-10 rounded-full items-center justify-center mr-3 ${index === 0 ? 'bg-orange-50' : 'bg-green-50'}`}>
                {index === 0 ? <Clock size={20} color="#ea580c" /> : <ArrowDownRight size={20} color="#16a34a" />}
              </View>
              <View>
                <Text className="font-bold text-neutral-900 text-base">Commission</Text>
                <Text className="text-xs text-neutral-500">Rajesh Kumar • Sunrise PG</Text>
              </View>
            </View>
            <View className="items-end">
              <Text className={`font-black ${index === 0 ? 'text-orange-600' : 'text-green-600'}`}>+₹2,500</Text>
              <Text className="text-[10px] text-neutral-400 mt-1">{index === 0 ? 'Pending' : 'Credited'}</Text>
            </View>
          </View>
        ))}

        <TouchableOpacity className="mt-4 border border-neutral-200 bg-white py-4 rounded-xl items-center">
          <Text className="font-bold text-neutral-900">Download Statement</Text>
        </TouchableOpacity>
        
      </ScrollView>
    </SafeAreaView>
  );
}
