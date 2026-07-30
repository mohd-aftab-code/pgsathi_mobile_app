import React from 'react';
import { View, Text, SafeAreaView, TouchableOpacity, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { ArrowLeft, FileBarChart, Calendar, Target, Award, Users } from 'lucide-react-native';

export default function PartnerReportsScreen() {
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
            <Text className="text-xs text-neutral-500 font-medium">Performance insights</Text>
          </View>
        </View>
        <TouchableOpacity className="bg-neutral-100 px-3 py-1.5 rounded-lg flex-row items-center">
          <Calendar size={14} color="#52525b" />
          <Text className="text-xs font-bold text-neutral-700 ml-1">Overall</Text>
        </TouchableOpacity>
      </View>
      
      <ScrollView className="flex-1" contentContainerStyle={{ padding: 20 }}>
        
        <View className="flex-row flex-wrap justify-between mb-4">
          <View className="bg-white p-4 rounded-2xl w-[48%] mb-4 border border-neutral-100 shadow-sm">
            <View className="w-10 h-10 bg-indigo-50 rounded-full items-center justify-center mb-3">
              <Users size={20} color="#4f46e5" />
            </View>
            <Text className="text-neutral-500 text-xs font-bold mb-1">Conversion Rate</Text>
            <Text className="text-2xl font-black text-neutral-900">24%</Text>
            <Text className="text-[10px] text-green-600 font-bold mt-1">Good</Text>
          </View>
          
          <View className="bg-white p-4 rounded-2xl w-[48%] mb-4 border border-neutral-100 shadow-sm">
            <View className="w-10 h-10 bg-fuchsia-50 rounded-full items-center justify-center mb-3">
              <Target size={20} color="#c026d3" />
            </View>
            <Text className="text-neutral-500 text-xs font-bold mb-1">Total Referrals</Text>
            <Text className="text-2xl font-black text-neutral-900">125</Text>
            <Text className="text-[10px] text-neutral-400 font-bold mt-1">Lifetime</Text>
          </View>
        </View>

        <View className="bg-white rounded-2xl p-5 border border-neutral-100 shadow-sm mb-6">
          <View className="flex-row items-center mb-4">
            <Award size={24} color="#eab308" className="mr-2" />
            <Text className="font-black text-neutral-900 text-lg">Partner Tier: Gold</Text>
          </View>
          <Text className="text-sm text-neutral-600 leading-5 mb-4">
            You are earning an additional 2% bonus on all successful referrals this month!
          </Text>
          <View className="h-2 bg-neutral-100 rounded-full w-full overflow-hidden mb-2">
            <View className="h-full bg-yellow-500 rounded-full" style={{ width: '80%' }} />
          </View>
          <Text className="text-xs text-neutral-500 font-bold text-right">80/100 to Platinum</Text>
        </View>

        <Text className="text-lg font-black text-neutral-900 mb-4">Top Performing Areas</Text>
        {['Koramangala', 'HSR Layout', 'BTM Layout'].map((area, index) => (
          <View key={area} className="bg-white p-4 rounded-2xl mb-3 border border-neutral-100 flex-row items-center justify-between">
            <Text className="font-bold text-neutral-900">{index + 1}. {area}</Text>
            <Text className="font-bold text-primary-600">{15 - index * 3} Referrals</Text>
          </View>
        ))}

      </ScrollView>
    </SafeAreaView>
  );
}
