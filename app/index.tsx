import { View, Text, TouchableOpacity, Image } from 'react-native';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { ArrowRight, Search } from 'lucide-react-native';

export default function Home() {
  const router = useRouter();

  const handleLoginPress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.push('/(auth)/login');
  };

  const handleExplorePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push('/(tenant)');
  };

  return (
    <View className="flex-1 items-center justify-center bg-white px-6">
      <Image 
        source={require('../assets/logo/logo.png')} 
        style={{ width: 180, height: 60, marginBottom: 16 }} 
        resizeMode="contain" 
      />
      <Text className="text-lg text-gray-500 mb-10 font-medium text-center tracking-wide">
        Manage your PG the simple way.
      </Text>

      <TouchableOpacity 
        className="bg-indigo-600 px-6 py-4 rounded-xl mb-4 w-full max-w-[280px] flex-row items-center justify-center shadow-sm active:bg-indigo-700"
        onPress={handleLoginPress}
        activeOpacity={0.8}
      >
        <Text className="text-white font-bold text-base mr-2">Login / Signup</Text>
        <ArrowRight size={18} color="#ffffff" />
      </TouchableOpacity>

      <TouchableOpacity 
        className="bg-white border border-gray-200 px-6 py-4 rounded-xl w-full max-w-[280px] flex-row items-center justify-center shadow-sm active:bg-gray-50"
        onPress={handleExplorePress}
        activeOpacity={0.8}
      >
        <Search size={18} color="#4f46e5" />
        <Text className="text-indigo-600 font-bold text-base ml-2">Explore PGs</Text>
      </TouchableOpacity>
    </View>
  );
}
