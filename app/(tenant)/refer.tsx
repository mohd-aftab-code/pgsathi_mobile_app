import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Share, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Share2, Gift, Handshake } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { fetchAccountReferral, activateTenantPartner } from '../../src/services/listingService';
import { extractErrorMessage } from '../../src/services/api';
import { useAuthStore } from '../../src/store/authStore';
import { ScreenHeader } from '../../src/components';
import { COLORS, GRADIENTS, SHADOWS } from '../../src/theme/tokens';

export default function TenantReferScreen() {
  const router = useRouter();
  const { refreshProfile } = useAuthStore();
  const [activating, setActivating] = useState(false);

  const { data: refData, isLoading } = useQuery({
    queryKey: ['account-referral'],
    queryFn: fetchAccountReferral,
  });

  const handleShare = async () => {
    if (!refData?.link) return;
    await Share.share({
      message: `Join PGSathi using my referral link: ${refData.link}`,
    });
  };

  const handleActivatePartner = async () => {
    setActivating(true);
    try {
      const res = await activateTenantPartner();
      await refreshProfile();
      Alert.alert('Partner Activated!', res.message || 'You can now earn commissions by referring PG owners.', [
        { text: 'Open Partner Dashboard', onPress: () => router.replace('/(partner)') },
      ]);
    } catch (err: any) {
      Alert.alert('Error', extractErrorMessage(err, 'Could not activate partner mode'));
    } finally {
      setActivating(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top']}>
      <ScreenHeader title="Refer & Earn" subtitle="Invite friends & PG owners" />

      {isLoading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color={COLORS.primary[600]} />
        </View>
      ) : (
        <ScrollView className="flex-1 p-5">
          <LinearGradient
            colors={[...GRADIENTS.primary]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{ borderRadius: 24, padding: 24, marginBottom: 24, ...SHADOWS.elevated }}
          >
            <Gift size={32} color="#fff" />
            <Text className="text-white text-2xl font-black mt-3 mb-1">Your Referral Code</Text>
            <Text className="text-primary-100 text-xs mb-4">Share PGSathi with friends and PG owners</Text>
            <View className="bg-white/15 rounded-2xl p-4 flex-row justify-between items-center mb-4">
              <Text className="text-white font-black text-xl tracking-widest">{refData?.code || '---'}</Text>
              <TouchableOpacity onPress={handleShare} className="bg-white px-4 py-2 rounded-xl flex-row items-center gap-1.5">
                <Share2 size={14} color={COLORS.primary[700]} />
                <Text className="text-primary-700 font-bold text-xs">Share</Text>
              </TouchableOpacity>
            </View>
            <View className="flex-row justify-between pt-3 border-t border-white/20">
              <Text className="text-primary-100 text-xs font-bold">Clicks: {refData?.clicks || 0}</Text>
              <Text className="text-primary-100 text-xs font-bold">Signups: {refData?.signups || 0}</Text>
              <Text className="text-primary-100 text-xs font-bold">Converted: {refData?.converted || 0}</Text>
            </View>
          </LinearGradient>

          <View className="bg-white rounded-3xl p-5 border border-neutral-200/80" style={SHADOWS.card}>
            <View className="flex-row items-center gap-3 mb-3">
              <View className="w-11 h-11 rounded-full bg-emerald-50 items-center justify-center">
                <Handshake size={22} color="#10b981" />
              </View>
              <View className="flex-1">
                <Text className="font-black text-neutral-900 text-base">Become a PGSathi Partner</Text>
                <Text className="text-xs text-neutral-500">Onboard PG owners and earn recurring commission</Text>
              </View>
            </View>
            <TouchableOpacity
              onPress={handleActivatePartner}
              disabled={activating}
              className="bg-emerald-600 py-3.5 rounded-xl items-center mt-2"
            >
              <Text className="text-white font-bold">
                {activating ? 'Activating...' : 'Activate Partner Account'}
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
