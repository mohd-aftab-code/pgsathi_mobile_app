import { View, Text, TouchableOpacity, Image } from 'react-native';
import { useRouter } from 'expo-router';

export default function Home() {
  const router = useRouter();

  return (
    <View className="flex-1 items-center justify-center bg-neutral-50">
      <Image 
        source={require('../assets/logo/logo.png')} 
        style={{ width: 160, height: 50, marginBottom: 12 }} 
        resizeMode="contain" 
      />
      <Text className="text-lg text-neutral-500 mb-8 font-medium">Manage your PG the simple way.</Text>

      <TouchableOpacity 
        className="bg-primary-600 px-8 py-3 rounded-xl mb-4 w-64 items-center"
        onPress={() => router.push('/(auth)/login')}
      >
        <Text className="text-white font-semibold text-lg">Login / Signup</Text>
      </TouchableOpacity>

      <TouchableOpacity 
        className="bg-white border-2 border-primary-600 px-8 py-3 rounded-xl w-64 items-center"
        onPress={() => router.push('/(tenant)')}
      >
        <Text className="text-primary-600 font-semibold text-lg">Explore PGs</Text>
      </TouchableOpacity>
    </View>
  );
}
