import { View, Text, SafeAreaView, TouchableOpacity, ScrollView, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { ArrowLeft, MapPin, Heart, IndianRupee } from 'lucide-react-native';

export default function TenantSavedPGs() {
  const router = useRouter();

  // Mock saved PGs list
  const savedPGs = [
    {
      id: '1',
      title: 'Sunshine PG',
      locality: 'Hinjewadi',
      city: 'Pune',
      priceMin: 5000,
      genderAllowed: 'BOYS',
      image: 'https://placehold.co/600x400/e2e8f0/64748b?text=Sunshine+PG'
    },
    {
      id: '2',
      title: 'Comfort Stay',
      locality: 'Koramangala',
      city: 'Bangalore',
      priceMin: 6500,
      genderAllowed: 'GIRLS',
      image: 'https://placehold.co/600x400/e2e8f0/64748b?text=Comfort+Stay'
    }
  ];

  return (
    <SafeAreaView className="flex-1 bg-neutral-50">
      <View className="px-5 pt-6 pb-4 flex-row items-center border-b border-neutral-200 bg-white">
        <TouchableOpacity onPress={() => router.back()} className="mr-3">
          <ArrowLeft size={24} color="#171717" />
        </TouchableOpacity>
        <Text className="text-xl font-black text-neutral-900 flex-1">Saved PGs</Text>
      </View>

      <ScrollView className="flex-1 px-4 pt-6" showsVerticalScrollIndicator={false}>
        {savedPGs.length === 0 ? (
          <View className="py-10 items-center">
            <Heart size={48} color="#e5e5e5" />
            <Text className="text-neutral-500 mt-4 text-center font-medium">You haven't saved any PGs yet.</Text>
          </View>
        ) : (
          savedPGs.map((pg) => (
            <TouchableOpacity 
              key={pg.id}
              className="bg-white rounded-2xl mb-4 overflow-hidden border border-neutral-100 shadow-sm"
              onPress={() => router.push(`/(tenant)/listing/${pg.id}`)}
            >
              <Image source={{ uri: pg.image }} className="w-full h-48 bg-neutral-200" resizeMode="cover" />
              
              {/* Heart Button Overlay */}
              <TouchableOpacity className="absolute top-4 right-4 w-10 h-10 bg-white rounded-full items-center justify-center shadow-md">
                <Heart size={20} color="#ef4444" fill="#ef4444" />
              </TouchableOpacity>

              <View className="p-4">
                <View className="flex-row justify-between items-start mb-2">
                  <Text className="text-lg font-bold text-neutral-900 flex-1 mr-2" numberOfLines={1}>{pg.title}</Text>
                  <View className={`px-2 py-1 rounded-md ${pg.genderAllowed === 'BOYS' ? 'bg-blue-100' : pg.genderAllowed === 'GIRLS' ? 'bg-pink-100' : 'bg-purple-100'}`}>
                    <Text className={`text-xs font-bold ${pg.genderAllowed === 'BOYS' ? 'text-blue-700' : pg.genderAllowed === 'GIRLS' ? 'text-pink-700' : 'text-purple-700'}`}>
                      {pg.genderAllowed}
                    </Text>
                  </View>
                </View>
                
                <View className="flex-row items-center mb-3">
                  <MapPin size={14} color="#737373" />
                  <Text className="text-sm text-neutral-500 ml-1 flex-1" numberOfLines={1}>{pg.locality}, {pg.city}</Text>
                </View>
                
                <View className="flex-row items-center justify-between border-t border-neutral-100 pt-3">
                  <View>
                    <Text className="text-xs text-neutral-500">Starts from</Text>
                    <View className="flex-row items-center">
                      <IndianRupee size={16} color="#7c3aed" />
                      <Text className="text-lg font-bold text-primary-600">{pg.priceMin}</Text>
                      <Text className="text-xs text-neutral-500 ml-1">/mo</Text>
                    </View>
                  </View>
                  
                  <View className="bg-primary-50 px-4 py-2 rounded-xl">
                    <Text className="text-primary-600 font-bold text-sm">View Details</Text>
                  </View>
                </View>
              </View>
            </TouchableOpacity>
          ))
        )}
        <View className="h-6" />
      </ScrollView>
    </SafeAreaView>
  );
}
