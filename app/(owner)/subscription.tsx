import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, Linking, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CheckCircle2, Award, Check, Star } from 'lucide-react-native';
import { useQuery } from '@tanstack/react-query';
import { fetchOwnerSubscription } from '../../src/services/ownerService';
import { WEB_URL } from '../../src/services/api';
import { ScreenHeader } from '../../src/components';
import { COLORS, SHADOWS } from '../../src/theme/tokens';

export default function Subscription() {
  const [selectedPlanId, setSelectedPlanId] = useState<number | null>(null);

  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['owner-subscription'],
    queryFn: fetchOwnerSubscription,
  });

  const sub = data?.currentSubscription;
  const plans = data?.plans || [];
  const invoices = data?.invoices || [];
  const usage = data?.usage || { listings: 0, tenants: 0 };

  const activePlan = plans.find((p: any) => p.id === selectedPlanId) || plans[0];

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top', 'bottom']}>
      <ScreenHeader
        title="Choose Plan"
        subtitle={sub?.plan?.name ? `Current: ${sub.plan.name}` : `Tier: ${data?.tier || 'FREE'}`}
      />

      {isLoading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color={COLORS.primary[600]} />
        </View>
      ) : (
        <>
          <ScrollView
            className="flex-1 px-5 pt-4"
            showsVerticalScrollIndicator={false}
            refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => { refetch(); }} />}
          >
            {/* PG Sathi Pro Feature Hero Card matching Screenshot 47 */}
            <View className="bg-white rounded-3xl p-5 mb-5 border border-neutral-200/80" style={SHADOWS.card}>
              <View className="flex-row items-center gap-3 mb-2">
                <View className="w-11 h-11 rounded-2xl bg-primary-50 items-center justify-center border border-primary-100">
                  <Award size={22} color={COLORS.primary[600]} />
                </View>
                <View className="flex-1">
                  <Text className="text-xl font-black text-neutral-900">PG Sathi Pro</Text>
                  <Text className="text-xs text-primary-700 font-bold">
                    Used: {usage.listings} PGs · {usage.tenants} Tenants
                  </Text>
                </View>
              </View>
              <Text className="text-xs text-neutral-500 mb-4 leading-5">
                Unlock unlimited beds, rent billing & everything you need to run your PG professionally
              </Text>

              {[
                'Unlimited beds and tenants',
                'Tenant, room type and bed management',
                'Rent collection with auto-generated digital invoices',
                'Notices and 1-click WhatsApp reminders to tenants',
                'Revenue, expenses & occupancy analytics dashboard',
              ].map((feat) => (
                <View key={feat} className="flex-row items-start gap-2.5 mb-2.5">
                  <CheckCircle2 size={16} color={COLORS.success} />
                  <Text className="text-xs font-medium text-neutral-700 flex-1">{feat}</Text>
                </View>
              ))}
            </View>

            <Text className="text-base font-black text-neutral-900 mb-3">Pick your plan</Text>
            {plans.map((p: any, idx: number) => {
              const isSelected = activePlan ? p.id === activePlan.id : idx === 0;
              const isBestValue = p.name?.toLowerCase().includes('pro') || p.name?.toLowerCase().includes('year') || idx === plans.length - 1;
              return (
                <TouchableOpacity
                  key={p.id}
                  activeOpacity={0.85}
                  onPress={() => setSelectedPlanId(p.id)}
                  className={`bg-white p-5 rounded-3xl mb-3.5 border-2 flex-row items-center justify-between ${
                    isSelected ? 'border-primary-600' : 'border-neutral-200/80'
                  }`}
                  style={SHADOWS.card}
                >
                  <View className="flex-1 pr-3">
                    <View className="flex-row items-center gap-2 mb-1">
                      <Text className="text-base font-black text-neutral-900">{p.name}</Text>
                      {isBestValue ? (
                        <View className="bg-primary-600 px-2.5 py-0.5 rounded-full flex-row items-center gap-1">
                          <Star size={10} color="#fff" fill="#fff" />
                          <Text className="text-[10px] font-bold text-white">Best Value</Text>
                        </View>
                      ) : p.tagline ? (
                        <View className="bg-neutral-100 px-2.5 py-0.5 rounded-full">
                          <Text className="text-[10px] font-bold text-neutral-600">{p.tagline}</Text>
                        </View>
                      ) : null}
                    </View>
                    <Text className="text-3xl font-black text-primary-700 my-1">₹{p.price}</Text>
                    <Text className="text-xs text-neutral-500">
                      Up to {p.maxListings === -1 ? 'Unlimited' : p.maxListings} PGs ·{' '}
                      {p.maxTenants === -1 ? 'Unlimited' : p.maxTenants} Tenants
                    </Text>
                  </View>

                  <View
                    className={`w-7 h-7 rounded-full items-center justify-center border-2 ${
                      isSelected ? 'bg-primary-600 border-primary-600' : 'border-neutral-300 bg-white'
                    }`}
                  >
                    {isSelected && <Check size={14} color="#fff" />}
                  </View>
                </TouchableOpacity>
              );
            })}

            <Text className="text-base font-black text-neutral-900 mt-4 mb-3">Billing History</Text>
            {invoices.length === 0 ? (
              <View className="bg-white p-6 rounded-2xl border border-neutral-200/80 items-center mb-10" style={SHADOWS.card}>
                <Text className="text-neutral-400 text-sm">No invoices generated yet.</Text>
              </View>
            ) : (
              invoices.map((inv: any) => (
                <View key={inv.id} className="bg-white p-4 rounded-2xl mb-3 border border-neutral-200/80 flex-row justify-between items-center" style={SHADOWS.card}>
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
                      <CheckCircle2 size={12} color={COLORS.success} />
                      <Text className="text-[10px] font-bold text-green-700 ml-1">{inv.status}</Text>
                    </View>
                  </View>
                </View>
              ))
            )}
            <View className="h-6" />
          </ScrollView>

          <View className="px-5 py-3.5 bg-white border-t border-neutral-200">
            <View className="flex-row justify-between items-center mb-2.5">
              <Text className="text-xs font-semibold text-neutral-500">
                {activePlan ? `${activePlan.name} plan` : 'Manage Subscription'}
              </Text>
              <Text className="text-sm font-black text-neutral-900">
                {activePlan ? `₹${activePlan.price}/mo` : ''}
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => {
                const slug = activePlan?.slug ? `?plan=${encodeURIComponent(activePlan.slug)}` : '';
                Linking.openURL(`${WEB_URL}/dashboard/owner/subscription/checkout${slug}`);
              }}
              className="bg-primary-600 py-3.5 rounded-2xl items-center"
            >
              <Text className="text-white font-black text-sm">
                {activePlan ? `Upgrade to ${activePlan.name}` : 'Manage Billing'}
              </Text>
            </TouchableOpacity>
          </View>
        </>
      )}
    </SafeAreaView>
  );
}
