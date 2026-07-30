import { View, Text, SafeAreaView, FlatList, TouchableOpacity } from 'react-native';
import { IndianRupee, ArrowDownRight, CheckCircle2 } from 'lucide-react-native';

export default function TenantRent() {
  const transactions = [
    { id: '1', date: '5 May 2026', amount: 5000, type: 'Rent', status: 'Paid' },
    { id: '2', date: '5 Apr 2026', amount: 5000, type: 'Rent', status: 'Paid' },
    { id: '3', date: '5 Mar 2026', amount: 5000, type: 'Rent', status: 'Paid' },
    { id: '4', date: '1 Mar 2026', amount: 2000, type: 'Security Deposit', status: 'Paid' },
  ];

  const pendingAmount = 5000;
  const dueDate = '5 Jun 2026';

  const renderTransaction = ({ item }: { item: any }) => (
    <View className="flex-row items-center justify-between py-4 border-b border-neutral-100">
      <View className="flex-row items-center gap-3">
        <View className="w-10 h-10 rounded-full bg-green-50 items-center justify-center">
          <ArrowDownRight size={20} color="#16a34a" />
        </View>
        <View>
          <Text className="font-bold text-neutral-900 text-base">{item.type}</Text>
          <Text className="text-xs text-neutral-500 mt-0.5">{item.date}</Text>
        </View>
      </View>
      <View className="items-end">
        <Text className="font-bold text-neutral-900 text-base">₹{item.amount}</Text>
        <View className="flex-row items-center mt-1">
          <CheckCircle2 size={12} color="#16a34a" />
          <Text className="text-xs text-green-600 font-bold ml-1">{item.status}</Text>
        </View>
      </View>
    </View>
  );

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="px-5 pt-6 pb-2">
        <Text className="text-2xl font-black text-neutral-900 mb-1">Rent & Payments</Text>
        <Text className="text-sm text-neutral-500 mb-6">Manage your monthly rent and view history.</Text>
      </View>

      <View className="px-5 mb-8">
        <View className="bg-neutral-900 rounded-3xl p-6 shadow-sm">
          <Text className="text-neutral-400 font-medium text-sm mb-1">Due Amount</Text>
          <View className="flex-row items-end gap-1 mb-6">
            <Text className="text-white font-black text-4xl">₹{pendingAmount}</Text>
            <Text className="text-neutral-400 font-medium text-sm mb-1.5">/ {dueDate}</Text>
          </View>

          <TouchableOpacity className="bg-white py-3 rounded-xl items-center flex-row justify-center gap-2">
            <IndianRupee size={18} color="#171717" />
            <Text className="text-neutral-900 font-bold text-base">Pay Now</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View className="flex-1 px-5">
        <Text className="text-lg font-black text-neutral-900 mb-4">Payment History</Text>
        <FlatList
          data={transactions}
          keyExtractor={(item) => item.id}
          renderItem={renderTransaction}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 24 }}
        />
      </View>
    </SafeAreaView>
  );
}
