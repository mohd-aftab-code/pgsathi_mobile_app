import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, Share, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Share2, Gift, Users } from 'lucide-react-native';
import { useQuery } from '@tanstack/react-query';
import { fetchAccountReferral } from '../../src/services/listingService';
import { useAuthStore } from '../../src/store/authStore';
import { ScreenHeader } from '../../src/components';
import { COLORS, GRADIENTS, SHADOWS } from '../../src/theme/tokens';

export default function OwnerReferScreen() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  const { data: refData, isLoading } = useQuery({
    queryKey: ['account-referral'],
    queryFn: fetchAccountReferral,
    enabled: isAuthenticated,
  });

  const handleShare = async () => {
    if (!refData?.link) return;
    await Share.share({
      message: `Manage your PG & get zero-brokerage tenant leads on PGSathi! Register via my referral link: ${refData.link}`,
    });
  };

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top']}>
      <ScreenHeader title="Refer & Earn" subtitle="Invite fellow PG owners" />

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
            style={{ borderRadius: 24, padding: 24, marginBottom: 20, ...SHADOWS.elevated }}
          >
            <Gift size={32} color="#fff" />
            <Text className="text-white text-2xl font-black mt-3 mb-1">Owner Referral Code</Text>
            <Text className="text-primary-100 text-xs mb-4">
              Share your referral link with other PG owners and earn subscription rewards
            </Text>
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
            <View className="flex-row items-center gap-3 mb-2">
              <View className="w-10 h-10 rounded-full bg-primary-50 items-center justify-center">
                <Users size={20} color={COLORS.primary[600]} />
              </View>
              <View className="flex-1">
                <Text className="font-black text-neutral-900 text-base">How Referral Rewards Work</Text>
                <Text className="text-xs text-neutral-500">Every owner who signs up with your link gets free trial benefits.</Text>
              </View>
            </View>
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
