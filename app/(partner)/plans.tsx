import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, ActivityIndicator, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ArrowLeft, IndianRupee, Check } from 'lucide-react-native';
import { useQuery } from '@tanstack/react-query';
import { fetchPartnerPlans } from '../../src/services/partnerService';

export default function PartnerPlansScreen() {
  const router = useRouter();

  const { data: plans, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['partner-plans'],
    queryFn: fetchPartnerPlans,
  });

  return (
    <SafeAreaView edges={['top', 'bottom']} className="flex-1 bg-neutral-50">
      <View className="px-5 pt-6 pb-4 flex-row items-center border-b border-neutral-200 bg-white">
        <TouchableOpacity onPress={() => router.back()} className="mr-3">
          <ArrowLeft size={24} color="#171717" />
        </TouchableOpacity>
        <Text className="text-xl font-black text-neutral-900">Plans & Commissions</Text>
      </View>

      {isLoading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#059669" />
        </View>
      ) : (
        <ScrollView
          className="flex-1 p-5"
          refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => { refetch(); }} />}
        >
          {(plans || []).map((plan: any) => {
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
              <View key={plan.id} className="bg-white rounded-3xl p-5 mb-4 border border-neutral-200 shadow-sm">
                <View className="flex-row justify-between items-center mb-1">
                  <Text className="text-lg font-black text-neutral-900">{plan.name}</Text>
                  <Text className="text-xl font-black text-violet-700">₹{plan.price}/mo</Text>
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
                    <Check size={14} color="#7c3aed" />
                    <Text className="text-xs text-neutral-700">
                      {plan.maxListings === -1 ? 'Unlimited' : plan.maxListings} Listings
                    </Text>
                  </View>
                  <View className="flex-row items-center gap-1">
                    <Check size={14} color="#7c3aed" />
                    <Text className="text-xs text-neutral-700">
                      {plan.maxTenants === -1 ? 'Unlimited' : plan.maxTenants} Tenants
                    </Text>
                  </View>
                </View>
              </View>
            );
          })}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
