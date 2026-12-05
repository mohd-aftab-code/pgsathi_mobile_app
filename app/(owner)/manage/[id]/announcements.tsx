import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  Modal,
  TextInput,
  Alert,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Megaphone, Trash2, X } from 'lucide-react-native';
import {
  fetchManageAnnouncements,
  createManageAnnouncement,
  deleteManageAnnouncement,
} from '../../../../src/services/ownerService';
import { extractErrorMessage } from '../../../../src/services/api';
import { ScreenHeader, EmptyState } from '../../../../src/components';
import { COLORS, SHADOWS } from '../../../../src/theme/tokens';

export default function Announcements() {
  const { id } = useLocalSearchParams();
  const listingIdStr = id ? String(id) : undefined;
  const queryClient = useQueryClient();

  const [modalOpen, setModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);

  const { data: items, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['pg-announcements', listingIdStr],
    queryFn: () => fetchManageAnnouncements(listingIdStr),
  });

  const handleCreate = async () => {
    if (!title.trim() || !message.trim()) return Alert.alert('Required', 'Title and message are required.');
    setSaving(true);
    try {
      await createManageAnnouncement({
        listingId: id ? parseInt(id as string, 10) : undefined,
        title: title.trim(),
        message: message.trim(),
      });
      setModalOpen(false);
      setTitle('');
      setMessage('');
      queryClient.invalidateQueries({ queryKey: ['pg-announcements'] });
    } catch (err: any) {
      Alert.alert('Error', extractErrorMessage(err, 'Failed to post announcement'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (annId: number) => {
    try {
      await deleteManageAnnouncement(annId);
      queryClient.invalidateQueries({ queryKey: ['pg-announcements'] });
    } catch (err: any) {
      Alert.alert('Error', extractErrorMessage(err, 'Failed to delete announcement'));
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top']}>
      <ScreenHeader
        title="Announcements"
        subtitle="Broadcast updates & notices to tenants"
        rightSlot={
          <TouchableOpacity
            onPress={() => setModalOpen(true)}
            className="bg-violet-600 w-10 h-10 rounded-full items-center justify-center"
          >
            <Plus size={22} color="#fff" />
          </TouchableOpacity>
        }
      />

      {isLoading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#7c3aed" />
        </View>
      ) : (
        <FlatList
          data={items || []}
          keyExtractor={(item) => item.id.toString()}
          refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => { refetch(); }} />}
          contentContainerStyle={{ padding: 20 }}
          ListEmptyComponent={
            <EmptyState
              icon={<Megaphone size={28} color={COLORS.primary[600]} />}
              title="No Announcements"
              description="Tap + above to broadcast a notice to tenants."
            />
          }
          renderItem={({ item }) => (
            <View className="bg-white p-4 rounded-2xl mb-3 border border-neutral-200/80" style={SHADOWS.card}>
              <View className="flex-row justify-between items-start mb-1.5">
                <Text className="text-base font-bold text-neutral-900 flex-1 pr-2">{item.title}</Text>
                <TouchableOpacity onPress={() => handleDelete(item.id)}>
                  <Trash2 size={16} color="#dc2626" />
                </TouchableOpacity>
              </View>
              <Text className="text-xs text-neutral-600 leading-5 mb-2">{item.message}</Text>
              <Text className="text-[10px] text-neutral-400">
                {item.listing?.title || 'All Properties'} • {new Date(item.createdAt).toLocaleDateString('en-IN')}
              </Text>
            </View>
          )}
        />
      )}

      <Modal visible={modalOpen} animationType="slide" transparent>
        <View className="flex-1 bg-black/50 justify-end">
          <View className="bg-white rounded-t-3xl p-6">
            <View className="flex-row justify-between items-center mb-4">
              <Text className="text-lg font-black text-neutral-900">Broadcast Notice</Text>
              <TouchableOpacity onPress={() => setModalOpen(false)}><X size={22} color="#171717" /></TouchableOpacity>
            </View>
            <TextInput value={title} onChangeText={setTitle} placeholder="Notice Title" className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 mb-3" />
            <TextInput value={message} onChangeText={setMessage} placeholder="Message for tenants..." multiline className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 mb-5 min-h-[100px]" />
            <TouchableOpacity onPress={handleCreate} disabled={saving} className="bg-violet-600 py-3.5 rounded-xl items-center">
              <Text className="text-white font-bold">{saving ? 'Posting...' : 'Publish Notice'}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
