import React, { useState } from 'react';
import { View, Text, TouchableOpacity, FlatList, ActivityIndicator, Alert, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, Wrench } from 'lucide-react-native';
import { fetchManagerComplaints, updateComplaintStatus } from '../../../../src/services/ownerService';
import { extractErrorMessage } from '../../../../src/services/api';
import { ScreenHeader, EmptyState, StatusBadge } from '../../../../src/components';
import { COLORS, SHADOWS } from '../../../../src/theme/tokens';

export default function ManagerPropertyComplaints() {
  const { id } = useLocalSearchParams();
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
    <SafeAreaView edges={['top', 'bottom']} className="flex-1 bg-canvas">
      <ScreenHeader title="Property Complaints" subtitle="Track & resolve tenant maintenance tickets" />

      {isLoading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color={COLORS.primary[600]} />
        </View>
      ) : (
        <FlatList
          data={complaints || []}
          keyExtractor={(item) => item.id.toString()}
          refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => { refetch(); }} />}
          contentContainerStyle={{ padding: 20, paddingBottom: 32 }}
          ListEmptyComponent={
            <EmptyState
              icon={<Wrench size={28} color={COLORS.primary[600]} />}
              title="No Complaints"
              description="Everything is running smoothly at this property."
            />
          }
          renderItem={({ item }) => {
            const isOpen = item.status === 'OPEN' || item.status === 'IN_PROGRESS';
            return (
              <View className="bg-white p-4 rounded-2xl mb-3 border border-neutral-200/80" style={SHADOWS.card}>
                <View className="flex-row justify-between items-start mb-2">
                  <Text className="font-bold text-neutral-900 text-base flex-1 pr-2">{item.title}</Text>
                  <StatusBadge label={item.status || 'OPEN'} />
                </View>
                {item.description ? <Text className="text-xs text-neutral-600 mb-3">{item.description}</Text> : null}
                <View className="flex-row justify-between items-center pt-2.5 border-t border-neutral-100">
                  <Text className="text-xs font-medium text-neutral-500">{item.tenant?.name || 'Tenant'}</Text>
                  {isOpen ? (
                    <TouchableOpacity
                      disabled={busyId === item.id}
                      onPress={() => handleResolve(item.id)}
                      className="bg-primary-600 px-3.5 py-1.5 rounded-xl"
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
