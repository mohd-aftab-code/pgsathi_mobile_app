import React from 'react';
import { View, Text, SafeAreaView, TouchableOpacity, FlatList } from 'react-native';
import { ArrowLeft, Bell, Wallet, MessageSquare, AlertCircle } from 'lucide-react-native';
import { useRouter } from 'expo-router';

export default function TenantNotifications() {
  const router = useRouter();

  const notifications = [
    {
      id: '1',
      title: 'Rent Reminder',
      message: 'Your rent of ₹8,500 is due on 5th October.',
      type: 'payment',
      time: '2 hours ago',
      read: false
    },
    {
      id: '2',
      title: 'Complaint Updated',
      message: 'Your complaint about AC cooling has been marked as resolved.',
      type: 'complaint',
      time: '1 day ago',
      read: true
    },
    {
      id: '3',
      title: 'Important Notice',
      message: 'Water supply will be affected tomorrow from 10 AM to 2 PM.',
      type: 'alert',
      time: '2 days ago',
      read: true
    }
  ];

  const getIcon = (type: string) => {
    switch (type) {
      case 'payment': return <Wallet size={20} color="#eab308" />;
      case 'complaint': return <MessageSquare size={20} color="#3b82f6" />;
      case 'alert': return <AlertCircle size={20} color="#ef4444" />;
      default: return <Bell size={20} color="#737373" />;
    }
  };

  const getIconBg = (type: string) => {
    switch (type) {
      case 'payment': return 'bg-yellow-50';
      case 'complaint': return 'bg-blue-50';
      case 'alert': return 'bg-red-50';
      default: return 'bg-neutral-100';
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-neutral-50">
      <View className="px-5 pt-6 pb-4 flex-row items-center border-b border-neutral-200 bg-white">
        <TouchableOpacity onPress={() => router.back()} className="mr-3">
          <ArrowLeft size={24} color="#171717" />
        </TouchableOpacity>
        <Text className="text-xl font-black text-neutral-900">Notifications</Text>
      </View>
      
      <FlatList
        data={notifications}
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
