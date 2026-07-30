import React from 'react';
import { View, Text, SafeAreaView, TouchableOpacity, FlatList } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, BellRing, CheckCircle2, Send } from 'lucide-react-native';

export default function RemindersScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();

  const mockReminders = [
    { id: '1', type: 'Rent Due', tenant: 'Amit Sharma', date: 'Today', status: 'SENT' },
    { id: '2', type: 'Rent Overdue', tenant: 'Rahul Kumar', date: 'Yesterday', status: 'SENT' },
    { id: '3', type: 'Rent Due', tenant: 'Vikas Singh', date: 'Tomorrow', status: 'SCHEDULED' },
  ];

  return (
    <SafeAreaView className="flex-1 bg-neutral-50">
      <View className="px-5 pt-6 pb-4 flex-row items-center justify-between border-b border-neutral-200 bg-white">
        <View className="flex-row items-center">
          <TouchableOpacity onPress={() => router.back()} className="mr-3">
            <ArrowLeft size={24} color="#171717" />
          </TouchableOpacity>
          <View>
            <Text className="text-xl font-black text-neutral-900">Reminders</Text>
            <Text className="text-xs text-neutral-500 font-medium">Automated rent notices</Text>
          </View>
        </View>
        <TouchableOpacity className="bg-primary-50 px-3 py-1.5 rounded-lg flex-row items-center">
          <Send size={14} color="#6d28d9" />
          <Text className="text-xs font-bold text-primary-700 ml-1">Send Now</Text>
        </TouchableOpacity>
      </View>
      
      <FlatList
        data={mockReminders}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 16 }}
        ListHeaderComponent={() => (
          <View className="bg-white p-4 rounded-2xl mb-4 border border-neutral-200 shadow-sm flex-row items-start">
            <BellRing size={20} color="#3b82f6" className="mr-3 mt-0.5" />
            <Text className="text-sm text-neutral-600 flex-1 leading-5">
              Rent reminders are automatically sent via SMS and WhatsApp 2 days before the due date.
            </Text>
          </View>
        )}
        renderItem={({ item }) => (
          <View className="bg-white p-4 rounded-2xl mb-3 border border-neutral-100 shadow-sm flex-row items-center justify-between">
            <View>
              <Text className="font-bold text-neutral-900 text-base">{item.tenant}</Text>
              <Text className="text-xs text-neutral-500">{item.type} • {item.date}</Text>
            </View>
            <View className={`px-2 py-1 rounded-md flex-row items-center border ${
              item.status === 'SENT' ? 'bg-green-50 border-green-200' : 'bg-blue-50 border-blue-200'
            }`}>
              {item.status === 'SENT' && <CheckCircle2 size={12} color="#16a34a" className="mr-1" />}
              <Text className={`text-[10px] font-bold ${
                item.status === 'SENT' ? 'text-green-700' : 'text-blue-700'
              }`}>{item.status}</Text>
            </View>
          </View>
        )}
      />
    </SafeAreaView>
  );
}
