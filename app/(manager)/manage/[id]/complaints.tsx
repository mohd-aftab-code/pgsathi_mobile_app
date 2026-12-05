import React, { useState } from 'react';
import { View, Text, TouchableOpacity, FlatList, ActivityIndicator, Alert, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, CheckCircle2 } from 'lucide-react-native';
import { fetchManagerComplaints, updateComplaintStatus } from '../../../../src/services/ownerService';
import { extractErrorMessage } from '../../../../src/services/api';

export default function ManagerPropertyComplaints() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [busyId, setBusyId] = useState<number | null>(null);

  const { data: complaints, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['manager-complaints', id],
    queryFn: () => fetchManagerComplaints(id as string),
    enabled: !!id,
  });

  const handleResolve = async (complaintId: number) => {
    setBusyId(complaintId);
    try {
      await updateComplaintStatus(complaintId, { status: 'RESOLVED' });
      queryClient.invalidateQueries({ queryKey: ['manager-complaints'] });
    } catch (err: any) {
      Alert.alert('Error', extractErrorMessage(err, 'Failed to resolve'));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <SafeAreaView edges={['top', 'bottom']} className="flex-1 bg-neutral-50">
      <View className="px-5 pt-6 pb-4 flex-row items-center border-b border-neutral-200 bg-white">
        <TouchableOpacity onPress={() => router.back()} className="mr-3">
          <ArrowLeft size={24} color="#171717" />
        </TouchableOpacity>
        <Text className="text-xl font-black text-neutral-900">Property Complaints</Text>
      </View>

      {isLoading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#dc2626" />
        </View>
      ) : (
        <FlatList
          data={complaints || []}
          keyExtractor={(item) => item.id.toString()}
          refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => { refetch(); }} />}
          contentContainerStyle={{ padding: 20 }}
          ListEmptyComponent={
            <View className="bg-white p-8 rounded-3xl border border-neutral-100 items-center mt-8">
              <Text className="text-neutral-500 font-medium">No complaints for this PG.</Text>
            </View>
          }
          renderItem={({ item }) => {
            const isOpen = item.status === 'OPEN' || item.status === 'IN_PROGRESS';
            return (
              <View className="bg-white p-4 rounded-2xl mb-3 border border-neutral-100 shadow-sm">
                <View className="flex-row justify-between items-start mb-2">
                  <Text className="font-bold text-neutral-900 text-base flex-1 pr-2">{item.title}</Text>
                  <Text className={`text-xs font-bold ${isOpen ? 'text-orange-600' : 'text-green-600'}`}>{item.status}</Text>
                </View>
                {item.description ? <Text className="text-xs text-neutral-600 mb-3">{item.description}</Text> : null}
                <View className="flex-row justify-between items-center pt-2 border-t border-neutral-100">
                  <Text className="text-xs text-neutral-500">{item.tenant?.name || 'Tenant'}</Text>
                  {isOpen ? (
                    <TouchableOpacity
                      disabled={busyId === item.id}
                      onPress={() => handleResolve(item.id)}
                      className="bg-violet-600 px-3.5 py-1.5 rounded-xl"
                    >
                      <Text className="text-white text-xs font-bold">{busyId === item.id ? '...' : 'Resolve'}</Text>
                    </TouchableOpacity>
                  ) : (
                    <CheckCircle2 size={16} color="#16a34a" />
                  )}
                </View>
              </View>
            );
          }}
        />
      )}
    </SafeAreaView>
  );
}
