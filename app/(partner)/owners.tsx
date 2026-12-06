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
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { User, Phone, Plus, X, MessageCircle } from 'lucide-react-native';
import { fetchPartnerOwners, createPartnerOwner } from '../../src/services/partnerService';
import { buildWhatsAppUrl, extractErrorMessage } from '../../src/services/api';
import { ScreenHeader, EmptyState } from '../../src/components';
import { COLORS, SHADOWS } from '../../src/theme/tokens';

export default function PartnerOwnersScreen() {
  const queryClient = useQueryClient();

  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('');
  const [saving, setSaving] = useState(false);

  const { data: owners, isLoading, error, refetch, isRefetching } = useQuery({
    queryKey: ['partner-owners'],
    queryFn: fetchPartnerOwners,
  });

  const handleAddOwner = async () => {
    if (name.trim().length < 2 || phone.replace(/\D/g, '').length !== 10 || !email.includes('@')) {
      return Alert.alert('Invalid Input', 'Name, 10-digit phone, and valid email are required.');
    }
    setSaving(true);
    try {
      const res = await createPartnerOwner({
        name: name.trim(),
        phone: phone.replace(/\D/g, ''),
        email: email.trim().toLowerCase(),
        city: city.trim() || undefined,
      });
      setModalOpen(false);
      setName('');
      setPhone('');
      setEmail('');
      setCity('');
      queryClient.invalidateQueries({ queryKey: ['partner-owners'] });
      queryClient.invalidateQueries({ queryKey: ['partner-dashboard'] });
      const creds = res.data?.credentials;
      Alert.alert(
        'Owner Registered!',
        creds
          ? `Phone: ${creds.phone}\nTemp Password: ${creds.password}\n\nShare these credentials with the owner.`
          : res.message || 'Owner added successfully.'
      );
    } catch (err: any) {
      Alert.alert('Error', extractErrorMessage(err, 'Failed to register owner'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top']}>
      <ScreenHeader
        title="Referred Owners"
        subtitle={`${(owners || []).length} owners`}
        rightSlot={
          <TouchableOpacity
            onPress={() => setModalOpen(true)}
            className="bg-primary-600 w-10 h-10 rounded-full items-center justify-center"
            style={SHADOWS.card}
          >
            <Plus size={20} color="#fff" />
          </TouchableOpacity>
        }
      />

      {isLoading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color={COLORS.primary[600]} />
        </View>
      ) : error ? (
        <View className="flex-1 justify-center items-center px-6">
          <Text className="text-red-500 text-center font-bold">
            {extractErrorMessage(error, 'Partner approval required or failed to load.')}
          </Text>
        </View>
      ) : (
        <FlatList
          data={owners || []}
          keyExtractor={(item) => item.id.toString()}
          refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => { refetch(); }} />}
          contentContainerStyle={{ padding: 16 }}
          ListEmptyComponent={
            <EmptyState
              icon={<User size={28} color={COLORS.primary[600]} />}
              title="No Referred Owners Yet"
              description="Tap + to onboard a PG owner and start earning commission."
              actionLabel="Add Owner"
              onAction={() => setModalOpen(true)}
            />
          }
          renderItem={({ item }) => (
            <View
              className="bg-white rounded-2xl p-3.5 mb-2.5 border border-neutral-200/80 flex-row items-center"
              style={SHADOWS.card}
            >
              <View className="w-10 h-10 bg-blue-50 rounded-full items-center justify-center mr-3 border border-blue-100">
                <User size={18} color="#3b82f6" />
              </View>
              <View className="flex-1 pr-2">
                <Text className="font-bold text-neutral-900 text-sm" numberOfLines={1}>{item.name}</Text>
                <View className="flex-row items-center gap-3 mt-1">
                  {item.phone ? (
                    <>
                      <TouchableOpacity onPress={() => Linking.openURL(`tel:${item.phone}`)} className="flex-row items-center gap-1">
                        <Phone size={11} color="#2563eb" />
                        <Text className="text-[11px] text-blue-600 font-semibold">{item.phone}</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() => {
                          const waUrl = buildWhatsAppUrl(item.phone, `Namaste ${item.name}, checking in from PGSathi Partner team!`);
                          if (waUrl) Linking.openURL(waUrl);
                        }}
                        className="flex-row items-center gap-1"
                      >
                        <MessageCircle size={11} color="#15803d" />
                        <Text className="text-[11px] text-green-700 font-semibold">WA</Text>
                      </TouchableOpacity>
                    </>
                  ) : (
                    <Text className="text-[11px] text-neutral-500">{item.email}</Text>
                  )}
                </View>
                <Text className="text-[10px] text-neutral-400 mt-0.5">
                  Joined {new Date(item.createdAt).toLocaleDateString('en-IN')}
                </Text>
              </View>
              <View className="items-end">
                <View className={`px-2 py-0.5 rounded-md mb-1 ${item.plan ? 'bg-green-50' : 'bg-neutral-100'}`}>
                  <Text className={`text-[10px] font-bold ${item.plan ? 'text-green-700' : 'text-neutral-600'}`}>
                    {item.plan ? item.plan.name : 'FREE'}
                  </Text>
                </View>
                <Text className="text-xs font-bold text-neutral-900">{item.pgCount} PGs</Text>
              </View>
            </View>
          )}
        />
      )}

      <Modal visible={modalOpen} animationType="slide" transparent>
        <View className="flex-1 bg-black/50 justify-end">
          <View className="bg-white rounded-t-3xl p-6">
            <View className="flex-row justify-between items-center mb-4">
              <Text className="text-lg font-black text-neutral-900">Register New PG Owner</Text>
              <TouchableOpacity onPress={() => setModalOpen(false)}><X size={22} color="#171717" /></TouchableOpacity>
            </View>
            <TextInput value={name} onChangeText={setName} placeholder="Owner Full Name *" className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 mb-3" />
            <TextInput value={phone} onChangeText={(t) => setPhone(t.replace(/\D/g, ''))} maxLength={10} keyboardType="numeric" placeholder="10-digit Phone *" className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 mb-3" />
            <TextInput value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" placeholder="Owner Email *" className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 mb-3" />
            <TextInput value={city} onChangeText={setCity} placeholder="City (Optional)" className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 mb-5" />
            <TouchableOpacity onPress={handleAddOwner} disabled={saving} className="bg-blue-600 py-3.5 rounded-xl items-center">
              <Text className="text-white font-bold">{saving ? 'Creating...' : 'Register Owner'}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
