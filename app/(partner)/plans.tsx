import React from 'react';
import { View, Text, ScrollView, ActivityIndicator, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { IndianRupee, Check, Sparkles } from 'lucide-react-native';
import { useQuery } from '@tanstack/react-query';
import { fetchPartnerPlans } from '../../src/services/partnerService';
import { ScreenHeader, EmptyState } from '../../src/components';
import { COLORS, SHADOWS } from '../../src/theme/tokens';

export default function PartnerPlansScreen() {
  const { data: plans, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['partner-plans'],
    queryFn: fetchPartnerPlans,
  });

  return (
    <SafeAreaView edges={['top', 'bottom']} className="flex-1 bg-canvas">
      <ScreenHeader title="Plans & Commissions" subtitle="Partner payout rates per owner plan" />

      {isLoading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color={COLORS.primary[600]} />
        </View>
      ) : (
        <ScrollView
          className="flex-1 p-5"
          contentContainerStyle={{ paddingBottom: 32 }}
          refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => { refetch(); }} />}
        >
          {(plans || []).length === 0 ? (
            <EmptyState
              icon={<Sparkles size={28} color={COLORS.primary[600]} />}
              title="No Plans Configured"
              description="Subscription plans and commission tiers will appear here."
            />
          ) : (
            (plans || []).map((plan: any) => {
              const commText =
                plan.partnerCommissionType === 'PERCENT'
                  ? `${plan.partnerCommissionValue}% commission`
                  : plan.partnerCommissionType === 'FIXED'
                  ? `₹${plan.partnerCommissionValue} fixed commission`
                  : 'No direct commission';
              const durText =
                plan.partnerCommissionMonths > 0
                  ? `for first ${plan.partnerCommissionMonths} months`
                  : '(lifetime recurring)';

              return (
                <View
                  key={plan.id}
                  className="bg-white rounded-3xl p-5 mb-4 border border-neutral-200/80"
                  style={SHADOWS.card}
                >
                  <View className="flex-row justify-between items-center mb-1">
                    <Text className="text-lg font-black text-neutral-900">{plan.name}</Text>
                    <Text className="text-xl font-black text-primary-700">₹{plan.price}/mo</Text>
                  </View>
                  {plan.tagline && <Text className="text-xs text-neutral-500 mb-3">{plan.tagline}</Text>}

                  <View className="bg-green-50 border border-green-200 rounded-xl p-3 mb-3 flex-row items-center">
                    <IndianRupee size={16} color="#15803d" />
                    <View className="ml-2">
                      <Text className="text-xs font-bold text-green-900">Your Commission: {commText}</Text>
                      <Text className="text-[11px] text-green-700">{durText}</Text>
                    </View>
                  </View>

                  <View className="flex-row gap-4">
                    <View className="flex-row items-center gap-1">
                      <Check size={14} color={COLORS.primary[600]} />
                      <Text className="text-xs text-neutral-700">
                        {plan.maxListings === -1 ? 'Unlimited' : plan.maxListings} Listings
                      </Text>
                    </View>
                    <View className="flex-row items-center gap-1">
                      <Check size={14} color={COLORS.primary[600]} />
                      <Text className="text-xs text-neutral-700">
                        {plan.maxTenants === -1 ? 'Unlimited' : plan.maxTenants} Tenants
                      </Text>
                    </View>
                  </View>
                </View>
              );
            })
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
