import React, { useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, Linking, ActivityIndicator, Modal, Alert, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchManagerLeads, updateLeadPipeline } from '../../../../src/services/ownerService';
import { extractErrorMessage } from '../../../../src/services/api';
import { Phone, MessageCircle, Mail, ArrowLeft, X } from 'lucide-react-native';
import { formatDistanceToNow } from 'date-fns';

const STAGES = ['NEW', 'CONTACTED', 'VISIT_SCHEDULED', 'CONVERTED', 'LOST'];

export default function ManagerEnquiries() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [selectedLead, setSelectedLead] = useState<any>(null);
  const [updating, setUpdating] = useState(false);

  const { data: leads, isLoading, error, refetch, isRefetching } = useQuery({
    queryKey: ['manager-leads', id],
    queryFn: () => fetchManagerLeads(id as string),
    enabled: !!id,
  });

  const handleCall = (phone: string) => Linking.openURL(`tel:${phone}`);

  const handleWhatsApp = (phone: string, name: string) => {
    const text = `Hi ${name}, I am reaching out regarding your inquiry on PGSathi.`;
    Linking.openURL(`https://wa.me/91${String(phone || '').replace(/\D/g, '').slice(-10)}?text=${encodeURIComponent(text)}`);
  };

  const handleStageUpdate = async (status: string) => {
    if (!selectedLead) return;
    setUpdating(true);
    try {
      await updateLeadPipeline(selectedLead.id, { status });
      setSelectedLead(null);
      queryClient.invalidateQueries({ queryKey: ['manager-leads', id] });
    } catch (err: any) {
      Alert.alert('Error', extractErrorMessage(err, 'Failed to update status'));
    } finally {
      setUpdating(false);
    }
  };

  const renderLead = ({ item }: { item: any }) => {
    const isUnread = !item.isRead;
    const isMasked = item.phone && item.phone.includes('*');

    return (
      <View className={`bg-white rounded-2xl shadow-sm border p-4 mb-4 ${isUnread ? 'border-pink-200 bg-pink-50/30' : 'border-neutral-100'}`}>
        <View className="flex-row items-start justify-between gap-2 mb-3">
          <View className="flex-row items-center gap-3 flex-1">
            <View className={`w-10 h-10 rounded-full items-center justify-center ${isUnread ? 'bg-pink-100' : 'bg-neutral-100'}`}>
              <Text className={`font-bold ${isUnread ? 'text-pink-700' : 'text-neutral-600'}`}>
                {(item.name || 'U').charAt(0).toUpperCase()}
              </Text>
            </View>
            <View className="flex-1">
              <Text className="font-extrabold text-neutral-900 text-base">{item.name || 'Prospect'}</Text>
              <Text className="text-xs text-neutral-500">
                {item.createdAt ? formatDistanceToNow(new Date(item.createdAt), { addSuffix: true }) : 'Recently'}
              </Text>
            </View>
          </View>
          <View className="bg-neutral-100 px-2 py-1 rounded border border-neutral-200">
            <Text className="text-[10px] font-bold text-neutral-700 uppercase">{item.status || 'NEW'}</Text>
          </View>
        </View>

        {item.message ? (
          <View className="bg-neutral-50 p-2.5 rounded-lg border border-neutral-100 mb-3">
            <Text className="text-xs text-neutral-600 italic">"{item.message}"</Text>
          </View>
        ) : null}

        <View className="pt-3 border-t border-neutral-100 flex-row items-center justify-between">
          {!isMasked ? (
            <View className="flex-row items-center gap-2">
              <TouchableOpacity onPress={() => handleCall(item.phone)} className="w-10 h-10 items-center justify-center bg-blue-50 border border-blue-100 rounded-xl">
                <Phone size={16} color="#1d4ed8" />
              </TouchableOpacity>
              <TouchableOpacity onPress={() => handleWhatsApp(item.phone, item.name || 'User')} className="w-10 h-10 items-center justify-center bg-green-50 border border-green-100 rounded-xl">
                <MessageCircle size={16} color="#15803d" />
              </TouchableOpacity>
            </View>
          ) : (
            <Text className="text-xs text-neutral-400 font-medium">Owner unlock required</Text>
          )}
          <TouchableOpacity onPress={() => setSelectedLead(item)} className="bg-neutral-900 px-4 py-2 rounded-xl">
            <Text className="text-white font-bold text-xs">Update Status</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView edges={['top', 'bottom']} className="flex-1 bg-neutral-50">
      <View className="px-5 pt-6 pb-4 flex-row items-center border-b border-neutral-200 bg-white">
        <TouchableOpacity onPress={() => router.back()} className="mr-3">
          <ArrowLeft size={24} color="#171717" />
        </TouchableOpacity>
        <View>
          <Text className="text-xl font-black text-neutral-900">Enquiries</Text>
          <Text className="text-xs text-neutral-500 font-medium">Manage prospective tenants</Text>
        </View>
      </View>

      {isLoading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#db2777" />
        </View>
      ) : error ? (
        <View className="flex-1 justify-center items-center px-6">
          <Text className="text-red-500 text-center font-bold">Failed to load enquiries.</Text>
        </View>
      ) : (
        <FlatList
          data={leads || []}
          keyExtractor={(item, index) => item.id?.toString() || index.toString()}
          renderItem={renderLead}
          refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => { refetch(); }} />}
          contentContainerStyle={{ padding: 20, paddingBottom: 24 }}
          ListEmptyComponent={
            <View className="bg-white rounded-3xl p-8 items-center border border-neutral-100 mt-10">
              <Mail size={32} color="#db2777" />
              <Text className="text-xl font-black text-neutral-900 mt-3 mb-1">No Enquiries</Text>
              <Text className="text-neutral-500 text-center text-sm">No tenant enquiries for this property yet.</Text>
            </View>
          }
        />
      )}

      <Modal visible={!!selectedLead} animationType="slide" transparent>
        <View className="flex-1 bg-black/50 justify-end">
          <View className="bg-white rounded-t-3xl p-6">
            <View className="flex-row justify-between items-center mb-4">
              <Text className="text-lg font-black text-neutral-900">Update Enquiry Stage</Text>
              <TouchableOpacity onPress={() => setSelectedLead(null)}><X size={22} color="#171717" /></TouchableOpacity>
            </View>
            {STAGES.map((st) => (
              <TouchableOpacity
                key={st}
                disabled={updating}
                onPress={() => handleStageUpdate(st)}
                className={`p-4 rounded-xl mb-2 border ${selectedLead?.status === st ? 'bg-pink-50 border-pink-500' : 'bg-neutral-50 border-neutral-200'}`}
              >
                <Text className="font-bold text-sm text-neutral-800">{st.replace('_', ' ')}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
