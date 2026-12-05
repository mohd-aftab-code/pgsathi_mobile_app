import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, Linking, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { CheckCircle2, Zap, ExternalLink } from 'lucide-react-native';
import { useQuery } from '@tanstack/react-query';
import { fetchOwnerSubscription } from '../../src/services/ownerService';
import { WEB_URL } from '../../src/services/api';
import { ScreenHeader } from '../../src/components';
import { COLORS, GRADIENTS, SHADOWS } from '../../src/theme/tokens';

export default function Subscription() {

  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['owner-subscription'],
    queryFn: fetchOwnerSubscription,
  });

  const sub = data?.currentSubscription;
  const plans = data?.plans || [];
  const invoices = data?.invoices || [];
  const usage = data?.usage || { listings: 0, tenants: 0 };

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top']}>
      <ScreenHeader title="Subscription & Plans" subtitle="Manage billing & plan limits" />

      {isLoading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color={COLORS.primary[600]} />
        </View>
      ) : (
        <ScrollView
          className="flex-1 px-5 pt-5"
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => { refetch(); }} />}
        >
          <LinearGradient
            colors={[...GRADIENTS.darkCard]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{ borderRadius: 24, padding: 24, marginBottom: 24, ...SHADOWS.elevated }}
          >
            <View className="bg-primary-600/30 border border-primary-400/30 self-start px-3 py-1 rounded-full mb-3">
              <Text className="text-primary-200 text-xs font-bold uppercase tracking-wider">
                {data?.tier || 'FREE'}
              </Text>
            </View>

            <Text className="text-3xl font-black text-white mb-1">
              {sub?.plan?.name || (data?.trial?.active ? 'Free Trial' : 'Starter Plan')}
            </Text>
            <Text className="text-neutral-400 text-sm mb-4">
              {sub?.endDate
                ? `Valid until ${new Date(sub.endDate).toLocaleDateString('en-IN')}`
                : 'Upgrade to unlock PG Manager, unlimited tenants & staff accounts.'}
            </Text>

            <View className="flex-row gap-4 bg-white/10 rounded-2xl p-3.5 mb-5">
              <View className="flex-1">
                <Text className="text-neutral-300 text-xs">Listings Used</Text>
                <Text className="text-white font-black text-lg">
                  {usage.listings} / {sub?.plan?.maxListings === -1 ? '∞' : sub?.plan?.maxListings ?? 1}
                </Text>
              </View>
              <View className="flex-1">
                <Text className="text-neutral-300 text-xs">Tenants Used</Text>
                <Text className="text-white font-black text-lg">
                  {usage.tenants} / {sub?.plan?.maxTenants === -1 ? '∞' : sub?.plan?.maxTenants ?? 5}
                </Text>
              </View>
            </View>

            <TouchableOpacity
              onPress={() => Linking.openURL(`${WEB_URL}/dashboard/owner/subscription`)}
              className="bg-white py-3.5 rounded-xl flex-row items-center justify-center gap-2"
            >
              <Zap size={16} color={COLORS.neutral[900]} />
              <Text className="text-neutral-900 font-bold">Upgrade / Manage Billing</Text>
              <ExternalLink size={14} color={COLORS.neutral[900]} />
            </TouchableOpacity>
          </LinearGradient>

          <Text className="text-lg font-black text-neutral-900 mb-3">Available Plans</Text>
          {plans.map((p: any) => (
            <View key={p.id} className="bg-white p-4 rounded-2xl mb-3 border border-neutral-200/80" style={SHADOWS.card}>
              <View className="flex-row justify-between items-center mb-1">
                <Text className="text-base font-black text-neutral-900">{p.name}</Text>
                <Text className="text-lg font-black text-primary-700">₹{p.price}/mo</Text>
              </View>
              {p.tagline && <Text className="text-xs text-neutral-500 mb-2">{p.tagline}</Text>}
              <View className="flex-row gap-3">
                <Text className="text-xs font-semibold text-neutral-700">
                  • {p.maxListings === -1 ? 'Unlimited' : p.maxListings} PGs
                </Text>
                <Text className="text-xs font-semibold text-neutral-700">
                  • {p.maxTenants === -1 ? 'Unlimited' : p.maxTenants} Tenants
                </Text>
              </View>
            </View>
          ))}

          <Text className="text-lg font-black text-neutral-900 mt-4 mb-3">Billing History</Text>
          {invoices.length === 0 ? (
            <View className="bg-white p-6 rounded-2xl border border-neutral-100 items-center mb-10">
              <Text className="text-neutral-400 text-sm">No invoices generated yet.</Text>
            </View>
          ) : (
            invoices.map((inv: any) => (
              <View key={inv.id} className="bg-white p-4 rounded-2xl mb-3 border border-neutral-100 flex-row justify-between items-center">
                <View>
                  <Text className="text-sm font-bold text-neutral-900">
                    {inv.subscription?.plan?.name || 'Plan'} ({inv.billingCycle})
                  </Text>
                  <Text className="text-xs text-neutral-500 mt-0.5">
                    {new Date(inv.createdAt).toLocaleDateString('en-IN')}
                  </Text>
                </View>
                <View className="items-end">
                  <Text className="text-base font-black text-neutral-900">₹{inv.amount}</Text>
                  <View className="flex-row items-center mt-0.5">
                    <CheckCircle2 size={12} color="#16a34a" />
                    <Text className="text-[10px] font-bold text-green-700 ml-1">{inv.status}</Text>
                  </View>
                </View>
              </View>
            ))
          )}
          <View className="h-8" />
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
