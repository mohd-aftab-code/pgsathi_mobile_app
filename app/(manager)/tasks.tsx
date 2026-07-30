import { View, Text, SafeAreaView, FlatList, TouchableOpacity } from 'react-native';
import { ClipboardList, CheckCircle2, Clock } from 'lucide-react-native';

export default function ManagerTasks() {
  // Placeholder tasks for the manager
  const tasks = [
    { id: '1', title: 'Verify new tenant documents', pg: 'Sunshine PG', status: 'pending', date: 'Today, 2:00 PM' },
    { id: '2', title: 'Check water pump repair', pg: 'Elite Boys Hostel', status: 'pending', date: 'Today, 5:00 PM' },
    { id: '3', title: 'Collect cash rent from Room 102', pg: 'Sunshine PG', status: 'completed', date: 'Yesterday' },
  ];

  const renderTask = ({ item }: { item: any }) => (
    <View className={`bg-white p-4 rounded-2xl mb-4 border shadow-sm flex-row items-center justify-between ${item.status === 'completed' ? 'border-neutral-100 opacity-70' : 'border-violet-100'}`}>
      <View className="flex-row items-center flex-1">
        <View className={`w-12 h-12 rounded-xl flex items-center justify-center mr-4 ${item.status === 'completed' ? 'bg-neutral-100' : 'bg-violet-50'}`}>
          {item.status === 'completed' ? (
            <CheckCircle2 size={24} color="#a3a3a3" />
          ) : (
            <Clock size={24} color="#7c3aed" />
          )}
        </View>
        <View className="flex-1 pr-4">
          <Text className={`text-base font-bold mb-1 ${item.status === 'completed' ? 'text-neutral-500 line-through' : 'text-neutral-900'}`}>
            {item.title}
          </Text>
          <Text className="text-xs text-neutral-500 font-medium">{item.pg} • {item.date}</Text>
        </View>
      </View>
      
      {item.status !== 'completed' && (
        <TouchableOpacity className="bg-violet-600 px-3 py-1.5 rounded-lg">
          <Text className="text-white text-xs font-bold">Done</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  return (
    <SafeAreaView className="flex-1 bg-neutral-50">
      <View className="px-5 pt-8 pb-6 bg-white border-b border-neutral-200 flex-row justify-between items-center">
        <View>
          <Text className="text-2xl font-black text-neutral-900">My Tasks</Text>
          <Text className="text-sm font-bold text-neutral-500 mt-1">Daily operations and reminders</Text>
        </View>
      </View>

      <FlatList
        data={tasks}
        keyExtractor={(item) => item.id}
        renderItem={renderTask}
        contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View className="items-center justify-center mt-10 p-6 bg-white rounded-3xl border border-neutral-100 shadow-sm">
            <View className="w-16 h-16 bg-neutral-100 rounded-full flex items-center justify-center mb-4">
              <ClipboardList size={28} color="#9ca3af" />
            </View>
            <Text className="text-lg font-black text-neutral-900 mb-2">No pending tasks</Text>
            <Text className="text-neutral-500 text-center">You're all caught up for the day!</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}
