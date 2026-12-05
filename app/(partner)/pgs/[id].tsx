import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Image,
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Phone, MessageCircle, MapPin, Save } from 'lucide-react-native';
import { fetchPartnerPgById, updatePartnerPg } from '../../../src/services/partnerService';
import { extractErrorMessage, resolveImageUrl, buildWhatsAppUrl } from '../../../src/services/api';
import { ScreenHeader, StatusBadge } from '../../../src/components';
import { COLORS, SHADOWS } from '../../../src/theme/tokens';

export default function PartnerPgDetailScreen() {
  const { id } = useLocalSearchParams();
  const pgId = String(Array.isArray(id) ? id[0] : id || '');
  const router = useRouter();
  const queryClient = useQueryClient();

  const { data: pg, isLoading, error } = useQuery({
    queryKey: ['partner-pg', pgId],
    queryFn: () => fetchPartnerPgById(pgId),
    enabled: Boolean(pgId),
  });

  const [title, setTitle] = useState('');
  const [landmark, setLandmark] = useState('');
  const [areaLocality, setAreaLocality] = useState('');
  const [genderAllowed, setGenderAllowed] = useState<'BOYS' | 'GIRLS' | 'COED'>('BOYS');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!pg) return;
    setTitle(pg.title || '');
    setLandmark(pg.landmark || '');
    setAreaLocality(pg.areaLocality || '');
    setGenderAllowed(pg.genderAllowed || 'BOYS');
    setDescription(pg.description || '');
  }, [pg]);

  const handleSave = async () => {
    if (title.trim().length < 3) {
      return Alert.alert('Invalid Title', 'PG title must be at least 3 characters.');
    }
    setSaving(true);
    try {
      await updatePartnerPg(pgId, {
        title: title.trim(),
        landmark: landmark.trim(),
        areaLocality: areaLocality.trim(),
        genderAllowed,
        description: description.trim(),
      });
      queryClient.invalidateQueries({ queryKey: ['partner-pg', pgId] });
      queryClient.invalidateQueries({ queryKey: ['partner-pgs'] });
      Alert.alert('Saved', 'PG listing details updated.', [{ text: 'OK', onPress: () => router.back() }]);
    } catch (err: any) {
      Alert.alert('Error', extractErrorMessage(err, 'Failed to update PG'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top', 'bottom']}>
      <ScreenHeader title={pg?.title || 'PG Details'} subtitle="View & edit referred property" />

      {isLoading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color={COLORS.primary[600]} />
        </View>
      ) : error || !pg ? (
        <View className="flex-1 justify-center items-center px-6">
          <Text className="text-red-500 font-bold text-center">Could not load PG details.</Text>
        </View>
      ) : (
        <ScrollView className="flex-1 px-5 pt-4" contentContainerStyle={{ paddingBottom: 40 }}>
          {Array.isArray(pg.photos) && pg.photos.length > 0 && (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-4">
              {pg.photos.map((url: string, idx: number) => (
                <Image
                  key={idx}
                  source={{
                    uri: resolveImageUrl(url, 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=600&q=80'),
                  }}
                  className="w-56 h-36 rounded-2xl mr-3 bg-neutral-200"
                  resizeMode="cover"
                />
              ))}
            </ScrollView>
          )}

          {/* Plan & Owner Summary */}
          <View className="bg-white rounded-3xl p-5 border border-neutral-200/80 mb-4" style={SHADOWS.card}>
            <View className="flex-row justify-between items-center mb-3">
              <StatusBadge label={pg.status || 'PENDING'} />
              <View className={`px-3 py-1 rounded-full ${pg.plan?.state === 'PAID' ? 'bg-green-50 border border-green-200' : 'bg-neutral-100'}`}>
                <Text className={`text-xs font-bold ${pg.plan?.state === 'PAID' ? 'text-green-700' : 'text-neutral-600'}`}>
                  {pg.plan?.name || 'Free'} Plan
                </Text>
              </View>
            </View>

            <View className="flex-row items-center mb-2">
              <MapPin size={14} color={COLORS.accent} />
              <Text className="text-xs text-neutral-600 ml-1.5 flex-1">
                {pg.address}{pg.city?.name ? `, ${pg.city.name}` : ''} {pg.pincode ? `- ${pg.pincode}` : ''}
              </Text>
            </View>

            <Text className="text-sm font-black text-primary-700 mb-3">
              ₹{(pg.priceMin || 0).toLocaleString('en-IN')}{pg.priceMax > pg.priceMin ? `–₹${pg.priceMax.toLocaleString('en-IN')}` : ''}/month
            </Text>

            <View className="pt-3 border-t border-neutral-100 flex-row items-center justify-between">
              <View>
                <Text className="text-[11px] font-bold text-neutral-400 uppercase">Owner</Text>
                <Text className="text-sm font-bold text-neutral-900">{pg.owner?.name || 'Owner'}</Text>
              </View>
              {pg.owner?.phone ? (
                <View className="flex-row gap-2">
                  <TouchableOpacity
                    onPress={() => Linking.openURL(`tel:${pg.owner.phone}`)}
                    className="w-10 h-10 bg-blue-50 rounded-xl items-center justify-center border border-blue-100"
                  >
                    <Phone size={16} color="#1d4ed8" />
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => {
                      const wa = buildWhatsAppUrl(pg.owner.phone, `Hi ${pg.owner.name}, following up on ${pg.title} on PGSathi.`);
                      if (wa) Linking.openURL(wa);
                    }}
                    className="w-10 h-10 bg-green-50 rounded-xl items-center justify-center border border-green-100"
                  >
                    <MessageCircle size={16} color="#15803d" />
                  </TouchableOpacity>
                </View>
              ) : null}
            </View>
          </View>

          {/* Editable PG Fields (matching app/api/partner/pgs/[id] PATCH) */}
          <View className="bg-white rounded-3xl p-5 border border-neutral-200/80 mb-5" style={SHADOWS.card}>
            <Text className="text-base font-black text-neutral-900 mb-4">Edit Property Info</Text>

            <Text className="text-xs font-bold text-neutral-600 mb-1.5">PG Title</Text>
            <TextInput
              value={title}
              onChangeText={setTitle}
              className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 h-12 mb-4 font-semibold text-neutral-900"
            />

            <Text className="text-xs font-bold text-neutral-600 mb-1.5">Gender Allowed</Text>
            <View className="flex-row gap-2 mb-4">
              {(['BOYS', 'GIRLS', 'COED'] as const).map((g) => (
                <TouchableOpacity
                  key={g}
                  onPress={() => setGenderAllowed(g)}
                  className={`flex-1 py-2.5 rounded-xl items-center border ${
                    genderAllowed === g ? 'bg-primary-600 border-primary-600' : 'bg-neutral-50 border-neutral-200'
                  }`}
                >
                  <Text className={`text-xs font-bold ${genderAllowed === g ? 'text-white' : 'text-neutral-700'}`}>{g}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text className="text-xs font-bold text-neutral-600 mb-1.5">Area / Locality</Text>
            <TextInput
              value={areaLocality}
              onChangeText={setAreaLocality}
              placeholder="e.g. Koramangala"
              className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 h-12 mb-4"
            />

            <Text className="text-xs font-bold text-neutral-600 mb-1.5">Landmark</Text>
            <TextInput
              value={landmark}
              onChangeText={setLandmark}
              placeholder="Near Metro / College"
              className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 h-12 mb-4"
            />

            <Text className="text-xs font-bold text-neutral-600 mb-1.5">Description</Text>
            <TextInput
              value={description}
              onChangeText={setDescription}
              multiline
              className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 min-h-[90px]"
            />
          </View>

          <TouchableOpacity
            onPress={handleSave}
            disabled={saving}
            className="bg-primary-600 py-4 rounded-2xl flex-row items-center justify-center gap-2"
            style={SHADOWS.elevated}
          >
            <Save size={18} color="#fff" />
            <Text className="text-white font-bold text-base">{saving ? 'Saving...' : 'Save Changes'}</Text>
          </TouchableOpacity>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
