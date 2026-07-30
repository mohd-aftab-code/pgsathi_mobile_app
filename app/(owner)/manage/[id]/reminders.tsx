import { View, Text, SafeAreaView, TouchableOpacity } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, MessageSquare, AlertCircle } from 'lucide-react-native';

export default function RemindersScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();

  return (
    <SafeAreaView className="flex-1 bg-neutral-50">
      <View className="px-5 pt-6 pb-4 flex-row items-center border-b border-neutral-200 bg-white">
        <TouchableOpacity onPress={() => router.back()} className="mr-3">
          <ArrowLeft size={24} color="#171717" />
        </TouchableOpacity>
        <View>
          <Text className="text-xl font-black text-neutral-900">Reminders</Text>
          <Text className="text-xs text-neutral-500 font-medium">Send rent dues & alerts</Text>
        </View>
      </View>
      
      <View className="flex-1 items-center justify-center p-5">
        <View className="w-16 h-16 bg-emerald-100 rounded-full items-center justify-center mb-4">
          <MessageSquare size={32} color="#059669" />
        </View>
        <Text className="text-lg font-bold text-neutral-900 mb-2">Coming Soon</Text>
        <Text className="text-sm text-neutral-500 text-center">
          You'll soon be able to send WhatsApp and SMS reminders directly to your tenants from here.
        </Text>
      </View>
    </SafeAreaView>
  );
}
