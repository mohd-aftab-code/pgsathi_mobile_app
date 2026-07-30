import React from 'react';
import { View, Text, SafeAreaView, TouchableOpacity, FlatList, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { ArrowLeft, User, Phone, CheckCircle2, Clock } from 'lucide-react-native';

export default function PartnerOwnersScreen() {
  const router = useRouter();

  const mockOwners = [
    { id: '1', name: 'Rajesh Kumar', phone: '+91 9876543210', status: 'ONBOARDED', date: '12 Oct 2023', pgs: 2 },
    { id: '2', name: 'Amit Sharma', phone: '+91 8765432109', status: 'PENDING', date: '15 Oct 2023', pgs: 0 },
    { id: '3', name: 'Sneha Gupta', phone: '+91 7654321098', status: 'ONBOARDED', date: '20 Oct 2023', pgs: 1 },
  ];

  return (
    <SafeAreaView className="flex-1 bg-neutral-50">
      <View className="px-5 pt-6 pb-4 flex-row items-center border-b border-neutral-200 bg-white">
        <TouchableOpacity onPress={() => router.back()} className="mr-3">
          <ArrowLeft size={24} color="#171717" />
        </TouchableOpacity>
        <View>
          <Text className="text-xl font-black text-neutral-900">Referred Owners</Text>
          <Text className="text-xs text-neutral-500 font-medium">{mockOwners.length} owners onboarded</Text>
        </View>
      </View>
      
      <FlatList
        data={mockOwners}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 16 }}
        renderItem={({ item }) => (
          <View className="bg-white rounded-2xl p-4 mb-3 border border-neutral-100 shadow-sm flex-row items-center">
            <View className="w-12 h-12 bg-blue-50 rounded-full items-center justify-center mr-4 border border-blue-100">
              <User size={20} color="#3b82f6" />
            </View>
            <View className="flex-1">
              <Text className="font-bold text-neutral-900 text-base">{item.name}</Text>
              <View className="flex-row items-center mt-1">
                <Phone size={12} color="#737373" />
                <Text className="text-xs text-neutral-500 ml-1">{item.phone}</Text>
              </View>
              <Text className="text-[10px] text-neutral-400 mt-1">Referred on: {item.date}</Text>
            </View>
            <View className="items-end">
              <View className={`flex-row items-center px-2 py-1 rounded-md mb-2 ${item.status === 'ONBOARDED' ? 'bg-green-50' : 'bg-orange-50'}`}>
                {item.status === 'ONBOARDED' ? <CheckCircle2 size={12} color="#16a34a" /> : <Clock size={12} color="#ea580c" />}
                <Text className={`text-[10px] font-bold ml-1 ${item.status === 'ONBOARDED' ? 'text-green-700' : 'text-orange-700'}`}>
                  {item.status}
                </Text>
              </View>
              {item.status === 'ONBOARDED' && (
                <Text className="text-xs font-bold text-neutral-900">{item.pgs} PGs Listed</Text>
              )}
            </View>
          </View>
        )}
      />
    </SafeAreaView>
  );
}
