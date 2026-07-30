import { View, Text, SafeAreaView, TouchableOpacity, TextInput, ScrollView, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import { useState } from 'react';
import { api } from '../../../../src/services/api';

export default function AddTenant() {
  const { id, roomId: initialRoomId, bedId: initialBedId } = useLocalSearchParams();
  const router = useRouter();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [roomId, setRoomId] = useState(initialRoomId as string || '');
  const [bedId, setBedId] = useState(initialBedId as string || '');
  const [monthlyRent, setMonthlyRent] = useState('');
  const [securityDeposit, setSecurityDeposit] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSave = async () => {
    if (!name || !phone || !roomId || !bedId || !monthlyRent) {
      Alert.alert('Error', 'Please fill all required fields');
      return;
    }

    setIsLoading(true);
    try {
      // Endpoint to add a tenant, usually /manage/tenants or similar
      await api.post(`/manage/tenants`, {
        listingId: parseInt(id as string),
        roomId: parseInt(roomId),
        bedId: parseInt(bedId),
        name,
        phone,
        email,
        monthlyRent: parseInt(monthlyRent),
        securityDeposit: parseInt(securityDeposit || '0'),
      });
      Alert.alert('Success', 'Tenant added successfully');
      router.back();
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Failed to add tenant');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="px-5 pt-6 pb-4 flex-row items-center border-b border-neutral-100">
        <TouchableOpacity onPress={() => router.back()} className="mr-3">
          <ArrowLeft size={24} color="#171717" />
        </TouchableOpacity>
        <Text className="text-xl font-black text-neutral-900">Add Tenant</Text>
      </View>

      <ScrollView className="flex-1 px-5 pt-6" showsVerticalScrollIndicator={false}>
        
        <View className="mb-6">
          <Text className="text-lg font-black text-neutral-900 mb-4">Personal Details</Text>
          
          <View className="mb-4">
            <Text className="text-sm font-bold text-neutral-700 mb-2">Full Name *</Text>
            <TextInput
              className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 text-neutral-900"
              placeholder="e.g. John Doe"
              value={name}
              onChangeText={setName}
            />
          </View>

          <View className="mb-4">
            <Text className="text-sm font-bold text-neutral-700 mb-2">Phone Number *</Text>
            <TextInput
              className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 text-neutral-900"
              placeholder="10-digit number"
              keyboardType="phone-pad"
              value={phone}
              onChangeText={setPhone}
            />
          </View>

          <View className="mb-4">
            <Text className="text-sm font-bold text-neutral-700 mb-2">Email Address</Text>
            <TextInput
              className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 text-neutral-900"
              placeholder="john@example.com"
              keyboardType="email-address"
              autoCapitalize="none"
              value={email}
              onChangeText={setEmail}
            />
          </View>
        </View>

        <View className="mb-6">
          <Text className="text-lg font-black text-neutral-900 mb-4">Room & Rent Details</Text>
          
          <View className="flex-row gap-4 mb-4">
            <View className="flex-1">
              <Text className="text-sm font-bold text-neutral-700 mb-2">Room ID *</Text>
              <TextInput
                className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 text-neutral-900"
                placeholder="Select Room"
                value={roomId}
                onChangeText={setRoomId}
                editable={!initialRoomId}
              />
            </View>
            <View className="flex-1">
              <Text className="text-sm font-bold text-neutral-700 mb-2">Bed ID *</Text>
              <TextInput
                className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 text-neutral-900"
                placeholder="Select Bed"
                value={bedId}
                onChangeText={setBedId}
                editable={!initialBedId}
              />
            </View>
          </View>

          <View className="flex-row gap-4 mb-4">
            <View className="flex-1">
              <Text className="text-sm font-bold text-neutral-700 mb-2">Monthly Rent (₹) *</Text>
              <TextInput
                className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 text-neutral-900"
                placeholder="0"
                keyboardType="numeric"
                value={monthlyRent}
                onChangeText={setMonthlyRent}
              />
            </View>
            <View className="flex-1">
              <Text className="text-sm font-bold text-neutral-700 mb-2">Security Deposit (₹)</Text>
              <TextInput
                className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 text-neutral-900"
                placeholder="0"
                keyboardType="numeric"
                value={securityDeposit}
                onChangeText={setSecurityDeposit}
              />
            </View>
          </View>
        </View>

        <View className="h-10" />
      </ScrollView>

      <View className="p-5 border-t border-neutral-100 bg-white">
        <TouchableOpacity 
          className={`px-6 py-4 rounded-xl items-center ${isLoading ? 'bg-neutral-400' : 'bg-violet-600'}`}
          onPress={handleSave}
          disabled={isLoading}
        >
          <Text className="text-white font-bold text-base">
            {isLoading ? 'Saving...' : 'Add Tenant'}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
