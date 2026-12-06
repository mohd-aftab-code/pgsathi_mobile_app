import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  Linking,
  RefreshControl,
  Modal,
  ScrollView,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { useLocalSearchParams } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { FileText, ExternalLink, Plus, X, Upload } from 'lucide-react-native';
import {
  fetchManageDocuments,
  fetchManagerTenants,
  uploadManageTenantDocument,
  uploadPgPhoto,
} from '../../../../src/services/ownerService';
import { extractErrorMessage } from '../../../../src/services/api';
import { ScreenHeader, EmptyState } from '../../../../src/components';
import { COLORS, SHADOWS } from '../../../../src/theme/tokens';

const DOC_TYPES = ['AADHAAR', 'PAN', 'RENT_AGREEMENT', 'POLICE_VERIFICATION', 'OTHER'] as const;

export default function Documents() {
  const { id } = useLocalSearchParams();
  const listingIdStr = String(Array.isArray(id) ? id[0] : id || '');
  const queryClient = useQueryClient();

  const [uploadModal, setUploadModal] = useState(false);
  const [selectedTenantId, setSelectedTenantId] = useState<number | null>(null);
  const [docType, setDocType] = useState<(typeof DOC_TYPES)[number]>('AADHAAR');
  const [uploading, setUploading] = useState(false);

  const { data: documents = [], isLoading, error, refetch, isRefetching } = useQuery({
    queryKey: ['pg-documents', listingIdStr],
    queryFn: () => fetchManageDocuments(listingIdStr),
    enabled: Boolean(listingIdStr),
  });

  const { data: tenants = [] } = useQuery({
    queryKey: ['manager-tenants', listingIdStr],
    queryFn: () => fetchManagerTenants(listingIdStr),
    enabled: Boolean(listingIdStr),
  });

  const handlePickAndUpload = async () => {
    const targetTenantId = selectedTenantId || tenants?.[0]?.id;
    if (!targetTenantId) {
      return Alert.alert('No Resident Selected', 'Add an active resident first to attach documents.');
    }

    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      return Alert.alert('Permission Needed', 'Please allow photo library access to upload documents.');
    }

    const picked = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.85,
    });
    if (picked.canceled || !picked.assets?.[0]) return;

    const asset = picked.assets[0];
    setUploading(true);
    try {
      const up = await uploadPgPhoto(asset.uri);
      await uploadManageTenantDocument(targetTenantId, {
        type: docType,
        fileName: asset.fileName || `${docType.toLowerCase()}-${Date.now()}.jpg`,
        url: up.url,
        publicId: up.publicId,
        mimeType: asset.mimeType || 'image/jpeg',
      });
      setUploadModal(false);
      queryClient.invalidateQueries({ queryKey: ['pg-documents', listingIdStr] });
      queryClient.invalidateQueries({ queryKey: ['manage-tenant-detail', String(targetTenantId)] });
      Alert.alert('Uploaded', 'Document saved to resident profile.');
    } catch (err: any) {
      Alert.alert('Upload Failed', extractErrorMessage(err, 'Could not upload document'));
    } finally {
      setUploading(false);
    }
  };

  const renderDocument = ({ item }: { item: any }) => (
    <View
      className="bg-white p-3.5 rounded-2xl mb-2.5 border border-neutral-200/80 flex-row items-center justify-between"
      style={SHADOWS.card}
    >
      <View className="flex-row items-center flex-1 pr-2">
        <View className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-100 items-center justify-center mr-3">
          <FileText size={18} color="#d97706" />
        </View>
        <View className="flex-1">
          <Text className="text-[13px] font-bold text-neutral-900" numberOfLines={1}>
            {item.title}
          </Text>
          <Text className="text-[11px] text-neutral-500 font-medium mt-0.5">
            {item.type} • {item.tenantName}
          </Text>
        </View>
      </View>
      {item.url ? (
        <TouchableOpacity
          className="bg-neutral-50 border border-neutral-200 p-2 rounded-xl"
          onPress={() => Linking.openURL(item.url)}
        >
          <ExternalLink size={16} color="#52525b" />
        </TouchableOpacity>
      ) : null}
    </View>
  );

  return (
    <SafeAreaView edges={['top', 'bottom']} className="flex-1 bg-canvas">
      <ScreenHeader
        title="Documents & KYC"
        subtitle={`${documents.length} file${documents.length === 1 ? '' : 's'} stored`}
        rightSlot={
          <TouchableOpacity
            onPress={() => {
              if (!selectedTenantId && tenants?.[0]?.id) setSelectedTenantId(tenants[0].id);
              setUploadModal(true);
            }}
            className="bg-primary-600 px-3 h-8 rounded-full flex-row items-center gap-1"
          >
            <Plus size={14} color="#fff" />
            <Text className="text-white font-bold text-xs">Upload</Text>
          </TouchableOpacity>
        }
      />

      {isLoading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color={COLORS.primary[600]} />
        </View>
      ) : error ? (
        <View className="flex-1 justify-center items-center px-6">
          <Text className="text-red-500 text-center font-bold">Failed to load documents.</Text>
        </View>
      ) : (
        <FlatList
          data={documents}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderDocument}
          refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => { refetch(); }} />}
          contentContainerStyle={{ padding: 14, paddingBottom: 32 }}
          ListEmptyComponent={
            <EmptyState
              icon={<FileText size={28} color={COLORS.primary[600]} />}
              title="No Documents"
              description="Upload Aadhaar, PAN, or rent agreements for any resident."
              actionLabel="Upload First Document"
              onAction={() => {
                if (!selectedTenantId && tenants?.[0]?.id) setSelectedTenantId(tenants[0].id);
                setUploadModal(true);
              }}
            />
          }
        />
      )}

      <Modal visible={uploadModal} animationType="slide" transparent onRequestClose={() => setUploadModal(false)}>
        <View className="flex-1 bg-black/50 justify-end">
          <View className="bg-white rounded-t-3xl p-5 pb-8">
            <View className="flex-row justify-between items-center mb-4">
              <Text className="text-base font-black text-neutral-900">Upload Resident Document</Text>
              <TouchableOpacity onPress={() => setUploadModal(false)}>
                <X size={20} color={COLORS.neutral[700]} />
              </TouchableOpacity>
            </View>

            <Text className="text-[11px] font-bold uppercase text-neutral-400 mb-2">SELECT RESIDENT</Text>
            {tenants.length === 0 ? (
              <Text className="text-xs text-red-500 mb-4">No residents found in this PG.</Text>
            ) : (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-4">
                {tenants.map((t: any) => {
                  const active = (selectedTenantId || tenants[0]?.id) === t.id;
                  return (
                    <TouchableOpacity
                      key={t.id}
                      onPress={() => setSelectedTenantId(t.id)}
                      className={`mr-2 px-3 py-1.5 rounded-full border ${
                        active ? 'bg-primary-600 border-primary-600' : 'bg-neutral-50 border-neutral-200'
                      }`}
                    >
                      <Text className={`text-xs font-bold ${active ? 'text-white' : 'text-neutral-700'}`}>
                        {t.name}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            )}

            <Text className="text-[11px] font-bold uppercase text-neutral-400 mb-2">DOCUMENT TYPE</Text>
            <View className="flex-row flex-wrap gap-2 mb-5">
              {DOC_TYPES.map((dt) => {
                const active = docType === dt;
                return (
                  <TouchableOpacity
                    key={dt}
                    onPress={() => setDocType(dt)}
                    className={`px-3 py-1.5 rounded-xl border ${
                      active ? 'bg-primary-50 border-primary-600' : 'bg-neutral-50 border-neutral-200'
                    }`}
                  >
                    <Text className={`text-xs font-bold ${active ? 'text-primary-700' : 'text-neutral-600'}`}>
                      {dt.replace('_', ' ')}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <TouchableOpacity
              disabled={uploading || tenants.length === 0}
              onPress={handlePickAndUpload}
              className="bg-primary-600 py-3.5 rounded-2xl flex-row items-center justify-center gap-2"
            >
              <Upload size={16} color="#fff" />
              <Text className="text-white font-black text-sm">
                {uploading ? 'Uploading...' : 'Choose Photo & Upload'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
