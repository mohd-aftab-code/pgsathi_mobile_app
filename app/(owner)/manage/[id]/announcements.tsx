import React, { useMemo, useState } from 'react';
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
  Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter, useSegments } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Megaphone, Trash2, X, Users, ShieldCheck, Bell, MessageCircle } from 'lucide-react-native';
import {
  fetchManageAnnouncements,
  createManageAnnouncement,
  deleteManageAnnouncement,
} from '../../../../src/services/ownerService';
import { extractErrorMessage } from '../../../../src/services/api';
import { ScreenHeader, PropertySwitcher } from '../../../../src/components';
import { COLORS, SHADOWS } from '../../../../src/theme/tokens';
import { useOwnerStore } from '../../../../src/store/ownerStore';

type NoticeTab = 'ALL' | 'RECENT' | 'EARLIER';

export default function Announcements() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const segments = useSegments();
  const isManager = segments[0] === '(manager)';
  const roleTag = isManager ? 'Manager' : 'Owner';
  const setSelectedListingId = useOwnerStore((s) => s.setSelectedListingId);
  const listingIdStr = id ? String(id) : undefined;
  const queryClient = useQueryClient();

  const [activeTab, setActiveTab] = useState<NoticeTab>('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [audience, setAudience] = useState<'ALL' | 'ACTIVE'>('ALL');
  const [pushNotify, setPushNotify] = useState(true);
  const [whatsappNotify, setWhatsappNotify] = useState(false);
  const [saving, setSaving] = useState(false);

  const { data: items, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['pg-announcements', listingIdStr],
    queryFn: () => fetchManageAnnouncements(listingIdStr),
  });

  const filtered = useMemo(() => {
    const list = items || [];
    const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    if (activeTab === 'RECENT') {
      return list.filter((it: any) => new Date(it.createdAt).getTime() >= weekAgo);
    }
    if (activeTab === 'EARLIER') {
      return list.filter((it: any) => new Date(it.createdAt).getTime() < weekAgo);
    }
    return list;
  }, [items, activeTab]);

  const handleCreate = async () => {
    if (!message.trim()) return Alert.alert('Required', 'Please write a notice message for your tenants.');
    const resolvedTitle = title.trim() || message.trim().slice(0, 48);
    setSaving(true);
    try {
      await createManageAnnouncement({
        listingId: id ? parseInt(id as string, 10) : undefined,
        title: resolvedTitle,
        message: message.trim(),
      });
      setModalOpen(false);
      setTitle('');
      setMessage('');
      queryClient.invalidateQueries({ queryKey: ['pg-announcements'] });
    } catch (err: any) {
      Alert.alert('Error', extractErrorMessage(err, 'Failed to post notice'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (annId: number) => {
    Alert.alert('Delete Notice?', 'Remove this notice from resident feed?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteManageAnnouncement(annId);
            queryClient.invalidateQueries({ queryKey: ['pg-announcements'] });
          } catch (err: any) {
            Alert.alert('Error', extractErrorMessage(err, 'Failed to delete notice'));
          }
        },
      },
    ]);
  };

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top', 'bottom']}>
      <ScreenHeader
        title="Notices"
        subtitle="Broadcast PG rules, updates & announcements"
        rightSlot={
          <View className="bg-primary-50 border border-primary-100 px-3 py-1 rounded-full">
            <Text className="text-xs font-bold text-primary-700">{roleTag}</Text>
          </View>
        }
      />

      {!isManager && (
        <PropertySwitcher
          variant="bar"
          allowAll={false}
          valueId={Number(id) || undefined}
          onSelectProperty={(pg) => {
            if (pg && String(pg.id) !== String(id)) {
              setSelectedListingId(pg.id);
              router.replace(`/(owner)/manage/${pg.id}/announcements` as any);
            }
          }}
        />
      )}

      {/* Underline Tabs matching Screenshot 1 */}
      <View className="bg-white border-b border-neutral-200 flex-row px-5">
        {[
          { key: 'ALL' as NoticeTab, label: 'All Notices' },
          { key: 'RECENT' as NoticeTab, label: 'This Week' },
          { key: 'EARLIER' as NoticeTab, label: 'Earlier' },
        ].map((t) => {
          const active = activeTab === t.key;
          return (
            <TouchableOpacity
              key={t.key}
              onPress={() => setActiveTab(t.key)}
              className={`flex-1 py-3 items-center border-b-2 ${active ? 'border-primary-600' : 'border-transparent'}`}
            >
              <Text className={`text-xs font-bold ${active ? 'text-primary-700' : 'text-neutral-500'}`}>
                {t.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {isLoading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color={COLORS.primary[600]} />
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id.toString()}
          refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => { refetch(); }} />}
          contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
          ListEmptyComponent={
            <View className="items-center justify-center py-20 px-6">
              <View className="w-20 h-20 rounded-full bg-primary-50 border border-primary-100 items-center justify-center mb-4">
                <Megaphone size={30} color={COLORS.primary[600]} />
              </View>
              <Text className="text-lg font-black text-neutral-900 mb-1">
                {activeTab === 'EARLIER' ? 'No earlier notices' : 'No notices posted yet'}
              </Text>
              <Text className="text-xs text-neutral-500 text-center leading-5">
                Announcements & rules you publish will appear here for tenants.
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <View className="bg-white p-4 rounded-3xl mb-3 border border-neutral-200/80" style={SHADOWS.card}>
              <View className="flex-row justify-between items-start mb-2">
                <View className="flex-row items-center gap-2.5 flex-1 pr-2">
                  <View className="w-9 h-9 rounded-xl bg-primary-50 border border-primary-100 items-center justify-center">
                    <Megaphone size={16} color={COLORS.primary[600]} />
                  </View>
                  <Text className="text-base font-black text-neutral-900 flex-1" numberOfLines={1}>
                    {item.title}
                  </Text>
                </View>
                <TouchableOpacity onPress={() => handleDelete(item.id)} className="p-1.5 bg-red-50 rounded-xl">
                  <Trash2 size={15} color="#dc2626" />
                </TouchableOpacity>
              </View>
              <Text className="text-sm text-neutral-600 leading-5 mb-2.5">{item.message}</Text>
              <Text className="text-[11px] font-semibold text-neutral-400">
                {item.listing?.title || 'All Properties'} • {new Date(item.createdAt).toLocaleDateString('en-IN')}
              </Text>
            </View>
          )}
        />
      )}

      {/* Floating "+ New Notice" Pill matching Screenshot 1 */}
      <TouchableOpacity
        onPress={() => setModalOpen(true)}
        style={SHADOWS.elevated}
        className="absolute bottom-6 right-5 bg-primary-600 px-5 py-3.5 rounded-2xl flex-row items-center gap-2"
      >
        <Plus size={18} color="#fff" />
        <Text className="text-white font-black text-sm">New Notice</Text>
      </TouchableOpacity>

      {/* New Notice Modal matching Screenshots 51-56 */}
      <Modal visible={modalOpen} animationType="slide" transparent>
        <View className="flex-1 bg-black/50 justify-end">
          <View className="bg-canvas rounded-t-3xl p-5 pb-8 max-h-[90%]">
            <View className="flex-row justify-between items-center mb-4">
              <Text className="text-lg font-black text-neutral-900">New notice</Text>
              <TouchableOpacity onPress={() => setModalOpen(false)} className="w-9 h-9 rounded-full bg-white items-center justify-center">
                <X size={20} color={COLORS.neutral[800]} />
              </TouchableOpacity>
            </View>

            <View className="bg-white rounded-3xl p-4 border border-neutral-200/80 mb-3.5" style={SHADOWS.card}>
              <Text className="text-xs font-black text-neutral-900 mb-2">Notice Title</Text>
              <TextInput
                value={title}
                onChangeText={setTitle}
                placeholder="e.g. Water Tank Cleaning Tomorrow"
                placeholderTextColor={COLORS.neutral[400]}
                className="bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 py-2.5 mb-3 text-neutral-900 font-semibold"
              />
              <Text className="text-xs font-black text-neutral-900 mb-2">Message *</Text>
              <TextInput
                value={message}
                onChangeText={(t) => setMessage(t.slice(0, 1000))}
                placeholder="Write your announcement for tenants..."
                placeholderTextColor={COLORS.neutral[400]}
                multiline
                textAlignVertical="top"
                className="bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 py-3 min-h-[100px] text-neutral-900"
              />
              <Text className="text-right text-[11px] text-neutral-400 mt-1.5">{message.length}/1000</Text>
            </View>

            <View className="bg-white rounded-3xl p-4 border border-neutral-200/80 mb-3.5" style={SHADOWS.card}>
              <Text className="text-xs font-black text-neutral-900 mb-2.5">Who should see it?</Text>
              <View className="flex-row bg-neutral-100 p-1 rounded-2xl">
                <TouchableOpacity
                  onPress={() => setAudience('ALL')}
                  className={`flex-1 py-2.5 rounded-xl flex-row items-center justify-center gap-1.5 ${
                    audience === 'ALL' ? 'bg-primary-600' : 'bg-transparent'
                  }`}
                >
                  <Users size={14} color={audience === 'ALL' ? '#fff' : COLORS.neutral[600]} />
                  <Text className={`text-xs font-bold ${audience === 'ALL' ? 'text-white' : 'text-neutral-600'}`}>
                    All tenants
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => setAudience('ACTIVE')}
                  className={`flex-1 py-2.5 rounded-xl flex-row items-center justify-center gap-1.5 ${
                    audience === 'ACTIVE' ? 'bg-primary-600' : 'bg-transparent'
                  }`}
                >
                  <ShieldCheck size={14} color={audience === 'ACTIVE' ? '#fff' : COLORS.neutral[600]} />
                  <Text className={`text-xs font-bold ${audience === 'ACTIVE' ? 'text-white' : 'text-neutral-600'}`}>
                    Active only
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            <View className="bg-white rounded-3xl p-4 border border-neutral-200/80 mb-5" style={SHADOWS.card}>
              <Text className="text-xs font-black text-neutral-900 mb-2.5">Notify tenants</Text>
              <View className="flex-row items-center justify-between py-2 border-b border-neutral-100">
                <View className="flex-row items-center gap-2.5">
                  <View className="w-8 h-8 rounded-xl bg-primary-50 items-center justify-center">
                    <Bell size={15} color={COLORS.primary[600]} />
                  </View>
                  <Text className="text-xs font-bold text-neutral-800">Push notification</Text>
                </View>
                <Switch value={pushNotify} onValueChange={setPushNotify} trackColor={{ true: COLORS.success }} />
              </View>
              <View className="flex-row items-center justify-between pt-2">
                <View className="flex-row items-center gap-2.5">
                  <View className="w-8 h-8 rounded-xl bg-green-50 items-center justify-center">
                    <MessageCircle size={15} color={COLORS.success} />
                  </View>
                  <Text className="text-xs font-bold text-neutral-800">Include on resident feed</Text>
                </View>
                <Switch value={whatsappNotify} onValueChange={setWhatsappNotify} trackColor={{ true: COLORS.success }} />
              </View>
            </View>

            <TouchableOpacity
              onPress={handleCreate}
              disabled={saving}
              className="bg-primary-600 py-4 rounded-2xl items-center"
            >
              <Text className="text-white font-black text-sm">{saving ? 'Publishing...' : 'Publish notice'}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
