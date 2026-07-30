import React, { useState } from 'react';
import { View, Text, SafeAreaView, TouchableOpacity, TextInput, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { ArrowLeft, User, CalendarDays, IndianRupee, Zap, FileText } from 'lucide-react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';

export default function AddBillScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  
  const [tenant, setTenant] = useState('');
  const [month, setMonth] = useState('');
  const [rent, setRent] = useState('');
  const [electricity, setElectricity] = useState('');
  const [dueDate, setDueDate] = useState('');

  const handleSubmit = () => {
    // Submit form mock
    setTimeout(() => {
      router.back();
    }, 1000);
  };

  return (
    <SafeAreaView className="flex-1 bg-neutral-50">
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} className="flex-1">
        
        <View className="px-5 pt-6 pb-4 flex-row items-center border-b border-neutral-200 bg-white">
          <TouchableOpacity onPress={() => router.back()} className="mr-3">
            <ArrowLeft size={24} color="#171717" />
          </TouchableOpacity>
          <View>
            <Text className="text-xl font-black text-neutral-900">Generate Bill</Text>
            <Text className="text-xs text-neutral-500 font-medium">Create a manual rent bill</Text>
          </View>
        </View>

        <ScrollView className="flex-1" contentContainerStyle={{ padding: 24 }}>

          <View className="space-y-4 mb-6">
            <View>
              <Text className="text-sm font-bold text-neutral-700 mb-2">Select Tenant</Text>
              <View className="relative justify-center">
                <View className="absolute left-4 z-10"><User size={18} color="#a3a3a3" /></View>
                <TextInput
                  value={tenant}
                  onChangeText={setTenant}
                  className="w-full h-14 pl-12 pr-4 bg-white border border-neutral-200 rounded-xl text-sm font-medium text-neutral-900 focus:border-primary-500"
                  placeholder="Search tenant name..."
                  placeholderTextColor="#a3a3a3"
                />
              </View>
            </View>

            <View className="flex-row gap-4">
              <View className="flex-1">
                <Text className="text-sm font-bold text-neutral-700 mb-2">Billing Month</Text>
                <View className="relative justify-center">
                  <View className="absolute left-4 z-10"><CalendarDays size={18} color="#a3a3a3" /></View>
                  <TextInput
                    value={month}
                    onChangeText={setMonth}
                    className="w-full h-14 pl-12 pr-4 bg-white border border-neutral-200 rounded-xl text-sm font-medium text-neutral-900 focus:border-primary-500"
                    placeholder="e.g. Oct 2023"
                    placeholderTextColor="#a3a3a3"
                  />
                </View>
              </View>

              <View className="flex-1">
                <Text className="text-sm font-bold text-neutral-700 mb-2">Due Date</Text>
                <TextInput
                  value={dueDate}
                  onChangeText={setDueDate}
                  className="w-full h-14 px-4 bg-white border border-neutral-200 rounded-xl text-sm font-medium text-neutral-900 focus:border-primary-500"
                  placeholder="DD/MM/YYYY"
                  placeholderTextColor="#a3a3a3"
                />
              </View>
            </View>

            <View className="flex-row gap-4">
              <View className="flex-1">
                <Text className="text-sm font-bold text-neutral-700 mb-2">Rent Amount</Text>
                <View className="relative justify-center">
                  <View className="absolute left-4 z-10"><IndianRupee size={16} color="#a3a3a3" /></View>
                  <TextInput
                    keyboardType="numeric"
                    value={rent}
                    onChangeText={setRent}
                    className="w-full h-14 pl-11 pr-4 bg-white border border-neutral-200 rounded-xl text-sm font-medium text-neutral-900 focus:border-primary-500"
                    placeholder="8000"
                    placeholderTextColor="#a3a3a3"
                  />
                </View>
              </View>

              <View className="flex-1">
                <Text className="text-sm font-bold text-neutral-700 mb-2">Electricity</Text>
                <View className="relative justify-center">
                  <View className="absolute left-4 z-10"><Zap size={16} color="#a3a3a3" /></View>
                  <TextInput
                    keyboardType="numeric"
                    value={electricity}
                    onChangeText={setElectricity}
                    className="w-full h-14 pl-11 pr-4 bg-white border border-neutral-200 rounded-xl text-sm font-medium text-neutral-900 focus:border-primary-500"
                    placeholder="500"
                    placeholderTextColor="#a3a3a3"
                  />
                </View>
              </View>
            </View>
            
            <View className="bg-neutral-100 p-4 rounded-xl mt-2 flex-row justify-between items-center border border-neutral-200">
                <View className="flex-row items-center">
                    <FileText size={20} color="#52525b" className="mr-2" />
                    <Text className="font-bold text-neutral-700 text-base">Total Bill Amount</Text>
                </View>
                <Text className="font-black text-primary-700 text-lg">
                    ₹{(parseFloat(rent || '0') + parseFloat(electricity || '0')).toLocaleString()}
                </Text>
            </View>

          </View>

          <TouchableOpacity
            onPress={handleSubmit}
            className="w-full h-14 bg-green-600 rounded-xl items-center justify-center mt-4"
          >
            <Text className="text-white font-bold text-lg">Generate & Send</Text>
          </TouchableOpacity>

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
