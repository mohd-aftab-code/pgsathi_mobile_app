import { View, Text, SafeAreaView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { ArrowLeft, Users } from 'lucide-react-native';

export default function PartnerOwnersScreen() {
  const router = useRouter();

  return (
    <SafeAreaView className="flex-1 bg-neutral-50">
      <View className="px-5 pt-6 pb-4 flex-row items-center border-b border-neutral-200 bg-white">
        <TouchableOpacity onPress={() => router.back()} className="mr-3">
          <ArrowLeft size={24} color="#171717" />
        </TouchableOpacity>
        <View>
          <Text className="text-xl font-black text-neutral-900">Referred Owners</Text>
          <Text className="text-xs text-neutral-500 font-medium">View onboarded owners</Text>
        </View>
      </View>
      
      <View className="flex-1 items-center justify-center p-5">
        <View className="w-16 h-16 bg-blue-100 rounded-full items-center justify-center mb-4">
          <Users size={32} color="#2563eb" />
        </View>
        <Text className="text-lg font-bold text-neutral-900 mb-2">Coming Soon</Text>
        <Text className="text-sm text-neutral-500 text-center">
          A list of all PG owners you have referred will appear here along with their onboarding status.
        </Text>
      </View>
    </SafeAreaView>
  );
}
