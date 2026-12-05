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
  Linking,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Phone, X, Briefcase } from 'lucide-react-native';
import { fetchPartnerLeads, createPartnerLead, updatePartnerLead } from '../../../src/services/partnerService';
import { extractErrorMessage } from '../../../src/services/api';
import { ScreenHeader, EmptyState, StatusBadge } from '../../../src/components';
import { COLORS, SHADOWS } from '../../../src/theme/tokens';

const STAGES = ['NEW', 'CONTACTED', 'DEMO', 'NEGOTIATION', 'WON', 'LOST'];

export default function PartnerLeadsScreen() {
  const queryClient = useQueryClient();

  const [stageFilter, setStageFilter] = useState('');
  const [addModal, setAddModal] = useState(false);
  const [editLead, setEditLead] = useState<any>(null);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [pgName, setPgName] = useState('');
  const [city, setCity] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['partner-leads', stageFilter],
    queryFn: () => fetchPartnerLeads(stageFilter),
  });

  const leads = data?.data || [];

  const handleAdd = async () => {
    if (name.trim().length < 2 || phone.replace(/\D/g, '').length !== 10) {
      return Alert.alert('Invalid Input', 'Enter lead name and 10-digit phone number.');
    }
    setSaving(true);
    try {
      await createPartnerLead({
        name: name.trim(),
        phone: phone.replace(/\D/g, ''),
        pgName: pgName.trim() || undefined,
        city: city.trim() || undefined,
        notes: notes.trim() || undefined,
      });
      setAddModal(false);
      setName('');
      setPhone('');
      setPgName('');
      setCity('');
      setNotes('');
      queryClient.invalidateQueries({ queryKey: ['partner-leads'] });
    } catch (err: any) {
      Alert.alert('Error', extractErrorMessage(err, 'Failed to add lead'));
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateStage = async (stage: string) => {
    if (!editLead) return;
    try {
      await updatePartnerLead(editLead.id, { stage });
      setEditLead(null);
      queryClient.invalidateQueries({ queryKey: ['partner-leads'] });
    } catch (err: any) {
      Alert.alert('Error', extractErrorMessage(err, 'Failed to update lead'));
    }
  };

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-canvas">
      <ScreenHeader
        title="Partner Lead Pipeline"
        subtitle={`${leads.length} prospect${leads.length === 1 ? '' : 's'}`}
        showBack={false}
        rightSlot={
          <TouchableOpacity
            onPress={() => setAddModal(true)}
            className="bg-primary-600 w-10 h-10 rounded-xl items-center justify-center"
          >
            <Plus size={20} color="#fff" />
          </TouchableOpacity>
        }
      />

      <View className="px-4 py-3 bg-white border-b border-neutral-100">
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={['', ...STAGES]}
          keyExtractor={(s) => s || 'ALL'}
          renderItem={({ item }) => (
            <TouchableOpacity
              onPress={() => setStageFilter(item)}
              className={`mr-2 px-3.5 py-1.5 rounded-lg border ${stageFilter === item ? 'bg-primary-600 border-primary-600' : 'bg-white border-neutral-200'}`}
            >
              <Text className={`text-xs font-bold ${stageFilter === item ? 'text-white' : 'text-neutral-700'}`}>
                {item || 'ALL'}
              </Text>
            </TouchableOpacity>
          )}
        />
      </View>

      {isLoading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color={COLORS.primary[600]} />
        </View>
      ) : (
        <FlatList
          data={leads}
          keyExtractor={(item) => item.id.toString()}
          refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => { refetch(); }} />}
          contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
          ListEmptyComponent={
            <EmptyState
              icon={<Briefcase size={28} color={COLORS.primary[600]} />}
              title="No Leads in Pipeline"
              description="Tap + above to add a PG owner prospect and track conversion."
            />
          }
          renderItem={({ item }) => (
            <View
              className="bg-white rounded-2xl p-4 mb-3 border border-neutral-200/80"
              style={SHADOWS.card}
            >
              <View className="flex-row justify-between items-start mb-2">
                <View className="flex-1 pr-2">
                  <Text className="font-bold text-neutral-900 text-base">{item.name}</Text>
                  <Text className="text-xs text-neutral-500 mt-0.5">
                    {item.pgName ? `${item.pgName} • ` : ''}{item.city || item.phone}
                  </Text>
                </View>
                <StatusBadge label={item.stage || 'NEW'} />
              </View>
              {item.notes ? <Text className="text-xs text-neutral-600 mb-3">{item.notes}</Text> : null}
              <View className="flex-row justify-between items-center pt-2.5 border-t border-neutral-100">
                <TouchableOpacity
                  onPress={() => Linking.openURL(`tel:${item.phone}`)}
                  className="flex-row items-center bg-blue-50 border border-blue-100 px-3 py-1.5 rounded-xl"
                >
                  <Phone size={13} color="#1d4ed8" />
                  <Text className="text-xs font-bold text-blue-700 ml-1">{item.phone}</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => setEditLead(item)} className="bg-neutral-900 px-3.5 py-2 rounded-xl">
                  <Text className="text-white text-xs font-bold">Move Stage</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        />
      )}

      <Modal visible={addModal} animationType="slide" transparent>
        <View className="flex-1 bg-black/50 justify-end">
          <View className="bg-white rounded-t-3xl p-6">
            <View className="flex-row justify-between items-center mb-4">
              <Text className="text-lg font-black text-neutral-900">Add Prospect Lead</Text>
              <TouchableOpacity onPress={() => setAddModal(false)}><X size={22} color="#171717" /></TouchableOpacity>
            </View>
            <TextInput value={name} onChangeText={setName} placeholder="Owner Name *" placeholderTextColor={COLORS.neutral[400]} className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 mb-3 text-neutral-900" />
            <TextInput value={phone} onChangeText={(t) => setPhone(t.replace(/\D/g, ''))} maxLength={10} keyboardType="numeric" placeholder="10-digit Phone *" placeholderTextColor={COLORS.neutral[400]} className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 mb-3 text-neutral-900" />
            <TextInput value={pgName} onChangeText={setPgName} placeholder="PG Name (Optional)" placeholderTextColor={COLORS.neutral[400]} className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 mb-3 text-neutral-900" />
            <TextInput value={city} onChangeText={setCity} placeholder="City (Optional)" placeholderTextColor={COLORS.neutral[400]} className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 mb-3 text-neutral-900" />
            <TextInput value={notes} onChangeText={setNotes} placeholder="Follow-up notes..." placeholderTextColor={COLORS.neutral[400]} className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 mb-5 text-neutral-900" />
            <TouchableOpacity onPress={handleAdd} disabled={saving} className="bg-primary-600 py-3.5 rounded-xl items-center">
              <Text className="text-white font-bold">{saving ? 'Saving...' : 'Add Lead'}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal visible={!!editLead} animationType="slide" transparent>
        <View className="flex-1 bg-black/50 justify-end">
          <View className="bg-white rounded-t-3xl p-6">
            <View className="flex-row justify-between items-center mb-4">
              <Text className="text-lg font-black text-neutral-900">Move Lead Stage</Text>
              <TouchableOpacity onPress={() => setEditLead(null)}><X size={22} color="#171717" /></TouchableOpacity>
            </View>
            {STAGES.map((st) => (
              <TouchableOpacity
                key={st}
                onPress={() => handleUpdateStage(st)}
                className={`p-3.5 rounded-xl mb-2 border ${editLead?.stage === st ? 'bg-primary-50 border-primary-500' : 'bg-neutral-50 border-neutral-200'}`}
              >
                <Text className={`font-bold text-sm ${editLead?.stage === st ? 'text-primary-700' : 'text-neutral-800'}`}>{st}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
