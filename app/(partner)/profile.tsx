import React from 'react';
import { View, Text, SafeAreaView, TouchableOpacity, ScrollView, TextInput } from 'react-native';
import { useRouter } from 'expo-router';
import { ArrowLeft, User, Phone, Mail, MapPin, CheckCircle2 } from 'lucide-react-native';

export default function PartnerProfileScreen() {
  const router = useRouter();

  return (
    <SafeAreaView className="flex-1 bg-neutral-50">
      <View className="px-5 pt-6 pb-4 flex-row items-center border-b border-neutral-200 bg-white">
        <TouchableOpacity onPress={() => router.back()} className="mr-3">
          <ArrowLeft size={24} color="#171717" />
        </TouchableOpacity>
        <View>
          <Text className="text-xl font-black text-neutral-900">My Profile</Text>
          <Text className="text-xs text-neutral-500 font-medium">Manage your personal details</Text>
        </View>
      </View>
      
      <ScrollView className="flex-1" contentContainerStyle={{ padding: 20 }}>
        
        <View className="items-center mb-6">
          <View className="w-24 h-24 bg-neutral-200 rounded-full items-center justify-center mb-4 border-4 border-white shadow-sm overflow-hidden">
            <User size={40} color="#a3a3a3" />
          </View>
          <View className="flex-row items-center">
            <Text className="text-xl font-black text-neutral-900 mr-2">Arun Partner</Text>
            <CheckCircle2 size={16} color="#16a34a" />
          </View>
          <Text className="text-sm text-neutral-500 mt-1">Partner ID: PRT-88990</Text>
        </View>

        <View className="space-y-4">
          <View>
            <Text className="text-sm font-bold text-neutral-700 mb-2">Full Name</Text>
            <View className="relative justify-center">
              <View className="absolute left-4 z-10"><User size={18} color="#a3a3a3" /></View>
              <TextInput
                className="w-full h-14 pl-12 pr-4 bg-white border border-neutral-200 rounded-xl text-sm font-medium text-neutral-900"
                defaultValue="Arun Partner"
                editable={false}
              />
            </View>
          </View>

          <View>
            <Text className="text-sm font-bold text-neutral-700 mb-2">Phone Number</Text>
            <View className="relative justify-center">
              <View className="absolute left-4 z-10"><Phone size={18} color="#a3a3a3" /></View>
              <TextInput
                className="w-full h-14 pl-12 pr-4 bg-white border border-neutral-200 rounded-xl text-sm font-medium text-neutral-900"
                defaultValue="+91 8888888888"
                editable={false}
              />
            </View>
          </View>

          <View>
            <Text className="text-sm font-bold text-neutral-700 mb-2">Email Address</Text>
            <View className="relative justify-center">
              <View className="absolute left-4 z-10"><Mail size={18} color="#a3a3a3" /></View>
              <TextInput
                className="w-full h-14 pl-12 pr-4 bg-white border border-neutral-200 rounded-xl text-sm font-medium text-neutral-900"
                defaultValue="arun.partner@example.com"
                editable={false}
              />
            </View>
          </View>
          
          <View>
            <Text className="text-sm font-bold text-neutral-700 mb-2">Primary Operating City</Text>
            <View className="relative justify-center">
              <View className="absolute left-4 z-10"><MapPin size={18} color="#a3a3a3" /></View>
              <TextInput
                className="w-full h-14 pl-12 pr-4 bg-white border border-neutral-200 rounded-xl text-sm font-medium text-neutral-900"
                defaultValue="Bangalore"
                editable={false}
              />
            </View>
          </View>
        </View>

        <TouchableOpacity className="w-full h-14 bg-neutral-900 rounded-xl items-center justify-center mt-8">
          <Text className="text-white font-bold text-lg">Edit Profile</Text>
        </TouchableOpacity>

      </ScrollView>
    </SafeAreaView>
  );
}
