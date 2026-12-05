import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, Share, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Share2, MousePointerClick, UserCheck, BadgeCheck, IndianRupee } from 'lucide-react-native';
import { useQuery } from '@tanstack/react-query';
import { fetchPartnerDashboard } from '../../src/services/partnerService';
import { ScreenHeader } from '../../src/components';
import { COLORS, SHADOWS } from '../../src/theme/tokens';

export default function PartnerReferrals() {
  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['partner-dashboard'],
    queryFn: fetchPartnerDashboard,
  });

  const partner = data?.partner;
  const funnel = data?.funnel || {};

  const handleShare = async () => {
    if (!partner?.referralLink) return;
    await Share.share({
      message: `Join PGSathi to list & manage your PG! Use my partner referral link: ${partner.referralLink}`,
    });
  };

  return (
    <SafeAreaView edges={['top', 'bottom']} className="flex-1 bg-canvas">
      <ScreenHeader title="Referral Funnel" subtitle="Share your link and track conversion" />

      {isLoading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#7c3aed" />
        </View>
      ) : (
        <ScrollView
          className="flex-1 p-5"
          refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => { refetch(); }} />}
        >
          <View className="bg-violet-700 rounded-3xl p-6 mb-6">
            <Text className="text-violet-200 text-xs font-bold uppercase mb-1">Partner Referral Code</Text>
            <Text className="text-white text-3xl font-black tracking-widest mb-3">
              {partner?.partnerCode || '---'}
            </Text>
            <Text className="text-violet-100 text-xs mb-5" numberOfLines={2}>
              {partner?.referralLink}
            </Text>
            <TouchableOpacity onPress={handleShare} className="bg-white py-3.5 rounded-xl flex-row items-center justify-center gap-2">
              <Share2 size={18} color="#6d28d9" />
              <Text className="text-violet-700 font-bold">Share Referral Link</Text>
            </TouchableOpacity>
          </View>

          <View className="flex-row flex-wrap justify-between">
            <View className="bg-white w-[48%] p-4 rounded-2xl mb-4 border border-neutral-200/80" style={SHADOWS.card}>
              <MousePointerClick size={20} color="#2563eb" />
              <Text className="text-2xl font-black text-neutral-900 mt-2">{funnel.clicks ?? 0}</Text>
              <Text className="text-xs font-bold text-neutral-500 mt-0.5">Link Clicks</Text>
            </View>
            <View className="bg-white w-[48%] p-4 rounded-2xl mb-4 border border-neutral-200/80" style={SHADOWS.card}>
              <UserCheck size={20} color={COLORS.primary[600]} />
              <Text className="text-2xl font-black text-neutral-900 mt-2">{funnel.signups ?? 0}</Text>
              <Text className="text-xs font-bold text-neutral-500 mt-0.5">Signups ({funnel.clickToSignup ?? 0}%)</Text>
            </View>
            <View className="bg-white w-[48%] p-4 rounded-2xl mb-4 border border-neutral-200/80" style={SHADOWS.card}>
              <BadgeCheck size={20} color="#16a34a" />
              <Text className="text-2xl font-black text-neutral-900 mt-2">{funnel.paidOwners ?? 0}</Text>
              <Text className="text-xs font-bold text-neutral-500 mt-0.5">Paid Owners ({funnel.signupToPaid ?? 0}%)</Text>
            </View>
            <View className="bg-white w-[48%] p-4 rounded-2xl mb-4 border border-neutral-200/80" style={SHADOWS.card}>
              <IndianRupee size={20} color="#ea580c" />
              <Text className="text-2xl font-black text-neutral-900 mt-2">₹{(funnel.earned ?? 0).toLocaleString('en-IN')}</Text>
              <Text className="text-xs font-bold text-neutral-500 mt-0.5">Total Commission</Text>
            </View>
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
