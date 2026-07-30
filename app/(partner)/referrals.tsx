import React from 'react';
import { View, Text, SafeAreaView, FlatList, TouchableOpacity, Share } from 'react-native';
import { Users, Share2, Copy, CheckCircle2, Clock } from 'lucide-react-native';

export default function PartnerReferrals() {
  const referralCode = 'PGSATHI-84A9';
  
  const referredUsers = [
    { id: '1', name: 'Rahul Sharma', date: '2 days ago', status: 'Joined', reward: '₹500' },
    { id: '2', name: 'Priya Patel', date: '5 days ago', status: 'Pending', reward: '₹500' },
    { id: '3', name: 'Amit Kumar', date: '1 week ago', status: 'Joined', reward: '₹500' },
  ];

  const handleShare = async () => {
    try {
      await Share.share({
        message: `Join PGSathi and find the perfect PG! Use my referral code: ${referralCode} to get a sign-up bonus. https://pgsathi.com/app`,
      });
    } catch (error) {
      console.log('Error sharing', error);
    }
  };

  const renderReferral = ({ item }: { item: any }) => (
    <View className="bg-white p-4 rounded-2xl mb-4 border border-neutral-100 shadow-sm flex-row items-center justify-between">
      <View className="flex-row items-center flex-1">
        <View className="w-12 h-12 rounded-xl bg-violet-50 flex items-center justify-center mr-4">
          <Users size={24} color="#7c3aed" />
        </View>
        <View className="flex-1 pr-4">
          <Text className="text-base font-bold text-neutral-900 mb-0.5">{item.name}</Text>
          <Text className="text-xs text-neutral-500 font-medium">{item.date}</Text>
        </View>
      </View>
      
      <View className="items-end">
        <View className={`flex-row items-center mb-1 ${item.status === 'Joined' ? 'text-green-600' : 'text-orange-500'}`}>
          {item.status === 'Joined' ? (
            <CheckCircle2 size={12} color="#16a34a" />
          ) : (
            <Clock size={12} color="#f97316" />
          )}
          <Text className={`text-xs font-bold ml-1 ${item.status === 'Joined' ? 'text-green-600' : 'text-orange-500'}`}>
            {item.status}
          </Text>
        </View>
        <Text className="text-sm font-black text-neutral-900">+{item.reward}</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView className="flex-1 bg-neutral-50">
      <View className="px-5 pt-8 pb-6 bg-white border-b border-neutral-200">
        <Text className="text-2xl font-black text-neutral-900 mb-1">Refer & Earn</Text>
        <Text className="text-sm text-neutral-500 leading-relaxed">
          Invite PG owners and tenants to PGSathi and earn rewards for every successful signup.
        </Text>
      </View>

      <FlatList
        data={referredUsers}
        keyExtractor={(item) => item.id}
        renderItem={renderReferral}
        contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View className="mb-8">
            <View className="bg-violet-600 rounded-3xl p-6 shadow-sm mb-6">
              <Text className="text-violet-100 font-medium mb-2 text-center">Your Referral Code</Text>
              <View className="bg-white/20 rounded-2xl py-3 px-4 flex-row items-center justify-center mb-4 border border-white/30">
                <Text className="text-white text-2xl font-black tracking-widest mr-3">{referralCode}</Text>
                <TouchableOpacity className="bg-white/20 p-2 rounded-lg">
                  <Copy size={18} color="#ffffff" />
                </TouchableOpacity>
              </View>
              
              <TouchableOpacity 
                onPress={handleShare}
                className="bg-white py-3.5 rounded-xl flex-row items-center justify-center"
              >
                <Share2 size={18} color="#7c3aed" className="mr-2" />
                <Text className="text-violet-700 font-bold text-base">Share Now</Text>
              </TouchableOpacity>
            </View>
            
            <Text className="text-lg font-black text-neutral-900">Your Referrals</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}
