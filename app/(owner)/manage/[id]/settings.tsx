import React, { useState } from 'react';
import { View, Text, SafeAreaView, TouchableOpacity, ScrollView, TextInput, Switch } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, Settings, Info, Save } from 'lucide-react-native';

export default function SettingsScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();

  const [gstEnabled, setGstEnabled] = useState(false);
  const [electricityType, setElectricityType] = useState('FIXED'); // FIXED or METER
  const [electricityAmount, setElectricityAmount] = useState('500');

  return (
    <SafeAreaView className="flex-1 bg-neutral-50">
      <View className="px-5 pt-6 pb-4 flex-row items-center border-b border-neutral-200 bg-white">
        <TouchableOpacity onPress={() => router.back()} className="mr-3">
          <ArrowLeft size={24} color="#171717" />
        </TouchableOpacity>
        <View>
          <Text className="text-xl font-black text-neutral-900">Settings</Text>
          <Text className="text-xs text-neutral-500 font-medium">Configure PG rules and charges</Text>
        </View>
      </View>
      
      <ScrollView className="flex-1" contentContainerStyle={{ padding: 20 }}>
        
        <View className="mb-8">
          <Text className="text-lg font-black text-neutral-900 mb-4">Financial Settings</Text>
          
          <View className="bg-white rounded-2xl p-4 border border-neutral-200 mb-4 flex-row items-center justify-between shadow-sm">
            <View className="flex-1 mr-4">
              <Text className="font-bold text-neutral-900 text-base">Charge GST (18%)</Text>
              <Text className="text-xs text-neutral-500 mt-1">Automatically add GST to monthly rent bills.</Text>
            </View>
            <Switch 
              value={gstEnabled} 
              onValueChange={setGstEnabled}
              trackColor={{ false: '#e5e5e5', true: '#22c55e' }}
            />
          </View>

          <View className="bg-white rounded-2xl p-4 border border-neutral-200 shadow-sm">
            <Text className="font-bold text-neutral-900 text-base mb-3">Electricity Charges</Text>
            <View className="flex-row gap-3 mb-4">
              {['FIXED', 'METER'].map((type) => (
                <TouchableOpacity
                  key={type}
                  onPress={() => setElectricityType(type)}
                  className={`flex-1 py-2 items-center rounded-lg border ${electricityType === type ? 'bg-primary-50 border-primary-500' : 'bg-neutral-50 border-neutral-200'}`}
                >
                  <Text className={`font-bold text-sm ${electricityType === type ? 'text-primary-700' : 'text-neutral-600'}`}>{type === 'FIXED' ? 'Fixed / Month' : 'Per Unit (Meter)'}</Text>
                </TouchableOpacity>
              ))}
            </View>

            {electricityType === 'FIXED' && (
              <View>
                <Text className="text-xs font-bold text-neutral-500 mb-2">Fixed Monthly Charge (₹)</Text>
                <TextInput
                  keyboardType="numeric"
                  value={electricityAmount}
                  onChangeText={setElectricityAmount}
                  className="w-full h-12 px-4 bg-neutral-50 border border-neutral-200 rounded-xl text-sm font-bold text-neutral-900 focus:border-primary-500"
                />
              </View>
            )}
            {electricityType === 'METER' && (
              <View>
                <Text className="text-xs font-bold text-neutral-500 mb-2">Rate Per Unit (₹)</Text>
                <TextInput
                  keyboardType="numeric"
                  value={electricityAmount}
                  onChangeText={setElectricityAmount}
                  className="w-full h-12 px-4 bg-neutral-50 border border-neutral-200 rounded-xl text-sm font-bold text-neutral-900 focus:border-primary-500"
                  placeholder="e.g. 8.5"
                />
              </View>
            )}
          </View>
        </View>

        <View className="mb-6">
          <Text className="text-lg font-black text-neutral-900 mb-4">General Rules</Text>
          
          <View className="bg-white rounded-2xl p-4 border border-neutral-200 mb-4 shadow-sm">
            <Text className="font-bold text-neutral-900 text-base mb-2">Notice Period</Text>
            <TextInput
              className="w-full h-12 px-4 bg-neutral-50 border border-neutral-200 rounded-xl text-sm font-medium text-neutral-900 focus:border-primary-500"
              placeholder="e.g. 30 Days"
              defaultValue="30 Days"
            />
          </View>
          
          <View className="bg-blue-50 border border-blue-100 p-4 rounded-xl flex-row items-start">
            <Info size={20} color="#3b82f6" className="mr-2 mt-0.5" />
            <Text className="text-sm text-blue-800 flex-1 leading-5">
              These settings apply to all new tenants added to this PG. Existing tenants will retain their agreed-upon rules unless manually updated.
            </Text>
          </View>
        </View>
      </ScrollView>

      <View className="p-5 border-t border-neutral-200 bg-white">
        <TouchableOpacity
          className="w-full h-14 bg-neutral-900 rounded-xl items-center justify-center flex-row"
          onPress={() => {
            setTimeout(() => router.back(), 500);
          }}
        >
          <Save size={20} color="#ffffff" className="mr-2" />
          <Text className="text-white font-bold text-lg">Save Settings</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
