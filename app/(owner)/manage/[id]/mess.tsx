import { View, Text, SafeAreaView, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, UtensilsCrossed, Edit2 } from 'lucide-react-native';
import { api } from '../../../../src/services/api';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export default function MessMenu() {
  const { id } = useLocalSearchParams();
  const router = useRouter();

  const { data: menuItems, isLoading, error } = useQuery({
    queryKey: ['pg-mess-menu', id],
    queryFn: async () => {
      const response = await api.get(`/manage/mess?listingId=${id}`);
      return response.data.data; // Expected to be an array of PgMessMenu
    },
    enabled: !!id,
  });

  // Create a map to quickly look up menu by dayOfWeek (0 = Monday, etc. based on however DB stores it, let's assume 1 = Monday for simplicity or 0..6)
  const getMenuForDay = (dayIndex: number) => {
    // Assuming DB dayOfWeek is 1-7 for Mon-Sun or 0-6. Let's just find by index.
    return menuItems?.find((m: any) => m.dayOfWeek === dayIndex + 1);
  };

  return (
    <SafeAreaView className="flex-1 bg-neutral-50">
      <View className="px-5 pt-6 pb-4 flex-row justify-between items-center border-b border-neutral-200 bg-white">
        <View className="flex-row items-center">
          <TouchableOpacity onPress={() => router.back()} className="mr-3">
            <ArrowLeft size={24} color="#171717" />
          </TouchableOpacity>
          <Text className="text-xl font-black text-neutral-900">Mess Menu</Text>
        </View>
        <TouchableOpacity className="bg-orange-50 p-2 rounded-xl">
          <Edit2 size={20} color="#ea580c" />
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#ea580c" />
        </View>
      ) : error ? (
        <View className="flex-1 justify-center items-center px-6">
          <Text className="text-red-500 text-center font-bold">Failed to load mess menu.</Text>
        </View>
      ) : (
        <ScrollView className="flex-1 px-5 pt-6" showsVerticalScrollIndicator={false}>
          {DAYS.map((dayName, index) => {
            const menu = getMenuForDay(index);
            return (
              <View key={dayName} className="bg-white p-4 rounded-2xl mb-4 border border-neutral-100 shadow-sm">
                <View className="flex-row items-center mb-3">
                  <UtensilsCrossed size={16} color="#ea580c" />
                  <Text className="text-lg font-bold text-neutral-900 ml-2">{dayName}</Text>
                </View>
                
                <View className="bg-neutral-50 rounded-xl p-3 border border-neutral-100">
                  <View className="mb-2">
                    <Text className="text-xs font-bold text-neutral-500 uppercase">Breakfast</Text>
                    <Text className="text-sm font-medium text-neutral-900">{menu?.breakfast || 'Not set'}</Text>
                  </View>
                  <View className="mb-2">
                    <Text className="text-xs font-bold text-neutral-500 uppercase">Lunch</Text>
                    <Text className="text-sm font-medium text-neutral-900">{menu?.lunch || 'Not set'}</Text>
                  </View>
                  <View className="mb-2">
                    <Text className="text-xs font-bold text-neutral-500 uppercase">Snacks</Text>
                    <Text className="text-sm font-medium text-neutral-900">{menu?.snacks || 'Not set'}</Text>
                  </View>
                  <View>
                    <Text className="text-xs font-bold text-neutral-500 uppercase">Dinner</Text>
                    <Text className="text-sm font-medium text-neutral-900">{menu?.dinner || 'Not set'}</Text>
                  </View>
                </View>
              </View>
            );
          })}
          <View className="h-10" />
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
