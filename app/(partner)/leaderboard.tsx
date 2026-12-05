import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, ActivityIndicator, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ArrowLeft, Trophy } from 'lucide-react-native';
import { useQuery } from '@tanstack/react-query';
import { fetchPartnerLeaderboard } from '../../src/services/partnerService';

export default function PartnerLeaderboardScreen() {
  const router = useRouter();

  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['partner-leaderboard'],
    queryFn: fetchPartnerLeaderboard,
  });

  const board = data?.board;
  const tier = data?.tier;
  const entries = board?.entries || [];

  return (
    <SafeAreaView edges={['top', 'bottom']} className="flex-1 bg-neutral-50">
      <View className="px-5 pt-6 pb-4 flex-row items-center border-b border-neutral-200 bg-white">
        <TouchableOpacity onPress={() => router.back()} className="mr-3">
          <ArrowLeft size={24} color="#171717" />
        </TouchableOpacity>
        <Text className="text-xl font-black text-neutral-900">Leaderboard</Text>
      </View>

      {isLoading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#eab308" />
        </View>
      ) : (
        <ScrollView
          className="flex-1 p-5"
          refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => { refetch(); }} />}
        >
          {tier && (
            <View className="bg-neutral-900 rounded-3xl p-5 mb-6">
              <View className="flex-row justify-between items-center mb-2">
                <Text className="text-neutral-400 text-xs font-bold uppercase">Your Current Tier</Text>
                <View className="bg-amber-400 px-3 py-1 rounded-full">
                  <Text className="text-neutral-900 font-black text-xs">{tier.label}</Text>
                </View>
              </View>
              <Text className="text-white text-lg font-bold mb-1">
                {tier.conversions} Paid Owners • +{tier.bonusPercent}% Bonus
              </Text>
              {tier.next && (
                <Text className="text-neutral-400 text-xs">
                  {tier.next.needed} more paid owners for {tier.next.label} (+{tier.next.bonusPercent}%)
                </Text>
              )}
            </View>
          )}

          <Text className="text-lg font-black text-neutral-900 mb-3">Monthly Top Partners</Text>
          {entries.length === 0 ? (
            <View className="bg-white p-8 rounded-2xl border border-neutral-100 items-center">
              <Trophy size={28} color="#d4d4d4" />
              <Text className="text-neutral-500 mt-3 text-sm">No leaderboard entries for this month yet.</Text>
            </View>
          ) : (
            entries.map((e: any, idx: number) => (
              <View
                key={idx}
                className={`p-4 rounded-2xl mb-3 border flex-row items-center justify-between ${
                  e.isYou ? 'bg-violet-50 border-violet-300' : 'bg-white border-neutral-100'
                }`}
              >
                <View className="flex-row items-center flex-1">
                  <View className="w-9 h-9 rounded-full bg-amber-100 items-center justify-center mr-3">
                    <Text className="font-black text-amber-800 text-sm">#{e.rank || idx + 1}</Text>
                  </View>
                  <View>
                    <Text className="font-bold text-neutral-900 text-base">
                      {e.name} {e.isYou ? '(You)' : ''}
                    </Text>
                    <Text className="text-xs text-neutral-500">{e.conversions ?? e.paidOwners ?? 0} paid owners</Text>
                  </View>
                </View>
                <Text className="font-black text-green-600 text-base">
                  ₹{(e.earned || 0).toLocaleString('en-IN')}
                </Text>
              </View>
            ))
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
