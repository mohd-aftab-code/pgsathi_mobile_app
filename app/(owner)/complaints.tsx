import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, Alert, RefreshControl, Modal, TextInput, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  fetchManagerComplaints,
  updateComplaintStatus,
  fetchOwnerListings,
  createManageComplaint,
} from '../../src/services/ownerService';
import { extractErrorMessage } from '../../src/services/api';
import { Wrench, CheckCircle2, Building2, Plus, X } from 'lucide-react-native';
import { PropertySwitcher, Skeleton, ScreenHeader, EmptyState, StatusBadge } from '../../src/components';
import { COLORS, SHADOWS } from '../../src/theme/tokens';
import { formatDistanceToNow } from 'date-fns';
import { useAuthStore } from '../../src/store/authStore';
import { useOwnerStore } from '../../src/store/ownerStore';

type TabFilter = 'ALL' | 'OPEN' | 'RESOLVED';

export default function ComplaintsScreen() {
  const { listingId } = useLocalSearchParams();
  const queryClient = useQueryClient();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const { selectedListingId, setSelectedListingId } = useOwnerStore();

  useEffect(() => {
    const paramId = Number(Array.isArray(listingId) ? listingId[0] : listingId);
    if (paramId && !Number.isNaN(paramId)) {
      setSelectedListingId(paramId);
    }
  }, [listingId, setSelectedListingId]);

  const effectiveListingId = selectedListingId ? String(selectedListingId) : undefined;

  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [tab, setTab] = useState<TabFilter>('ALL');
  const [logModal, setLogModal] = useState(false);
  const [logTitle, setLogTitle] = useState('');
  const [logDesc, setLogDesc] = useState('');
  const [logCat, setLogCat] = useState('PLUMBING');
  const [logListingId, setLogListingId] = useState<number | null>(selectedListingId || null);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    if (selectedListingId) setLogListingId(selectedListingId);
  }, [selectedListingId]);

  const { data: listings } = useQuery({
    queryKey: ['owner-listings'],
    queryFn: fetchOwnerListings,
    enabled: isAuthenticated,
  });

  const { data: complaints, isLoading, error, refetch, isRefetching } = useQuery({
    queryKey: ['manager-complaints', effectiveListingId],
    queryFn: () => fetchManagerComplaints(effectiveListingId),
    enabled: isAuthenticated,
  });

  const handleLogComplaint = async () => {
    const targetListing = logListingId || listings?.[0]?.id;
    if (!targetListing || !logTitle.trim()) {
      return Alert.alert('Required', 'Choose a property and enter complaint title.');
    }
    setCreating(true);
    try {
      await createManageComplaint({
        listingId: targetListing,
        title: logTitle.trim(),
        description: logDesc.trim() || undefined,
        category: logCat,
      });
      setLogModal(false);
      setLogTitle('');
      setLogDesc('');
      queryClient.invalidateQueries({ queryKey: ['manager-complaints'] });
      Alert.alert('Logged', 'Maintenance complaint created.');
    } catch (err: any) {
      Alert.alert('Error', extractErrorMessage(err, 'Failed to create complaint'));
    } finally {
      setCreating(false);
    }
  };

  const filtered = useMemo(() => {
    const list = complaints || [];
    if (tab === 'OPEN') return list.filter((c: any) => c.status === 'OPEN' || c.status === 'IN_PROGRESS');
    if (tab === 'RESOLVED') return list.filter((c: any) => c.status === 'RESOLVED');
    return list;
  }, [complaints, tab]);

  const handleResolve = async (id: number) => {
    setUpdatingId(id);
    try {
      await updateComplaintStatus(id, { status: 'RESOLVED' });
      queryClient.invalidateQueries({ queryKey: ['manager-complaints'] });
      Alert.alert('Resolved', 'Complaint marked as resolved and tenant notified.');
    } catch (err: any) {
      Alert.alert('Error', extractErrorMessage(err, 'Failed to resolve complaint'));
    } finally {
      setUpdatingId(null);
    }
  };

  const renderComplaint = ({ item }: { item: any }) => {
    const isUrgent = item.priority === 'URGENT' || item.priority === 'HIGH';
    const isOpen = item.status === 'OPEN' || item.status === 'IN_PROGRESS';

    return (
      <View
        className={`bg-white rounded-2xl border p-3.5 mb-2.5 ${
          isOpen && isUrgent ? 'border-red-300' : 'border-neutral-200/80'
        }`}
        style={SHADOWS.card}
      >
        <View className="flex-row items-start justify-between mb-2">
          <View className="flex-1 pr-2">
            <Text className="font-black text-neutral-900 text-sm" numberOfLines={1}>
              {item.title}
            </Text>
            <View className="flex-row items-center gap-1 mt-0.5">
              <Building2 size={11} color={COLORS.primary[600]} />
              <Text className="text-[11px] text-neutral-500" numberOfLines={1}>
                {item.listing?.title || 'PG Property'}
              </Text>
            </View>
          </View>
          <StatusBadge label={item.status || 'OPEN'} />
        </View>

        {item.description ? (
          <View className="bg-neutral-50 p-2.5 rounded-xl border border-neutral-100 mb-2.5">
            <Text className="text-[11px] text-neutral-600 italic" numberOfLines={2}>
              "{item.description}"
            </Text>
          </View>
        ) : null}

        <View className="flex-row items-center justify-between pt-2.5 border-t border-neutral-100">
          <View>
            <Text className="text-xs font-bold text-neutral-900">{item.tenant?.name || 'Tenant'}</Text>
            <Text className="text-[10px] text-neutral-500 mt-0.5">
              {formatDistanceToNow(new Date(item.createdAt), { addSuffix: true })}
            </Text>
          </View>

          {isOpen ? (
            <TouchableOpacity
              onPress={() => handleResolve(item.id)}
              disabled={updatingId === item.id}
              className="bg-primary-600 px-4 py-2 rounded-full"
            >
              <Text className="text-white font-bold text-xs">
                {updatingId === item.id ? 'Saving...' : 'Mark Resolved'}
              </Text>
            </TouchableOpacity>
          ) : (
            <View className="flex-row items-center gap-1 bg-green-50 border border-green-200 px-3 py-1 rounded-full">
              <CheckCircle2 size={14} color="#16a34a" />
              <Text className="text-xs font-bold text-green-700">Resolved</Text>
            </View>
          )}
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top']}>
      <ScreenHeader
        title="Complaints"
        subtitle={`${filtered.length} ticket${filtered.length === 1 ? '' : 's'}`}
        rightSlot={
          <TouchableOpacity
            onPress={() => setLogModal(true)}
            className="bg-primary-600 w-9 h-9 rounded-full items-center justify-center"
          >
            <Plus size={18} color="#fff" />
          </TouchableOpacity>
        }
      />

      <PropertySwitcher variant="bar" />

      <View className="bg-white border-b border-neutral-200 flex-row px-5">
        {(['ALL', 'OPEN', 'RESOLVED'] as TabFilter[]).map((t) => {
          const active = tab === t;
          return (
            <TouchableOpacity
              key={t}
              onPress={() => setTab(t)}
              className={`flex-1 py-3 items-center border-b-2 ${active ? 'border-primary-600' : 'border-transparent'}`}
            >
              <Text className={`text-xs font-bold ${active ? 'text-primary-700' : 'text-neutral-500'}`}>
                {t === 'ALL' ? 'All' : t === 'OPEN' ? 'Open' : 'Resolved'}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {isLoading ? (
        <View className="px-4 pt-4">
          {[1, 2, 3].map((k) => (
            <View key={k} className="bg-white rounded-3xl mb-4 p-4">
              <Skeleton width="100%" height={100} borderRadius={16} />
            </View>
          ))}
        </View>
      ) : error ? (
        <View className="flex-1 justify-center items-center px-6">
          <Text className="text-red-500 text-center font-bold">Failed to load complaints.</Text>
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderComplaint}
          refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => { refetch(); }} />}
          contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 16, paddingBottom: 32 }}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <EmptyState
              icon={<Wrench size={28} color={COLORS.primary[600]} />}
              title="No Complaints"
              description="Everything is running smoothly across your properties."
            />
          }
        />
      )}

      {/* Log Complaint Modal */}
      <Modal visible={logModal} animationType="slide" transparent>
        <View className="flex-1 bg-black/50 justify-end">
          <View className="bg-white rounded-t-3xl p-6 pb-8">
            <View className="flex-row justify-between items-center mb-4">
              <Text className="text-lg font-black text-neutral-900">Log Maintenance Issue</Text>
              <TouchableOpacity onPress={() => setLogModal(false)}>
                <X size={20} color={COLORS.neutral[700]} />
              </TouchableOpacity>
            </View>
            {listings && listings.length > 0 && (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-3">
                {listings.map((l: any) => {
                  const chosen = (logListingId || listings[0]?.id) === l.id;
                  return (
                    <TouchableOpacity
                      key={l.id}
                      onPress={() => setLogListingId(l.id)}
                      className={`mr-2 px-3.5 py-2 rounded-full border ${
                        chosen ? 'bg-primary-600 border-primary-600' : 'bg-neutral-50 border-neutral-200'
                      }`}
                    >
                      <Text className={`text-xs font-bold ${chosen ? 'text-white' : 'text-neutral-700'}`}>{l.title}</Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            )}
            <View className="flex-row flex-wrap gap-2 mb-3">
              {['PLUMBING', 'ELECTRICAL', 'FOOD', 'INTERNET', 'CLEANING', 'OTHER'].map((c) => (
                <TouchableOpacity
                  key={c}
                  onPress={() => setLogCat(c)}
                  className={`px-3 py-1.5 rounded-full border ${
                    logCat === c ? 'bg-primary-50 border-primary-600' : 'bg-neutral-50 border-neutral-200'
                  }`}
                >
                  <Text className={`text-[11px] font-bold ${logCat === c ? 'text-primary-700' : 'text-neutral-600'}`}>{c}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <TextInput
              value={logTitle}
              onChangeText={setLogTitle}
              placeholder="Issue Title (e.g. Room 102 WiFi down)"
              placeholderTextColor={COLORS.neutral[400]}
              className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 mb-3 text-neutral-900"
            />
            <TextInput
              value={logDesc}
              onChangeText={setLogDesc}
              placeholder="Details (Optional)"
              placeholderTextColor={COLORS.neutral[400]}
              multiline
              className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 mb-5 min-h-[80px] text-neutral-900"
            />
            <TouchableOpacity
              onPress={handleLogComplaint}
              disabled={creating}
              className="bg-primary-600 py-3.5 rounded-2xl items-center"
            >
              <Text className="text-white font-bold">{creating ? 'Saving...' : 'Create Ticket'}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
