import React from 'react';
import { View, Text, SafeAreaView, TouchableOpacity, ScrollView } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, TrendingUp, Users, Wallet, Calendar } from 'lucide-react-native';

export default function ReportsScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();

  return (
    <SafeAreaView className="flex-1 bg-neutral-50">
      <View className="px-5 pt-6 pb-4 flex-row items-center justify-between border-b border-neutral-200 bg-white">
        <View className="flex-row items-center">
          <TouchableOpacity onPress={() => router.back()} className="mr-3">
            <ArrowLeft size={24} color="#171717" />
          </TouchableOpacity>
          <View>
            <Text className="text-xl font-black text-neutral-900">Reports</Text>
            <Text className="text-xs text-neutral-500 font-medium">Financial & Occupancy Analytics</Text>
          </View>
        </View>
        <TouchableOpacity className="bg-neutral-100 px-3 py-1.5 rounded-lg flex-row items-center">
          <Calendar size={14} color="#52525b" />
          <Text className="text-xs font-bold text-neutral-700 ml-1">This Month</Text>
        </TouchableOpacity>
      </View>
      
      <ScrollView className="flex-1" contentContainerStyle={{ padding: 20 }}>
        
        <View className="flex-row flex-wrap justify-between mb-6">
          <View className="bg-white p-4 rounded-2xl w-[48%] mb-4 border border-neutral-100 shadow-sm">
            <View className="w-10 h-10 bg-green-50 rounded-full items-center justify-center mb-3">
              <Wallet size={20} color="#16a34a" />
            </View>
            <Text className="text-neutral-500 text-xs font-bold mb-1">Revenue</Text>
            <Text className="text-xl font-black text-neutral-900">₹1.2L</Text>
            <Text className="text-[10px] text-green-600 font-bold mt-1">↑ 12% vs last month</Text>
          </View>
          
          <View className="bg-white p-4 rounded-2xl w-[48%] mb-4 border border-neutral-100 shadow-sm">
            <View className="w-10 h-10 bg-blue-50 rounded-full items-center justify-center mb-3">
              <TrendingUp size={20} color="#3b82f6" />
            </View>
            <Text className="text-neutral-500 text-xs font-bold mb-1">Expenses</Text>
            <Text className="text-xl font-black text-neutral-900">₹45K</Text>
            <Text className="text-[10px] text-red-500 font-bold mt-1">↑ 5% vs last month</Text>
          </View>

          <View className="bg-white p-4 rounded-2xl w-full border border-neutral-100 shadow-sm">
            <View className="flex-row justify-between items-center mb-4">
              <View className="flex-row items-center">
                <View className="w-10 h-10 bg-purple-50 rounded-full items-center justify-center mr-3">
                  <Users size={20} color="#9333ea" />
                </View>
                <View>
                  <Text className="text-neutral-500 text-xs font-bold">Occupancy Rate</Text>
                  <Text className="text-xl font-black text-neutral-900">85%</Text>
                </View>
              </View>
              <Text className="text-xs text-neutral-500 font-bold">42/50 Beds</Text>
            </View>
            <View className="h-2 bg-neutral-100 rounded-full w-full overflow-hidden">
              <View className="h-full bg-purple-600 rounded-full" style={{ width: '85%' }} />
            </View>
          </View>
        </View>

        <Text className="text-lg font-black text-neutral-900 mb-4">Recent Transactions</Text>
        {[1, 2, 3].map((item) => (
          <View key={item} className="bg-white p-4 rounded-2xl mb-3 border border-neutral-100 shadow-sm flex-row items-center justify-between">
            <View>
              <Text className="font-bold text-neutral-900">Rent Payment</Text>
              <Text className="text-xs text-neutral-500">Amit Sharma • Room 101</Text>
            </View>
            <View className="items-end">
              <Text className="font-bold text-green-600">+₹8,500</Text>
              <Text className="text-[10px] text-neutral-400 mt-1">Today, 10:30 AM</Text>
            </View>
          </View>
        ))}

      </ScrollView>
    </SafeAreaView>
  );
}
