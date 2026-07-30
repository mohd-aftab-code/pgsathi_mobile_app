import React from 'react';
import { View, Text, SafeAreaView, TouchableOpacity, FlatList } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, Bell, MessageSquare, AlertCircle } from 'lucide-react-native';

export default function NotificationsScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();

  const mockNotifications = [
    { id: '1', title: 'New Complaint', message: 'Room 101 reported AC issue.', type: 'complaint', time: '1 hour ago', read: false },
    { id: '2', title: 'Payment Received', message: 'Amit Sharma paid ₹8,500 for October.', type: 'payment', time: '5 hours ago', read: false },
    { id: '3', title: 'Tenant Moving Out', message: 'Rahul has requested to vacate next month.', type: 'alert', time: '2 days ago', read: true },
  ];

  const getIcon = (type: string) => {
    switch (type) {
      case 'complaint': return <MessageSquare size={20} color="#3b82f6" />;
      case 'payment': return <Bell size={20} color="#16a34a" />;
      case 'alert': return <AlertCircle size={20} color="#ea580c" />;
      default: return <Bell size={20} color="#737373" />;
    }
  };

  const getIconBg = (type: string) => {
    switch (type) {
      case 'complaint': return 'bg-blue-50';
      case 'payment': return 'bg-green-50';
      case 'alert': return 'bg-orange-50';
      default: return 'bg-neutral-100';
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-neutral-50">
      <View className="px-5 pt-6 pb-4 flex-row items-center border-b border-neutral-200 bg-white">
        <TouchableOpacity onPress={() => router.back()} className="mr-3">
          <ArrowLeft size={24} color="#171717" />
        </TouchableOpacity>
        <View>
          <Text className="text-xl font-black text-neutral-900">Notifications</Text>
          <Text className="text-xs text-neutral-500 font-medium">Alerts for this PG</Text>
        </View>
      </View>
      
      <FlatList
        data={mockNotifications}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 16 }}
        renderItem={({ item }) => (
          <TouchableOpacity className={`p-4 mb-3 rounded-2xl flex-row items-start border ${item.read ? 'bg-white border-neutral-100' : 'bg-primary-50 border-primary-100'}`}>
            <View className={`w-12 h-12 rounded-full items-center justify-center mr-3 ${getIconBg(item.type)}`}>
              {getIcon(item.type)}
            </View>
            <View className="flex-1">
              <View className="flex-row justify-between items-start mb-1">
                <Text className={`font-bold text-base ${item.read ? 'text-neutral-900' : 'text-primary-900'}`}>{item.title}</Text>
                <Text className="text-[10px] font-medium text-neutral-500 mt-1">{item.time}</Text>
              </View>
              <Text className="text-sm text-neutral-600 leading-5">{item.message}</Text>
            </View>
          </TouchableOpacity>
        )}
      />
    </SafeAreaView>
  );
}
