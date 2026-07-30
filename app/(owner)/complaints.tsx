import { View, Text, SafeAreaView, FlatList, TouchableOpacity } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { fetchManagerComplaints } from '../../src/services/listingService';
import { Wrench, CheckCircle2, Clock } from 'lucide-react-native';
import { Skeleton } from '../../src/components/Skeleton';
import { formatDistanceToNow } from 'date-fns';

export default function ComplaintsScreen() {
  const { data: complaints, isLoading, error } = useQuery({
    queryKey: ['manager-complaints'],
    queryFn: fetchManagerComplaints,
  });

  const renderComplaint = ({ item }: { item: any }) => {
    const isUrgent = item.priority === 'URGENT' || item.priority === 'HIGH';
    const isOpen = item.status === 'OPEN' || item.status === 'IN_PROGRESS';
    
    return (
      <View className={`bg-white rounded-2xl shadow-sm border p-4 mb-4 ${isOpen ? (isUrgent ? 'border-red-200' : 'border-orange-200') : 'border-neutral-100'}`}>
        <View className="flex-row items-start justify-between mb-3">
          <View className="flex-1 pr-4">
            <Text className="font-extrabold text-neutral-900 text-base" numberOfLines={1}>{item.title}</Text>
            <Text className="text-xs text-neutral-500 mt-1">{item.listing?.title}</Text>
          </View>
          <View className={`px-2 py-1 rounded border ${isOpen ? 'bg-orange-50 border-orange-200' : 'bg-green-50 border-green-200'}`}>
            <Text className={`text-[10px] font-bold uppercase tracking-wider ${isOpen ? 'text-orange-700' : 'text-green-700'}`}>
              {item.status}
            </Text>
          </View>
        </View>

        <View className="bg-neutral-50 p-3 rounded-xl border border-neutral-100 mb-4">
          <Text className="text-xs text-neutral-600 italic" numberOfLines={3}>"{item.description}"</Text>
        </View>

        <View className="flex-row items-center justify-between pt-3 border-t border-neutral-100">
          <View>
            <Text className="text-xs font-bold text-neutral-900">{item.tenant?.name}</Text>
            <Text className="text-[10px] text-neutral-500 flex-row items-center mt-0.5">
               {formatDistanceToNow(new Date(item.createdAt), { addSuffix: true })}
            </Text>
          </View>
          
          {isOpen ? (
            <TouchableOpacity className="bg-primary-600 px-4 py-2 rounded-xl">
              <Text className="text-white font-bold text-xs">Mark Resolved</Text>
            </TouchableOpacity>
          ) : (
            <View className="flex-row items-center gap-1">
              <CheckCircle2 size={16} color="#16a34a" />
              <Text className="text-xs font-bold text-green-600">Resolved</Text>
            </View>
          )}
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-neutral-50">
      <View className="px-5 pt-6 pb-2">
        <Text className="text-2xl font-black text-neutral-900 mb-1">Complaints</Text>
        <Text className="text-sm text-neutral-500 mb-6">Manage tenant issues and requests.</Text>
      </View>

      {isLoading ? (
        <View className="px-5">
          {[1, 2, 3].map((key) => (
            <View key={key} className="bg-white rounded-2xl mb-4 p-4 border border-neutral-100">
              <Skeleton width="60%" height={20} style={{ marginBottom: 4 }} />
              <Skeleton width="40%" height={14} style={{ marginBottom: 16 }} />
              <Skeleton width="100%" height={60} borderRadius={12} style={{ marginBottom: 16 }} />
              <View className="flex-row justify-between pt-3 border-t border-neutral-100">
                <Skeleton width={80} height={30} />
                <Skeleton width={100} height={30} borderRadius={12} />
              </View>
            </View>
          ))}
        </View>
      ) : error ? (
        <View className="flex-1 justify-center items-center px-6">
          <Text className="text-red-500 text-center font-bold">Failed to load complaints.</Text>
        </View>
      ) : (
        <FlatList
          data={complaints}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderComplaint}
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 24 }}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View className="bg-white rounded-3xl p-8 items-center justify-center border border-neutral-100 shadow-sm mt-10">
              <View className="w-20 h-20 bg-neutral-50 rounded-full flex items-center justify-center mb-4">
                <Wrench size={32} color="#737373" />
              </View>
              <Text className="text-xl font-black text-neutral-900 mb-2">No complaints!</Text>
              <Text className="text-neutral-500 text-center">Everything is running smoothly.</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}
