import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, Alert, Linking, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ShieldCheck, Wallet, XCircle, ExternalLink } from 'lucide-react-native';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchVerificationWallet, fetchManagerTenants, createVerificationOrder, cancelVerificationRequest } from '../../src/services/ownerService';
import { extractErrorMessage, WEB_URL } from '../../src/services/api';
import { ScreenHeader } from '../../src/components';
import { COLORS } from '../../src/theme/tokens';

export default function OwnerVerificationScreen() {
  const queryClient = useQueryClient();
  const [busyId, setBusyId] = useState<number | null>(null);

  const { data: walletData, isLoading: loadingWallet, refetch } = useQuery({
    queryKey: ['verification-wallet'],
    queryFn: fetchVerificationWallet,
  });

  const { data: tenants, isLoading: loadingTenants } = useQuery({
    queryKey: ['manager-tenants'],
    queryFn: () => fetchManagerTenants(),
  });

  const wallet = walletData?.wallet;
  const singlePrice = walletData?.singleKycPrice || 99;

  const handleStartVerification = async (tenant: any) => {
    setBusyId(tenant.id);
    try {
      const res = await createVerificationOrder({
        mode: 'SINGLE_TENANT',
        tenantId: tenant.id,
        useWalletCredit: (wallet?.balance || 0) > 0,
      });
      if (res.paymentSessionId || res.paymentUrl) {
        Alert.alert('Payment Required', 'Complete payment in browser to initiate KYC.', [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Pay Now',
            onPress: () =>
              Linking.openURL(res.paymentUrl || `${WEB_URL}/dashboard/owner/verification`),
          },
        ]);
      } else {
        Alert.alert('Initiated', res.message || 'Verification link sent to tenant.');
        queryClient.invalidateQueries({ queryKey: ['verification-wallet'] });
        queryClient.invalidateQueries({ queryKey: ['manager-tenants'] });
      }
    } catch (err: any) {
      Alert.alert('Error', extractErrorMessage(err, 'Failed to initiate verification'));
    } finally {
      setBusyId(null);
    }
  };

  const handleCancel = async (requestId: number) => {
    try {
      const res = await cancelVerificationRequest(requestId);
      Alert.alert('Cancelled', res.message || 'Verification cancelled.');
      refetch();
    } catch (err: any) {
      Alert.alert('Error', extractErrorMessage(err, 'Failed to cancel'));
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top']}>
      <ScreenHeader title="Tenant KYC Verification" subtitle="Aadhaar & Police verification" />

      {loadingWallet || loadingTenants ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color={COLORS.primary[600]} />
        </View>
      ) : (
        <ScrollView
          className="flex-1 px-5 pt-5"
          refreshControl={<RefreshControl refreshing={false} onRefresh={() => { refetch(); }} />}
        >
          <View className="bg-blue-600 rounded-3xl p-6 mb-6">
            <View className="flex-row justify-between items-center mb-3">
              <View>
                <Text className="text-blue-100 text-xs font-bold uppercase">KYC Wallet Credits</Text>
                <Text className="text-white text-4xl font-black mt-1">{wallet?.balance ?? 0}</Text>
              </View>
              <View className="w-12 h-12 bg-white/20 rounded-2xl items-center justify-center">
                <Wallet size={24} color="#fff" />
              </View>
            </View>
            <Text className="text-blue-100 text-xs mb-4">
              Single KYC costs ₹{singlePrice}. Buy bulk packs on web for discounts.
            </Text>
            <TouchableOpacity
              onPress={() => Linking.openURL(`${WEB_URL}/dashboard/owner/verification`)}
              className="bg-white py-3 rounded-xl flex-row items-center justify-center gap-2"
            >
              <Text className="text-blue-700 font-bold text-sm">Top Up Wallet Credits</Text>
              <ExternalLink size={14} color="#1d4ed8" />
            </TouchableOpacity>
          </View>

          <Text className="text-lg font-black text-neutral-900 mb-3">Tenants ({(tenants || []).length})</Text>
          {(tenants || []).map((t: any) => (
            <View key={t.id} className="bg-white p-4 rounded-2xl mb-3 border border-neutral-100 flex-row items-center justify-between">
              <View className="flex-1 pr-3">
                <Text className="font-bold text-neutral-900 text-base">{t.name}</Text>
                <Text className="text-xs text-neutral-500 mt-0.5">{t.phone} • {t.listing?.title}</Text>
              </View>
              <TouchableOpacity
                disabled={busyId === t.id}
                onPress={() => handleStartVerification(t)}
                className="bg-blue-50 border border-blue-200 px-3.5 py-2 rounded-xl flex-row items-center gap-1"
              >
                <ShieldCheck size={14} color="#2563eb" />
                <Text className="text-xs font-bold text-blue-700">
                  {busyId === t.id ? '...' : 'Verify KYC'}
                </Text>
              </TouchableOpacity>
            </View>
          ))}

          {walletData?.requests && walletData.requests.length > 0 && (
            <>
              <Text className="text-lg font-black text-neutral-900 mt-4 mb-3">Recent Requests</Text>
              {walletData.requests.map((r: any) => (
                <View key={r.id} className="bg-white p-4 rounded-2xl mb-3 border border-neutral-100 flex-row justify-between items-center">
                  <View>
                    <Text className="font-bold text-neutral-900 text-sm">Request #{r.id}</Text>
                    <Text className="text-xs text-neutral-500">Status: {r.status}</Text>
                  </View>
                  {r.status === 'PENDING' && (
                    <TouchableOpacity onPress={() => handleCancel(r.id)} className="flex-row items-center gap-1 bg-red-50 px-3 py-1.5 rounded-lg">
                      <XCircle size={14} color="#dc2626" />
                      <Text className="text-xs font-bold text-red-600">Cancel</Text>
                    </TouchableOpacity>
                  )}
                </View>
              ))}
            </>
          )}
          <View className="h-10" />
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
