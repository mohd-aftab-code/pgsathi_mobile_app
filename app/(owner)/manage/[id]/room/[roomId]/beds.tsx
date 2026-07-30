import { View, Text, SafeAreaView, TouchableOpacity, FlatList, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, UserPlus, UserCircle, Edit2 } from 'lucide-react-native';
import { api } from '../../../../../../src/services/api';

export default function BedsManagement() {
  const { id, roomId } = useLocalSearchParams();
  const router = useRouter();

  // Assuming we have an endpoint that fetches a single room with its beds and tenants
  const { data: room, isLoading, error } = useQuery({
    queryKey: ['room-details', roomId],
    queryFn: async () => {
      const response = await api.get(`/manage/rooms/${roomId}`);
      return response.data.data;
    },
    enabled: !!roomId,
  });

  const renderBed = ({ item }: { item: any }) => {
    return (
      <View className="bg-white p-4 rounded-2xl mb-4 border border-neutral-100 shadow-sm flex-row items-center justify-between">
        <View className="flex-row items-center">
          <View className={`w-12 h-12 rounded-xl flex items-center justify-center mr-4 ${
            item.isOccupied ? 'bg-green-50' : 'bg-neutral-100'
          }`}>
            <UserCircle size={24} color={item.isOccupied ? '#16a34a' : '#9ca3af'} />
          </View>
          <View>
            <Text className="text-lg font-bold text-neutral-900">{item.name}</Text>
            {item.isOccupied ? (
              <Text className="text-sm font-medium text-green-600">Occupied by {item.tenant?.name || 'Tenant'}</Text>
            ) : (
              <Text className="text-sm font-medium text-neutral-500">Available</Text>
            )}
          </View>
        </View>

        <View className="flex-row gap-2">
          {!item.isOccupied && (
            <TouchableOpacity 
              className="bg-violet-50 p-2 rounded-xl"
              onPress={() => router.push(`/(owner)/manage/${id}/add-tenant?roomId=${roomId}&bedId=${item.id}`)}
            >
              <UserPlus size={18} color="#7c3aed" />
            </TouchableOpacity>
          )}
          <TouchableOpacity className="bg-neutral-50 p-2 rounded-xl">
            <Edit2 size={18} color="#52525b" />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-neutral-50">
      <View className="px-5 pt-6 pb-4 flex-row justify-between items-center border-b border-neutral-200 bg-white">
        <View className="flex-row items-center">
          <TouchableOpacity onPress={() => router.back()} className="mr-3">
            <ArrowLeft size={24} color="#171717" />
          </TouchableOpacity>
          <View>
            <Text className="text-xl font-black text-neutral-900">Manage Beds</Text>
            <Text className="text-xs text-neutral-500 font-medium">Room {room?.name || ''}</Text>
          </View>
        </View>
      </View>

      {isLoading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#7c3aed" />
        </View>
      ) : error ? (
        <View className="flex-1 justify-center items-center px-6">
          <Text className="text-red-500 text-center font-bold">Failed to load beds. API might not exist yet.</Text>
        </View>
      ) : (
        <FlatList
          data={room?.beds || []}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderBed}
          contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View className="items-center justify-center mt-10 p-6 bg-white rounded-3xl border border-neutral-100 shadow-sm">
              <Text className="text-lg font-black text-neutral-900 mb-2">No Beds Found</Text>
              <Text className="text-neutral-500 text-center">Beds should be automatically generated when you created the room. If not, you may need to add them manually.</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}
