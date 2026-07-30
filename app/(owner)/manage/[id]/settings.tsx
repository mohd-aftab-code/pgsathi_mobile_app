import { View, Text, SafeAreaView, TouchableOpacity } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, Settings } from 'lucide-react-native';

export default function SettingsScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();

  return (
    <SafeAreaView className="flex-1 bg-neutral-50">
      <View className="px-5 pt-6 pb-4 flex-row items-center border-b border-neutral-200 bg-white">
        <TouchableOpacity onPress={() => router.back()} className="mr-3">
          <ArrowLeft size={24} color="#171717" />
        </TouchableOpacity>
        <View>
          <Text className="text-xl font-black text-neutral-900">Settings</Text>
          <Text className="text-xs text-neutral-500 font-medium">Configure PG rules</Text>
        </View>
      </View>
      
      <View className="flex-1 items-center justify-center p-5">
        <View className="w-16 h-16 bg-slate-100 rounded-full items-center justify-center mb-4">
          <Settings size={32} color="#475569" />
        </View>
        <Text className="text-lg font-bold text-neutral-900 mb-2">Coming Soon</Text>
        <Text className="text-sm text-neutral-500 text-center">
          You'll be able to manage GST, electricity charges, and PG-specific rules here.
        </Text>
      </View>
    </SafeAreaView>
  );
}
