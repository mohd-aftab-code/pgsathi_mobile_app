import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Linking,
  Alert,
  Modal,
  RefreshControl,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchOwnerLeads, unlockOwnerLead, updateLeadPipeline } from '../../../src/services/ownerService';
import { extractErrorMessage, buildWhatsAppUrl } from '../../../src/services/api';
import { Phone, MessageCircle, Mail, Building2, LockOpen, X, Check } from 'lucide-react-native';
import { PropertySwitcher, Skeleton, ScreenHeader, StatusBadge, EmptyState } from '../../../src/components';
import { COLORS, SHADOWS } from '../../../src/theme/tokens';
import { formatDistanceToNow } from 'date-fns';
import { useAuthStore } from '../../../src/store/authStore';
import { useOwnerStore } from '../../../src/store/ownerStore';

const LEAD_STAGES = ['NEW', 'CONTACTED', 'VISIT_SCHEDULED', 'CONVERTED', 'LOST'];

export default function OwnerLeads() {
  const queryClient = useQueryClient();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const { selectedListingId } = useOwnerStore();
  const [stageFilter, setStageFilter] = useState<string>('ALL');
  const [selectedLead, setSelectedLead] = useState<any>(null);
  const [updating, setUpdating] = useState(false);

  const { data: leads, isLoading, error, refetch, isRefetching } = useQuery({
    queryKey: ['owner-leads'],
    queryFn: fetchOwnerLeads,
    enabled: isAuthenticated,
  });

  const filteredLeads = useMemo(() => {
    const byListing = selectedListingId
      ? (leads || []).filter((l: any) => Number(l.listingId || l.listing?.id) === selectedListingId)
      : leads || [];
    if (stageFilter === 'ALL') return byListing;
    return byListing.filter((l: any) => (l.status || 'NEW') === stageFilter);
  }, [leads, stageFilter, selectedListingId]);

  const handleCall = (phone: string) => Linking.openURL(`tel:${phone}`);

  const handleWhatsApp = (phone: string, name: string, listingTitle: string) => {
    const text = `Namaste ${name}, I am reaching out regarding your inquiry for ${listingTitle} on PG Sathi.`;
    const waUrl = buildWhatsAppUrl(phone, text);
    if (waUrl) Linking.openURL(waUrl);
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
        className={`bg-white rounded-2xl border p-3.5 mb-2.5 ${
          isUnread ? 'border-primary-300' : 'border-neutral-200/80'
        }`}
        style={SHADOWS.card}
      >
        <View className="flex-row items-start justify-between gap-2 mb-2">
          <View className="flex-row items-center gap-2.5 flex-1">
            <View className="w-9 h-9 rounded-full bg-primary-50 border border-primary-200 items-center justify-center">
              <Text className="font-black text-primary-700 text-sm">
                {(item.name || 'U').charAt(0).toUpperCase()}
              </Text>
            </View>
            <View className="flex-1">
              <View className="flex-row items-center gap-1.5">
                <Text className="font-black text-neutral-900 text-sm" numberOfLines={1}>
                  {item.name}
                </Text>
                {isUnread && <View className="w-1.5 h-1.5 rounded-full bg-primary-600" />}
              </View>
              <Text className="text-[11px] text-neutral-500 font-medium">
                {formatDistanceToNow(new Date(item.createdAt), { addSuffix: true })}
              </Text>
            </View>
          </View>

          <StatusBadge label={item.status || 'NEW'} />
        </View>

        <View className="bg-neutral-50 rounded-xl p-2.5 border border-neutral-100 mb-2.5">
          <View className="flex-row items-center justify-between gap-2">
            <View className="flex-row items-center gap-1.5 flex-1">
              <Building2 size={12} color={COLORS.primary[600]} />
              <Text className="text-neutral-900 font-bold text-[11px] flex-1" numberOfLines={1}>
                {item.listing?.title || 'PG Inquiry'}
              </Text>
            </View>
            {String(item.message || '').includes('Booking Request') && (
              <View className="bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                <Text className="text-[9px] font-black text-emerald-700 uppercase">ROOM BOOKING</Text>
              </View>
            )}
          </View>
          {item.message ? (
            <Text className="text-[11px] text-neutral-700 mt-1 leading-4" numberOfLines={4}>
              {item.message}
            </Text>
          ) : null}
        </View>

        <View className="flex-row items-center justify-between gap-2">
          {isMasked ? (
            <TouchableOpacity
              onPress={() => handleUnlock(item.id)}
              className="bg-primary-600 px-3 py-1.5 rounded-full flex-row items-center gap-1"
            >
              <LockOpen size={12} color="#fff" />
              <Text className="text-white font-bold text-[11px]">Unlock Contact</Text>
            </TouchableOpacity>
          ) : (
            <View className="flex-row items-center gap-1.5">
              <TouchableOpacity
                onPress={() => handleCall(item.phone)}
                className="bg-green-50 border border-green-100 px-3 py-1.5 rounded-full flex-row items-center gap-1"
              >
                <Phone size={12} color="#15803d" />
                <Text className="text-[11px] font-bold text-green-700">Call</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => handleWhatsApp(item.phone, item.name, item.listing?.title || 'our PG')}
                className="bg-green-50 border border-green-100 px-3 py-1.5 rounded-full flex-row items-center gap-1"
              >
                <MessageCircle size={12} color="#15803d" />
                <Text className="text-[11px] font-bold text-green-700">WhatsApp</Text>
              </TouchableOpacity>
            </View>
          )}

          <TouchableOpacity
            onPress={() => setSelectedLead(item)}
            className="bg-primary-50 border border-primary-200 px-3 py-1.5 rounded-full"
          >
            <Text className="text-primary-700 font-bold text-[11px]">Move Stage</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top']}>
      <ScreenHeader
        title="Enquiries"
        subtitle={`${filteredLeads.length} prospect${filteredLeads.length === 1 ? '' : 's'}`}
        showBack={false}
      />

      <PropertySwitcher variant="bar" />

      {/* Stage Filter Underline Tabs */}
      <View className="bg-white border-b border-neutral-100 px-3.5 pt-1.5">
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {['ALL', ...LEAD_STAGES].map((st) => {
            const active = stageFilter === st;
            return (
              <TouchableOpacity
                key={st}
                onPress={() => setStageFilter(st)}
                className={`mr-4 pb-2 border-b-2 ${active ? 'border-primary-600' : 'border-transparent'}`}
              >
                <Text className={`text-xs font-bold ${active ? 'text-primary-700' : 'text-neutral-500'}`}>
                  {st === 'ALL' ? 'All' : st.replace('_', ' ')}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {isLoading ? (
        <View className="px-4 pt-4">
          {[1, 2, 3].map((k) => (
            <View key={k} className="bg-white rounded-3xl mb-4 p-4">
              <Skeleton width="100%" height={110} borderRadius={16} />
            </View>
          ))}
        </View>
      ) : error ? (
        <View className="flex-1 justify-center items-center px-6">
          <Text className="text-red-500 text-center font-bold">Failed to load enquiries.</Text>
        </View>
      ) : (
        <FlatList
          data={filteredLeads}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderLead}
          refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => { refetch(); }} />}
          contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 16, paddingBottom: 32 }}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <EmptyState
              icon={<Mail size={28} color={COLORS.primary[600]} />}
              title="No Enquiries Found"
              description="Tenant leads & scheduled visit inquiries will appear here."
            />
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
            {LEAD_STAGES.map((st) => {
              const selected = selectedLead?.status === st;
              return (
                <TouchableOpacity
                  key={st}
                  disabled={updating}
                  onPress={() => handleStageUpdate(st)}
                  className={`p-4 rounded-2xl mb-2 border flex-row items-center justify-between ${
                    selected ? 'bg-primary-50 border-primary-600' : 'bg-neutral-50 border-neutral-200'
                  }`}
                >
                  <Text className={`font-bold text-sm ${selected ? 'text-primary-700' : 'text-neutral-800'}`}>
                    {st.replace('_', ' ')}
                  </Text>
                  {selected && <Check size={16} color={COLORS.primary[700]} />}
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
