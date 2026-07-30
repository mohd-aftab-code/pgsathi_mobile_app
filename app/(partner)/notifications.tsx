import React from 'react';
import { View, Text, SafeAreaView, TouchableOpacity, FlatList } from 'react-native';
import { useRouter } from 'expo-router';
import { ArrowLeft, Bell, DollarSign, UserPlus, Gift } from 'lucide-react-native';

export default function PartnerNotificationsScreen() {
  const router = useRouter();

  const mockNotifications = [
    { id: '1', title: 'Payout Processed', message: 'Your commission of ₹12,000 has been credited to your bank account.', type: 'payout', time: '2 hours ago', read: false },
    { id: '2', title: 'New Owner Onboarded', message: 'Vikram Singh has successfully listed their PG using your referral link.', type: 'referral', time: '1 day ago', read: false },
    { id: '3', title: 'Bonus Unlocked!', message: 'Congratulations! You reached Gold Tier and earned a 2% bonus.', type: 'bonus', time: '3 days ago', read: true },
  ];

  const getIcon = (type: string) => {
    switch (type) {
      case 'payout': return <DollarSign size={20} color="#16a34a" />;
      case 'referral': return <UserPlus size={20} color="#3b82f6" />;
      case 'bonus': return <Gift size={20} color="#eab308" />;
      default: return <Bell size={20} color="#737373" />;
    }
  };

  const getIconBg = (type: string) => {
    switch (type) {
      case 'payout': return 'bg-green-50';
      case 'referral': return 'bg-blue-50';
      case 'bonus': return 'bg-yellow-50';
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
          <Text className="text-xs text-neutral-500 font-medium">Payouts and updates</Text>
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
