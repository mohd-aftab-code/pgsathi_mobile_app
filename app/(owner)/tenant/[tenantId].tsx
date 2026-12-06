import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Linking,
  RefreshControl,
  Modal,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Phone,
  MessageCircle,
  BedDouble,
  IndianRupee,
  FileText,
  Upload,
  CheckCircle2,
  UserX,
  ExternalLink,
  Edit3,
  Plus,
  X,
  FileCheck2,
  Trash2,
  Printer,
} from 'lucide-react-native';
import {
  fetchManageTenantDetail,
  updateManageTenant,
  uploadManageTenantDocument,
  uploadPgPhoto,
  createTenantAgreement,
  updateTenantAgreement,
  deleteTenantAgreement,
} from '../../../src/services/ownerService';
import { extractErrorMessage, buildWhatsAppUrl, resolveImageUrl, WEB_URL } from '../../../src/services/api';
import { ScreenHeader, StatusBadge } from '../../../src/components';
import { COLORS, SHADOWS } from '../../../src/theme/tokens';

export default function TenantDetailScreen() {
  const { tenantId } = useLocalSearchParams();
  const idStr = String(Array.isArray(tenantId) ? tenantId[0] : tenantId || '');
  const router = useRouter();
  const queryClient = useQueryClient();
  const [uploading, setUploading] = useState(false);
  const [editModal, setEditModal] = useState(false);
  const [editRent, setEditRent] = useState('');
  const [editDeposit, setEditDeposit] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);
  const [agModal, setAgModal] = useState(false);
  const [agTerms, setAgTerms] = useState('');
  const [agNoticeDays, setAgNoticeDays] = useState('30');
  const [agMarkSigned, setAgMarkSigned] = useState(false);
  const [savingAg, setSavingAg] = useState(false);

  const handleSaveEditTenant = async () => {
    if (!tenant) return;
    setSavingEdit(true);
    try {
      await updateManageTenant(tenant.id, {
        monthlyRent: parseInt(editRent, 10) || tenant.monthlyRent,
        securityDeposit: parseInt(editDeposit || '0', 10) || 0,
      });
      setEditModal(false);
      queryClient.invalidateQueries({ queryKey: ['manage-tenant-detail', idStr] });
      queryClient.invalidateQueries({ queryKey: ['manager-tenants'] });
      Alert.alert('Updated', 'Tenant rent & deposit details saved.');
    } catch (err: any) {
      Alert.alert('Error', extractErrorMessage(err, 'Failed to update tenant'));
    } finally {
      setSavingEdit(false);
    }
  };

  const handleCreateAgreement = async () => {
    if (!tenant) return;
    setSavingAg(true);
    try {
      await createTenantAgreement(tenant.id, {
        monthlyRent: tenant.monthlyRent,
        deposit: tenant.securityDeposit,
        noticeDays: parseInt(agNoticeDays || '30', 10) || 30,
        terms: agTerms.trim() || undefined,
        markSigned: agMarkSigned,
      });
      setAgModal(false);
      setAgTerms('');
      queryClient.invalidateQueries({ queryKey: ['manage-tenant-detail', idStr] });
      Alert.alert('Created', 'Rent agreement created.');
    } catch (err: any) {
      Alert.alert('Error', extractErrorMessage(err, 'Failed to create agreement'));
    } finally {
      setSavingAg(false);
    }
  };

  const handleToggleAgreementStatus = async (ag: any, status: 'SIGNED' | 'EXPIRED') => {
    if (!tenant) return;
    try {
      await updateTenantAgreement(tenant.id, { agreementId: ag.id, status });
      queryClient.invalidateQueries({ queryKey: ['manage-tenant-detail', idStr] });
    } catch (err: any) {
      Alert.alert('Error', extractErrorMessage(err, 'Failed to update agreement'));
    }
  };

  const handleDeleteAgreement = (agreementId: number) => {
    if (!tenant) return;
    Alert.alert('Delete Agreement?', 'Remove this rent agreement permanently?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteTenantAgreement(tenant.id, agreementId);
            queryClient.invalidateQueries({ queryKey: ['manage-tenant-detail', idStr] });
          } catch (err: any) {
            Alert.alert('Error', extractErrorMessage(err, 'Failed to delete agreement'));
          }
        },
      },
    ]);
  };

  const { data: tenant, isLoading, error, refetch, isRefetching } = useQuery({
    queryKey: ['manage-tenant-detail', idStr],
    queryFn: () => fetchManageTenantDetail(idStr),
    enabled: Boolean(idStr),
  });

  const handleUploadKyc = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      return Alert.alert('Permission Needed', 'Please allow photo library access to upload KYC document.');
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.8,
    });
    if (result.canceled || !result.assets?.[0]?.uri) return;

    setUploading(true);
    try {
      const uploaded = await uploadPgPhoto(result.assets[0].uri);
      await uploadManageTenantDocument(idStr, {
        type: 'AADHAAR_FRONT',
        fileName: `KYC-${tenant?.name || 'tenant'}.jpg`,
        url: uploaded.url,
        publicId: uploaded.publicId,
      });
      queryClient.invalidateQueries({ queryKey: ['manage-tenant-detail', idStr] });
      queryClient.invalidateQueries({ queryKey: ['pg-documents'] });
      Alert.alert('Uploaded', 'KYC document attached to tenant profile.');
    } catch (err: any) {
      Alert.alert('Error', extractErrorMessage(err, 'Failed to upload KYC document'));
    } finally {
      setUploading(false);
    }
  };

  const handleVacate = () => {
    if (!tenant) return;
    Alert.alert('Mark Vacated?', `Vacate ${tenant.name} and free bed ${tenant.bed?.name || ''}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Vacate',
        style: 'destructive',
        onPress: async () => {
          try {
            await updateManageTenant(tenant.id, { status: 'VACATED', checkOutDate: new Date().toISOString() });
            queryClient.invalidateQueries({ queryKey: ['manage-tenant-detail', idStr] });
            queryClient.invalidateQueries({ queryKey: ['manager-tenants'] });
            Alert.alert('Done', 'Tenant marked as vacated.', [{ text: 'OK', onPress: () => router.back() }]);
          } catch (err: any) {
            Alert.alert('Error', extractErrorMessage(err, 'Failed to vacate tenant'));
          }
        },
      },
    ]);
  };

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top', 'bottom']}>
      <ScreenHeader
        title={tenant?.name || 'Tenant Profile'}
        subtitle={tenant?.listing?.title || 'Tenancy, agreements & KYC'}
        rightSlot={
          tenant ? (
            <TouchableOpacity
              onPress={() => {
                setEditRent(String(tenant.monthlyRent || ''));
                setEditDeposit(String(tenant.securityDeposit || '0'));
                setEditModal(true);
              }}
              className="w-9 h-9 rounded-full bg-neutral-100 items-center justify-center"
            >
              <Edit3 size={16} color={COLORS.neutral[700]} />
            </TouchableOpacity>
          ) : null
        }
      />

      {isLoading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color={COLORS.primary[600]} />
        </View>
      ) : error || !tenant ? (
        <View className="flex-1 justify-center items-center px-6">
          <Text className="text-red-500 font-bold text-center">Failed to load tenant details.</Text>
        </View>
      ) : (
        <ScrollView
          className="flex-1 px-5 pt-4"
          refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => { refetch(); }} />}
          contentContainerStyle={{ paddingBottom: 40 }}
        >
          {/* Profile Summary Card */}
          <View className="bg-white rounded-3xl p-5 border border-neutral-200/80 mb-4" style={SHADOWS.card}>
            <View className="flex-row justify-between items-start mb-3">
              <View className="flex-row items-center gap-3 flex-1 pr-2">
                <View className="w-14 h-14 rounded-full bg-primary-100 border border-primary-200 items-center justify-center">
                  <Text className="text-primary-700 font-black text-xl">
                    {(tenant.name || 'T').charAt(0).toUpperCase()}
                  </Text>
                </View>
                <View className="flex-1">
                  <Text className="text-lg font-black text-neutral-900">{tenant.name}</Text>
                  <Text className="text-xs text-neutral-500 font-medium">{tenant.phone}</Text>
                  {tenant.email ? <Text className="text-xs text-neutral-400">{tenant.email}</Text> : null}
                </View>
              </View>
              <StatusBadge label={tenant.status || 'ACTIVE'} />
            </View>

            <View className="flex-row bg-neutral-50 rounded-2xl p-3.5 border border-neutral-100 mb-4">
              <View className="flex-1">
                <Text className="text-[10px] font-bold text-neutral-400 uppercase">Room / Bed</Text>
                <View className="flex-row items-center gap-1 mt-0.5">
                  <BedDouble size={14} color={COLORS.primary[600]} />
                  <Text className="text-sm font-bold text-neutral-900">
                    {tenant.room?.name || '-'} / {tenant.bed?.name || '-'}
                  </Text>
                </View>
              </View>
              <View className="w-px bg-neutral-200 mx-2" />
              <View className="flex-1">
                <Text className="text-[10px] font-bold text-neutral-400 uppercase">Monthly Rent</Text>
                <Text className="text-sm font-black text-primary-700 mt-0.5">
                  ₹{(tenant.monthlyRent || 0).toLocaleString('en-IN')}
                </Text>
              </View>
              <View className="w-px bg-neutral-200 mx-2" />
              <View className="flex-1">
                <Text className="text-[10px] font-bold text-neutral-400 uppercase">Deposit</Text>
                <Text className="text-sm font-bold text-neutral-900 mt-0.5">
                  ₹{(tenant.securityDeposit || 0).toLocaleString('en-IN')}
                </Text>
              </View>
            </View>

            <View className="flex-row gap-2">
              <TouchableOpacity
                onPress={() => Linking.openURL(`tel:${tenant.phone}`)}
                className="flex-1 bg-blue-50 border border-blue-200 py-2.5 rounded-xl flex-row items-center justify-center gap-1.5"
              >
                <Phone size={15} color="#1d4ed8" />
                <Text className="text-xs font-bold text-blue-700">Call</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  const wa = buildWhatsAppUrl(tenant.phone, `Hi ${tenant.name}, message from ${tenant.listing?.title || 'PG'}.`);
                  if (wa) Linking.openURL(wa);
                }}
                className="flex-1 bg-green-50 border border-green-200 py-2.5 rounded-xl flex-row items-center justify-center gap-1.5"
              >
                <MessageCircle size={15} color="#15803d" />
                <Text className="text-xs font-bold text-green-700">WhatsApp</Text>
              </TouchableOpacity>
              {tenant.status === 'ACTIVE' ? (
                <TouchableOpacity
                  onPress={handleVacate}
                  className="bg-red-50 border border-red-200 px-3.5 py-2.5 rounded-xl flex-row items-center justify-center gap-1"
                >
                  <UserX size={15} color="#dc2626" />
                  <Text className="text-xs font-bold text-red-700">Vacate</Text>
                </TouchableOpacity>
              ) : null}
            </View>
          </View>

          {/* KYC Documents */}
          <View className="bg-white rounded-3xl p-5 border border-neutral-200/80 mb-4" style={SHADOWS.card}>
            <View className="flex-row justify-between items-center mb-3">
              <Text className="text-base font-black text-neutral-900">KYC Documents ({(tenant.documents || []).length})</Text>
              <TouchableOpacity
                onPress={handleUploadKyc}
                disabled={uploading}
                className="bg-primary-600 px-3 py-1.5 rounded-xl flex-row items-center gap-1"
              >
                <Upload size={13} color="#fff" />
                <Text className="text-white text-xs font-bold">{uploading ? 'Uploading...' : 'Upload'}</Text>
              </TouchableOpacity>
            </View>

            {(!tenant.documents || tenant.documents.length === 0) ? (
              <Text className="text-xs text-neutral-400">No KYC documents attached yet.</Text>
            ) : (
              tenant.documents.map((doc: any) => (
                <TouchableOpacity
                  key={doc.id}
                  onPress={() => doc.url && Linking.openURL(resolveImageUrl(doc.url))}
                  className="flex-row items-center justify-between py-2.5 border-b border-neutral-100"
                >
                  <View className="flex-row items-center flex-1 pr-2">
                    <FileText size={16} color={COLORS.primary[600]} />
                    <View className="ml-2.5 flex-1">
                      <Text className="text-xs font-bold text-neutral-900" numberOfLines={1}>{doc.fileName || doc.type}</Text>
                      <Text className="text-[10px] text-neutral-500">{doc.type} • {doc.status}</Text>
                    </View>
                  </View>
                  <ExternalLink size={14} color={COLORS.neutral[500]} />
                </TouchableOpacity>
              ))
            )}
          </View>

          {/* Rent Agreements Section */}
          <View className="bg-white rounded-3xl p-5 border border-neutral-200/80 mb-4" style={SHADOWS.card}>
            <View className="flex-row justify-between items-center mb-3">
              <Text className="text-base font-black text-neutral-900">
                Rent Agreements ({(tenant.agreements || []).length})
              </Text>
              <TouchableOpacity
                onPress={() => setAgModal(true)}
                className="bg-primary-600 px-3 py-1.5 rounded-xl flex-row items-center gap-1"
              >
                <Plus size={13} color="#fff" />
                <Text className="text-white text-xs font-bold">New</Text>
              </TouchableOpacity>
            </View>

            {(!tenant.agreements || tenant.agreements.length === 0) ? (
              <Text className="text-xs text-neutral-400">No rent agreement generated yet.</Text>
            ) : (
              tenant.agreements.map((ag: any) => (
                <View key={ag.id} className="p-3.5 rounded-2xl bg-neutral-50 border border-neutral-100 mb-2.5">
                  <View className="flex-row justify-between items-center mb-1.5">
                    <View className="flex-row items-center gap-1.5">
                      <FileCheck2 size={15} color={COLORS.primary[600]} />
                      <Text className="text-xs font-black text-neutral-900">
                        Agreement #{ag.id} • ₹{(ag.monthlyRent || 0).toLocaleString('en-IN')}/mo
                      </Text>
                    </View>
                    <StatusBadge label={ag.status || 'DRAFT'} />
                  </View>
                  <Text className="text-[11px] text-neutral-500 mb-2.5">
                    Deposit ₹{(ag.deposit || 0).toLocaleString('en-IN')} • Notice {ag.noticeDays || 30}d
                  </Text>
                  <View className="flex-row items-center gap-2">
                    {ag.status === 'DRAFT' && (
                      <TouchableOpacity
                        onPress={() => handleToggleAgreementStatus(ag, 'SIGNED')}
                        className="bg-green-50 border border-green-200 px-2.5 py-1.5 rounded-lg"
                      >
                        <Text className="text-[11px] font-bold text-green-700">Mark Signed</Text>
                      </TouchableOpacity>
                    )}
                    <TouchableOpacity
                      onPress={() => Linking.openURL(`${WEB_URL}/api/manage/agreements/${ag.id}/print`)}
                      className="bg-primary-50 border border-primary-200 px-2.5 py-1.5 rounded-lg flex-row items-center gap-1"
                    >
                      <Printer size={11} color={COLORS.primary[700]} />
                      <Text className="text-[11px] font-bold text-primary-700">Print / PDF</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => handleDeleteAgreement(ag.id)}
                      className="bg-red-50 border border-red-200 p-1.5 rounded-lg ml-auto"
                    >
                      <Trash2 size={12} color="#dc2626" />
                    </TouchableOpacity>
                  </View>
                </View>
              ))
            )}
          </View>

          {/* Recent Payments */}
          <View className="bg-white rounded-3xl p-5 border border-neutral-200/80" style={SHADOWS.card}>
            <Text className="text-base font-black text-neutral-900 mb-3">
              Recent Payments ({(tenant.payments || []).length})
            </Text>
            {(!tenant.payments || tenant.payments.length === 0) ? (
              <Text className="text-xs text-neutral-400">No payments recorded yet.</Text>
            ) : (
              tenant.payments.map((p: any) => (
                <View key={p.id} className="flex-row items-center justify-between py-2.5 border-b border-neutral-100">
                  <View className="flex-row items-center gap-2">
                    <IndianRupee size={15} color="#16a34a" />
                    <View>
                      <Text className="text-xs font-bold text-neutral-900">{p.type} • {p.mode}</Text>
                      <Text className="text-[10px] text-neutral-500">
                        {new Date(p.paidOn).toLocaleDateString('en-IN')} {p.forMonth ? `(${p.forMonth})` : ''}
                      </Text>
                    </View>
                  </View>
                  <View className="flex-row items-center gap-1">
                    <CheckCircle2 size={12} color={p.voided ? '#dc2626' : '#16a34a'} />
                    <Text className={`text-sm font-black ${p.voided ? 'text-red-500 line-through' : 'text-neutral-900'}`}>
                      ₹{(p.amount || 0).toLocaleString('en-IN')}
                    </Text>
                  </View>
                </View>
              ))
            )}
          </View>
        </ScrollView>
      )}

      {/* Edit Rent & Deposit Modal */}
      <Modal visible={editModal} animationType="slide" transparent>
        <View className="flex-1 bg-black/50 justify-end">
          <View className="bg-white rounded-t-3xl p-6 pb-8">
            <View className="flex-row justify-between items-center mb-4">
              <Text className="text-lg font-black text-neutral-900">Edit Rent &amp; Deposit</Text>
              <TouchableOpacity onPress={() => setEditModal(false)}>
                <X size={20} color={COLORS.neutral[700]} />
              </TouchableOpacity>
            </View>
            <Text className="text-xs font-bold text-neutral-600 mb-1.5">Monthly Rent (₹)</Text>
            <TextInput
              value={editRent}
              onChangeText={setEditRent}
              keyboardType="numeric"
              className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 mb-3 text-neutral-900 font-bold"
            />
            <Text className="text-xs font-bold text-neutral-600 mb-1.5">Security Deposit (₹)</Text>
            <TextInput
              value={editDeposit}
              onChangeText={setEditDeposit}
              keyboardType="numeric"
              className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 mb-5 text-neutral-900 font-bold"
            />
            <TouchableOpacity
              onPress={handleSaveEditTenant}
              disabled={savingEdit}
              className="bg-primary-600 py-3.5 rounded-2xl items-center"
            >
              <Text className="text-white font-bold">{savingEdit ? 'Saving...' : 'Save Changes'}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* New Rent Agreement Modal */}
      <Modal visible={agModal} animationType="slide" transparent>
        <View className="flex-1 bg-black/50 justify-end">
          <View className="bg-white rounded-t-3xl p-6 pb-8">
            <View className="flex-row justify-between items-center mb-4">
              <Text className="text-lg font-black text-neutral-900">Create Rent Agreement</Text>
              <TouchableOpacity onPress={() => setAgModal(false)}>
                <X size={20} color={COLORS.neutral[700]} />
              </TouchableOpacity>
            </View>
            <Text className="text-xs font-bold text-neutral-600 mb-1.5">Notice Period (Days)</Text>
            <TextInput
              value={agNoticeDays}
              onChangeText={setAgNoticeDays}
              keyboardType="numeric"
              className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 mb-3 text-neutral-900 font-bold"
            />
            <Text className="text-xs font-bold text-neutral-600 mb-1.5">Special Terms (Optional)</Text>
            <TextInput
              value={agTerms}
              onChangeText={setAgTerms}
              placeholder="e.g. Gate closes 10:30 PM, electricity extra"
              placeholderTextColor={COLORS.neutral[400]}
              multiline
              className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 mb-3 min-h-[80px] text-neutral-900"
            />
            <TouchableOpacity
              onPress={() => setAgMarkSigned(!agMarkSigned)}
              className={`p-3.5 rounded-xl border mb-5 flex-row items-center justify-between ${
                agMarkSigned ? 'bg-green-50 border-green-300' : 'bg-neutral-50 border-neutral-200'
              }`}
            >
              <Text className="text-xs font-bold text-neutral-800">Mark Agreement as Already Signed</Text>
              <CheckCircle2 size={18} color={agMarkSigned ? '#16a34a' : COLORS.neutral[400]} />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleCreateAgreement}
              disabled={savingAg}
              className="bg-primary-600 py-3.5 rounded-2xl items-center"
            >
              <Text className="text-white font-bold">{savingAg ? 'Creating...' : 'Create Agreement'}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
