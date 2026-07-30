import { View, Text, SafeAreaView, TouchableOpacity } from 'react-native';
import { useAuthStore } from '../../src/store/authStore';
import { useRouter } from 'expo-router';

export default function PartnerProfile() {
  const { user, logout } = useAuthStore();
  const router = useRouter();

  const handleLogout = async () => {
    await logout();
    router.replace('/');
  };

  return (
    <SafeAreaView className="flex-1 justify-center items-center p-6">
      <Text className="text-xl font-bold mb-8">Partner Profile</Text>
      <TouchableOpacity onPress={handleLogout} className="bg-red-50 px-8 py-3 rounded-xl">
        <Text className="text-red-600 font-bold">Logout</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}
