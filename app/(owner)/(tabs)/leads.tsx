import React, { useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Linking,
  Alert,
  Modal,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchOwnerLeads, unlockOwnerLead, updateLeadPipeline } from '../../../src/services/ownerService';
import { extractErrorMessage } from '../../../src/services/api';
import { Phone, MessageCircle, Mail, ExternalLink, LockOpen, X } from 'lucide-react-native';
import { Skeleton, ScreenHeader, StatusBadge } from '../../../src/components';
import { COLORS, SHADOWS } from '../../../src/theme/tokens';
import { formatDistanceToNow } from 'date-fns';
import { useAuthStore } from '../../../src/store/authStore';

const LEAD_STAGES = ['NEW', 'CONTACTED', 'VISIT_SCHEDULED', 'CONVERTED', 'LOST'];

export default function OwnerLeads() {
  const queryClient = useQueryClient();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const [selectedLead, setSelectedLead] = useState<any>(null);
  const [updating, setUpdating] = useState(false);

  const { data: leads, isLoading, error, refetch, isRefetching } = useQuery({
    queryKey: ['owner-leads'],
    queryFn: fetchOwnerLeads,
    enabled: isAuthenticated,
  });

  const handleCall = (phone: string) => Linking.openURL(`tel:${phone}`);

  const handleWhatsApp = (phone: string, name: string, listingTitle: string) => {
    const text = `Hi ${name}, I am reaching out regarding your inquiry for ${listingTitle} on PGSathi.`;
    Linking.openURL(`https://wa.me/91${String(phone || '').replace(/\D/g, '').slice(-10)}?text=${encodeURIComponent(text)}`);
  };

  const handleUnlock = async (leadId: number) => {
    try {
      const res = await unlockOwnerLead(leadId);
      Alert.alert('Unlocked!', res.message || 'Lead contact unlocked.');
      queryClient.invalidateQueries({ queryKey: ['owner-leads'] });
    } catch (err: any) {
      Alert.alert('Unlock Failed', extractErrorMessage(err, 'Could not unlock lead.'));
    }
  };

  const handleStageUpdate = async (status: string) => {
    if (!selectedLead) return;
    setUpdating(true);
    try {
      await updateLeadPipeline(selectedLead.id, { status });
      setSelectedLead(null);
      queryClient.invalidateQueries({ queryKey: ['owner-leads'] });
    } catch (err: any) {
      Alert.alert('Error', extractErrorMessage(err, 'Failed to update lead status'));
    } finally {
      setUpdating(false);
    }
  };

  const renderLead = ({ item }: { item: any }) => {
    const isUnread = !item.isRead;
    const isMasked = item.phone && item.phone.includes('*');

    return (
      <View
        className={`bg-white rounded-2xl shadow-sm border p-4 mb-4 ${
          isUnread ? 'border-orange-200 bg-orange-50/30' : 'border-neutral-100'
        }`}
      >
        <View className="flex-row items-start justify-between gap-2 mb-3">
          <View className="flex-row items-center gap-3 flex-1">
            <View className={`w-10 h-10 rounded-full items-center justify-center ${isUnread ? 'bg-orange-100' : 'bg-neutral-100'}`}>
              <Text className={`font-bold ${isUnread ? 'text-orange-700' : 'text-neutral-600'}`}>
                {(item.name || 'U').charAt(0).toUpperCase()}
              </Text>
            </View>
            <View className="flex-1">
              <View className="flex-row items-center gap-2">
                <Text className="font-extrabold text-neutral-900 text-base">{item.name}</Text>
                {isUnread && <View className="w-2 h-2 rounded-full bg-orange-500" />}
              </View>
              <Text className="text-xs text-neutral-500 mt-0.5 font-medium">
                {formatDistanceToNow(new Date(item.createdAt), { addSuffix: true })}
              </Text>
            </View>
          </View>

          <StatusBadge label={item.status || 'NEW'} />
        </View>

        <View className="mb-3">
          <View className="flex-row items-center gap-1.5 mb-1">
            <Text className="text-neutral-900 font-bold text-sm" numberOfLines={1}>
              {item.listing?.title}
            </Text>
            <ExternalLink size={13} color="#737373" />
          </View>
          {item.message ? (
            <View className="bg-neutral-50 p-2.5 rounded-lg border border-neutral-100">
              <Text className="text-xs text-neutral-600 italic" numberOfLines={2}>
                "{item.message}"
              </Text>
            </View>
          ) : null}
        </View>

        <View className="pt-3 border-t border-neutral-100 flex-row items-center justify-between gap-2">
          {isMasked ? (
            <TouchableOpacity
              onPress={() => handleUnlock(item.id)}
              className="bg-primary-600 px-3.5 py-2 rounded-xl flex-row items-center gap-1.5"
            >
              <LockOpen size={14} color="#fff" />
              <Text className="text-white font-bold text-xs">Unlock Contact</Text>
            </TouchableOpacity>
          ) : (
            <View className="flex-row items-center gap-2">
              <TouchableOpacity
                onPress={() => handleCall(item.phone)}
                className="w-10 h-10 items-center justify-center bg-blue-50 border border-blue-100 rounded-xl"
              >
                <Phone size={16} color="#1d4ed8" />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => handleWhatsApp(item.phone, item.name, item.listing?.title || 'our PG')}
                className="w-10 h-10 items-center justify-center bg-green-50 border border-green-100 rounded-xl"
              >
                <MessageCircle size={16} color="#15803d" />
              </TouchableOpacity>
            </View>
          )}

          <TouchableOpacity onPress={() => setSelectedLead(item)} className="bg-neutral-900 px-4 py-2 rounded-xl">
            <Text className="text-white font-bold text-xs">Update Status</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top']}>
      <ScreenHeader title="Leads" subtitle="Manage tenant inquiries and scheduled visits" showBack={false} />

      {isLoading ? (
        <View className="px-5">
          {[1, 2, 3].map((k) => (
            <View key={k} className="bg-white rounded-2xl mb-4 p-4">
              <Skeleton width="100%" height={100} borderRadius={12} />
            </View>
          ))}
        </View>
      ) : error ? (
        <View className="flex-1 justify-center items-center px-6">
          <Text className="text-red-500 text-center font-bold">Failed to load leads.</Text>
        </View>
      ) : (
        <FlatList
          data={leads}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderLead}
          refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => { refetch(); }} />}
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 24 }}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View className="bg-white rounded-3xl p-8 items-center justify-center border border-neutral-100 mt-10">
              <View className="w-16 h-16 bg-neutral-50 rounded-full items-center justify-center mb-3">
                <Mail size={28} color="#737373" />
              </View>
              <Text className="text-xl font-black text-neutral-900 mb-1">No leads found</Text>
              <Text className="text-neutral-500 text-center text-sm">You haven't received any leads yet.</Text>
            </View>
          }
        />
      )}

      <Modal visible={!!selectedLead} animationType="slide" transparent>
        <View className="flex-1 bg-black/50 justify-end">
          <View className="bg-white rounded-t-3xl p-6">
            <View className="flex-row justify-between items-center mb-4">
              <Text className="text-lg font-black text-neutral-900">Update Lead Stage</Text>
              <TouchableOpacity onPress={() => setSelectedLead(null)}>
                <X size={22} color="#171717" />
              </TouchableOpacity>
            </View>
            {LEAD_STAGES.map((st) => (
              <TouchableOpacity
                key={st}
                disabled={updating}
                onPress={() => handleStageUpdate(st)}
                className={`p-4 rounded-xl mb-2 border ${
                  selectedLead?.status === st ? 'bg-violet-50 border-violet-500' : 'bg-neutral-50 border-neutral-200'
                }`}
              >
                <Text className={`font-bold text-sm ${selectedLead?.status === st ? 'text-violet-700' : 'text-neutral-800'}`}>
                  {st.replace('_', ' ')}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
