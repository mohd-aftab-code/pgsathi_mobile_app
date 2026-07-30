import React, { useState } from 'react';
import { View, Text, SafeAreaView, TouchableOpacity, ScrollView, Switch } from 'react-native';
import { useRouter } from 'expo-router';
import { ArrowLeft, Building, Lock, Bell, ChevronRight, LogOut } from 'lucide-react-native';

export default function PartnerSettingsScreen() {
  const router = useRouter();
  const [notifications, setNotifications] = useState(true);

  return (
    <SafeAreaView className="flex-1 bg-neutral-50">
      <View className="px-5 pt-6 pb-4 flex-row items-center border-b border-neutral-200 bg-white">
        <TouchableOpacity onPress={() => router.back()} className="mr-3">
          <ArrowLeft size={24} color="#171717" />
        </TouchableOpacity>
        <View>
          <Text className="text-xl font-black text-neutral-900">Settings</Text>
          <Text className="text-xs text-neutral-500 font-medium">Bank and app preferences</Text>
        </View>
      </View>
      
      <ScrollView className="flex-1" contentContainerStyle={{ padding: 20 }}>
        
        <View className="mb-6">
          <Text className="text-sm font-bold text-neutral-500 mb-3 ml-2 uppercase tracking-wider">Account</Text>
          
          <TouchableOpacity className="bg-white rounded-t-2xl p-4 border border-neutral-200 border-b-0 flex-row items-center justify-between">
            <View className="flex-row items-center">
              <View className="w-10 h-10 bg-blue-50 rounded-full items-center justify-center mr-3">
                <Building size={20} color="#3b82f6" />
              </View>
              <View>
                <Text className="font-bold text-neutral-900 text-base">Bank Details</Text>
                <Text className="text-xs text-neutral-500">For commission payouts</Text>
              </View>
            </View>
            <ChevronRight size={20} color="#a3a3a3" />
          </TouchableOpacity>

          <TouchableOpacity className="bg-white rounded-b-2xl p-4 border border-neutral-200 flex-row items-center justify-between">
            <View className="flex-row items-center">
              <View className="w-10 h-10 bg-neutral-100 rounded-full items-center justify-center mr-3">
                <Lock size={20} color="#52525b" />
              </View>
              <View>
                <Text className="font-bold text-neutral-900 text-base">Change Password</Text>
                <Text className="text-xs text-neutral-500">Secure your account</Text>
              </View>
            </View>
            <ChevronRight size={20} color="#a3a3a3" />
          </TouchableOpacity>
        </View>

        <View className="mb-6">
          <Text className="text-sm font-bold text-neutral-500 mb-3 ml-2 uppercase tracking-wider">Preferences</Text>
          
          <View className="bg-white rounded-2xl p-4 border border-neutral-200 flex-row items-center justify-between">
            <View className="flex-row items-center">
              <View className="w-10 h-10 bg-purple-50 rounded-full items-center justify-center mr-3">
                <Bell size={20} color="#9333ea" />
              </View>
              <View>
                <Text className="font-bold text-neutral-900 text-base">Push Notifications</Text>
                <Text className="text-xs text-neutral-500">Alerts for payouts and referrals</Text>
              </View>
            </View>
            <Switch 
              value={notifications} 
              onValueChange={setNotifications}
              trackColor={{ false: '#e5e5e5', true: '#9333ea' }}
            />
          </View>
        </View>

        <TouchableOpacity 
          className="bg-red-50 rounded-2xl p-4 border border-red-100 flex-row items-center justify-center mt-4"
          onPress={() => router.replace('/(auth)/login')}
        >
          <LogOut size={20} color="#ef4444" className="mr-2" />
          <Text className="font-bold text-red-600 text-base">Log Out</Text>
        </TouchableOpacity>

      </ScrollView>
    </SafeAreaView>
  );
}
