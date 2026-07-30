import { View, Text, SafeAreaView, FlatList, TouchableOpacity } from 'react-native';
import { MessageSquareWarning, Plus, CheckCircle2, Clock } from 'lucide-react-native';
import { useRouter } from 'expo-router';

export default function TenantComplaints() {
  const router = useRouter();
  const complaints = [
    { id: '1', title: 'AC not cooling properly', status: 'Pending', date: 'Today, 10:00 AM', type: 'Appliance' },
    { id: '2', title: 'Water leakage in bathroom', status: 'Resolved', date: '25 May 2026', type: 'Plumbing' },
    { id: '3', title: 'Wi-Fi speed is very slow', status: 'Resolved', date: '12 May 2026', type: 'Internet' },
  ];

  const renderComplaint = ({ item }: { item: any }) => (
    <View className="bg-white rounded-2xl shadow-sm border border-neutral-100 p-4 mb-4">
      <View className="flex-row justify-between items-start mb-3">
        <View className="flex-1 mr-3">
          <View className="flex-row items-center gap-2 mb-1">
            <View className="bg-neutral-100 px-2 py-0.5 rounded">
              <Text className="text-[10px] font-bold text-neutral-600 uppercase">{item.type}</Text>
            </View>
            <Text className="text-xs text-neutral-400 font-medium">{item.date}</Text>
          </View>
          <Text className="font-bold text-neutral-900 text-base">{item.title}</Text>
        </View>
        <View className={`px-3 py-1.5 rounded-full flex-row items-center gap-1.5 ${item.status === 'Resolved' ? 'bg-green-50' : 'bg-orange-50'}`}>
          {item.status === 'Resolved' ? (
            <CheckCircle2 size={12} color="#16a34a" />
          ) : (
            <Clock size={12} color="#f97316" />
          )}
          <Text className={`text-xs font-bold ${item.status === 'Resolved' ? 'text-green-700' : 'text-orange-700'}`}>
            {item.status}
          </Text>
        </View>
      </View>
      <View className="h-px bg-neutral-100 my-2" />
      <TouchableOpacity className="py-2 items-center">
        <Text className="text-violet-600 font-bold text-sm">View Details</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView className="flex-1 bg-neutral-50">
      <View className="px-5 pt-6 pb-2">
        <Text className="text-2xl font-black text-neutral-900 mb-1">Complaints</Text>
        <Text className="text-sm text-neutral-500 mb-6">Raise and track maintenance requests.</Text>
      </View>

      <View className="flex-1 px-5">
        <FlatList
          data={complaints}
          keyExtractor={(item) => item.id}
          renderItem={renderComplaint}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 100 }}
          ListEmptyComponent={
            <View className="py-10 items-center">
              <MessageSquareWarning size={48} color="#e5e5e5" />
              <Text className="text-neutral-500 mt-4 text-center font-medium">No complaints raised yet.</Text>
            </View>
          }
        />
      </View>

      {/* FAB */}
      <View className="absolute bottom-6 right-5">
        <TouchableOpacity 
          className="w-14 h-14 bg-violet-600 rounded-full items-center justify-center shadow-md"
          onPress={() => router.push('/(tenant)/add-complaint')}
        >
          <Plus size={24} color="#fff" />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
