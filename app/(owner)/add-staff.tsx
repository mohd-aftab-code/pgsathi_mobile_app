import React, { useState } from 'react';
import { View, Text, SafeAreaView, TouchableOpacity, TextInput, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { ArrowLeft, User, Phone, Mail, Building2, ShieldCheck } from 'lucide-react-native';
import { useRouter } from 'expo-router';

export default function AddStaffScreen() {
  const router = useRouter();
  
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('MANAGER'); // MANAGER, CARETAKER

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
            <Text className="text-xl font-black text-neutral-900">Add Staff</Text>
            <Text className="text-xs text-neutral-500 font-medium">Invite a manager or caretaker</Text>
          </View>
        </View>

        <ScrollView className="flex-1" contentContainerStyle={{ padding: 24 }}>
          
          <View className="items-center mb-8">
            <View className="w-20 h-20 bg-blue-50 rounded-full items-center justify-center mb-4 border border-blue-100">
              <ShieldCheck size={32} color="#3b82f6" />
            </View>
            <Text className="text-lg font-bold text-neutral-900 text-center">Give Team Access</Text>
            <Text className="text-sm text-neutral-500 text-center mt-1 px-4">
              They will receive an email/SMS with their login credentials to manage your PGs.
            </Text>
          </View>

          <View className="space-y-4 mb-6">
            <View>
              <Text className="text-sm font-bold text-neutral-700 mb-2">Staff Role</Text>
              <View className="flex-row gap-3">
                {['MANAGER', 'CARETAKER'].map((r) => (
                  <TouchableOpacity
                    key={r}
                    onPress={() => setRole(r)}
                    className={`flex-1 py-3 items-center rounded-xl border ${role === r ? 'bg-primary-50 border-primary-500' : 'bg-white border-neutral-200'}`}
                  >
                    <Text className={`font-bold text-sm ${role === r ? 'text-primary-700' : 'text-neutral-500'}`}>{r === 'MANAGER' ? 'Manager' : 'Caretaker'}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View>
              <Text className="text-sm font-bold text-neutral-700 mb-2">Full Name</Text>
              <View className="relative justify-center">
                <View className="absolute left-4 z-10"><User size={18} color="#a3a3a3" /></View>
                <TextInput
                  value={name}
                  onChangeText={setName}
                  className="w-full h-14 pl-12 pr-4 bg-white border border-neutral-200 rounded-xl text-sm font-medium text-neutral-900 focus:border-primary-500"
                  placeholder="e.g. Rahul Kumar"
                  placeholderTextColor="#a3a3a3"
                />
              </View>
            </View>

            <View>
              <Text className="text-sm font-bold text-neutral-700 mb-2">Phone Number</Text>
              <View className="relative justify-center">
                <View className="absolute left-4 z-10"><Phone size={18} color="#a3a3a3" /></View>
                <TextInput
                  keyboardType="numeric"
                  value={phone}
                  onChangeText={setPhone}
                  className="w-full h-14 pl-12 pr-4 bg-white border border-neutral-200 rounded-xl text-sm font-medium text-neutral-900 focus:border-primary-500"
                  placeholder="e.g. 9876543210"
                  placeholderTextColor="#a3a3a3"
                />
              </View>
            </View>

            <View>
              <Text className="text-sm font-bold text-neutral-700 mb-2">Email Address</Text>
              <View className="relative justify-center">
                <View className="absolute left-4 z-10"><Mail size={18} color="#a3a3a3" /></View>
                <TextInput
                  keyboardType="email-address"
                  autoCapitalize="none"
                  value={email}
                  onChangeText={setEmail}
                  className="w-full h-14 pl-12 pr-4 bg-white border border-neutral-200 rounded-xl text-sm font-medium text-neutral-900 focus:border-primary-500"
                  placeholder="e.g. rahul@example.com"
                  placeholderTextColor="#a3a3a3"
                />
              </View>
            </View>
          </View>

          <TouchableOpacity
            onPress={handleSubmit}
            className="w-full h-14 bg-neutral-900 rounded-xl items-center justify-center mt-4"
          >
            <Text className="text-white font-bold text-lg">Send Invite</Text>
          </TouchableOpacity>

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
