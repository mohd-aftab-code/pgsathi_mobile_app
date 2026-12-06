import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Linking,
  RefreshControl,
  Share,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ShieldCheck,
  Wallet,
  XCircle,
  ExternalLink,
  Share2,
  CheckCircle2,
  Clock,
} from 'lucide-react-native';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  fetchVerificationWallet,
  fetchManagerTenants,
  createVerificationOrder,
  cancelVerificationRequest,
} from '../../src/services/ownerService';
import { extractErrorMessage, WEB_URL } from '../../src/services/api';
import { PropertySwitcher, ScreenHeader, StatusBadge } from '../../src/components';
import { COLORS, SHADOWS } from '../../src/theme/tokens';
import { useOwnerStore } from '../../src/store/ownerStore';

export default function OwnerVerificationScreen() {
  const queryClient = useQueryClient();
  const { selectedListingId } = useOwnerStore();
  const [busyId, setBusyId] = useState<number | null>(null);
  const [cancellingId, setCancellingId] = useState<number | null>(null);

  const { data: walletData, isLoading: loadingWallet, refetch, isRefetching } = useQuery({
    queryKey: ['verification-wallet'],
    queryFn: fetchVerificationWallet,
  });

  const listingParam = selectedListingId ? String(selectedListingId) : undefined;
  const { data: tenants = [], isLoading: loadingTenants, refetch: refetchTenants } = useQuery({
    queryKey: ['manager-tenants', listingParam],
    queryFn: () => fetchManagerTenants(listingParam),
  });

  const wallet = walletData?.wallet;
  const creditsBalance = wallet?.balanceCredits ?? wallet?.balance ?? 0;
  const singlePrice = walletData?.singleKycPrice || 99;
  const requests = walletData?.requests || [];

  const tenantMap = useMemo(() => {
    const map = new Map<number, any>();
    for (const t of tenants) map.set(t.id, t);
    return map;
  }, [tenants]);

  const handleStartVerification = async (tenant: any) => {
    setBusyId(tenant.id);
    try {
      const res = await createVerificationOrder({
        mode: 'SINGLE_TENANT',
        tenantId: tenant.id,
        useWalletCredit: creditsBalance > 0,
      });
      if (res.paymentSessionId || res.paymentUrl) {
        Alert.alert('Payment Required', 'Complete payment in browser to initiate Aadhaar & Police KYC.', [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Pay Now',
            onPress: () =>
              Linking.openURL(res.paymentUrl || `${WEB_URL}/dashboard/owner/verification`),
          },
        ]);
      } else {
        Alert.alert('Initiated', res.message || 'Verification link created & sent to tenant.');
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
    setCancellingId(requestId);
    try {
      const res = await cancelVerificationRequest(requestId, 'Cancelled from mobile app');
      Alert.alert('Cancelled', res.message || 'Verification cancelled & credit refunded.');
      refetch();
      refetchTenants();
    } catch (err: any) {
      Alert.alert('Error', extractErrorMessage(err, 'Failed to cancel'));
    } finally {
      setCancellingId(null);
    }
  };

  const handleShareVerifyLink = async (token: string, tenantName?: string) => {
    const url = `${WEB_URL}/verify/${token}`;
    await Share.share({
      message: `Hi ${tenantName || 'Resident'}, please complete your quick Aadhaar & Police KYC verification for PG Sathi here: ${url}`,
    });
  };

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top']}>
      <ScreenHeader title="Tenant KYC" subtitle="Aadhaar & Police verification" />
      <PropertySwitcher variant="bar" />

      {loadingWallet || loadingTenants ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color={COLORS.primary[600]} />
        </View>
      ) : (
        <ScrollView
          className="flex-1 px-3.5 pt-3"
          contentContainerStyle={{ paddingBottom: 32 }}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={() => {
                refetch();
                refetchTenants();
              }}
            />
          }
        >
          {/* Wallet Hero Card */}
          <View className="bg-blue-600 rounded-2xl p-4 mb-4" style={SHADOWS.elevated}>
            <View className="flex-row justify-between items-center mb-2">
              <View>
                <Text className="text-blue-100 text-[10px] font-bold uppercase tracking-wider">KYC Wallet Credits</Text>
                <Text className="text-white text-3xl font-black mt-0.5">{creditsBalance}</Text>
              </View>
              <View className="w-10 h-10 bg-white/20 rounded-xl items-center justify-center">
                <Wallet size={20} color="#fff" />
              </View>
            </View>
            <Text className="text-blue-100 text-[11px] mb-3">
              1 credit = ₹{singlePrice} instant Aadhaar &amp; Police KYC.
            </Text>
            <TouchableOpacity
              onPress={() => Linking.openURL(`${WEB_URL}/dashboard/owner/verification`)}
              className="bg-white py-2.5 rounded-xl flex-row items-center justify-center gap-1.5"
            >
              <Text className="text-blue-700 font-bold text-xs">Top Up Wallet Credits</Text>
              <ExternalLink size={13} color="#1d4ed8" />
            </TouchableOpacity>
          </View>

          <Text className="text-xs font-black uppercase tracking-wider text-neutral-500 mb-2 px-0.5">
            Residents ({tenants.length})
          </Text>
          {tenants.map((t: any) => {
            const isVerified = t.policeVerificationStatus === 'VERIFIED';
            const activeReq = requests.find((r: any) => r.tenantId === t.id && r.status === 'INITIATED');

            return (
              <View
                key={t.id}
                className="bg-white p-3.5 rounded-2xl mb-2.5 border border-neutral-200/80"
                style={SHADOWS.card}
              >
                <View className="flex-row items-center justify-between">
                  <View className="flex-1 pr-2">
                    <Text className="font-bold text-neutral-900 text-sm" numberOfLines={1}>{t.name}</Text>
                    <Text className="text-[11px] text-neutral-500 mt-0.5" numberOfLines={1}>
                      +91 {String(t.phone || '').slice(-10)} {t.listing?.title ? `• ${t.listing.title}` : ''}
                    </Text>
                  </View>

                  {isVerified ? (
                    <View className="bg-green-50 border border-green-200 px-2.5 py-1 rounded-full flex-row items-center gap-1">
                      <CheckCircle2 size={12} color="#15803d" />
                      <Text className="text-[10.5px] font-bold text-green-700">Verified</Text>
                    </View>
                  ) : activeReq ? (
                    <View className="flex-row items-center gap-1.5">
                      {activeReq.token && (
                        <TouchableOpacity
                          onPress={() => handleShareVerifyLink(activeReq.token, t.name)}
                          className="bg-primary-50 border border-primary-200 px-2.5 py-1.5 rounded-xl flex-row items-center gap-1"
                        >
                          <Share2 size={12} color={COLORS.primary[700]} />
                          <Text className="text-[11px] font-bold text-primary-700">Share Link</Text>
                        </TouchableOpacity>
                      )}
                      <TouchableOpacity
                        disabled={cancellingId === activeReq.id}
                        onPress={() => handleCancel(activeReq.id)}
                        className="bg-red-50 border border-red-200 px-2.5 py-1.5 rounded-xl"
                      >
                        <Text className="text-[11px] font-bold text-red-600">
                          {cancellingId === activeReq.id ? '...' : 'Cancel'}
                        </Text>
                      </TouchableOpacity>
                    </View>
                  ) : (
                    <TouchableOpacity
                      disabled={busyId === t.id}
                      onPress={() => handleStartVerification(t)}
                      className="bg-blue-600 px-3 py-1.5 rounded-xl flex-row items-center gap-1"
                    >
                      <ShieldCheck size={13} color="#fff" />
                      <Text className="text-[11px] font-bold text-white">
                        {busyId === t.id ? '...' : 'Verify KYC'}
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>

                {activeReq && !isVerified && (
                  <View className="mt-2 pt-2 border-t border-neutral-100 flex-row items-center gap-1.5">
                    <Clock size={11} color="#d97706" />
                    <Text className="text-[10.5px] font-medium text-amber-700">
                      KYC link active — awaiting resident Aadhaar OTP completion
                    </Text>
                  </View>
                )}
              </View>
            );
          })}

          {requests.length > 0 && (
            <>
              <Text className="text-xs font-black uppercase tracking-wider text-neutral-500 mt-3 mb-2 px-0.5">
                Verification Requests ({requests.length})
              </Text>
              {requests.map((r: any) => {
                const resident = tenantMap.get(r.tenantId);
                return (
                  <View
                    key={r.id}
                    className="bg-white p-3 rounded-2xl mb-2 border border-neutral-200/80 flex-row justify-between items-center"
                    style={SHADOWS.card}
                  >
                    <View className="flex-1 pr-2">
                      <Text className="font-bold text-neutral-900 text-xs">
                        {resident?.name || `Resident #${r.tenantId}`}
                      </Text>
                      <Text className="text-[10.5px] text-neutral-500 mt-0.5">
                        Request #{r.id} • {r.paymentType || 'KYC'}
                      </Text>
                    </View>
                    <View className="flex-row items-center gap-2">
                      <StatusBadge label={r.status} />
                      {r.status === 'INITIATED' && (
                        <TouchableOpacity
                          disabled={cancellingId === r.id}
                          onPress={() => handleCancel(r.id)}
                          className="bg-red-50 p-1.5 rounded-lg border border-red-200"
                        >
                          <XCircle size={13} color="#dc2626" />
                        </TouchableOpacity>
                      )}
                    </View>
                  </View>
                );
              })}
            </>
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
