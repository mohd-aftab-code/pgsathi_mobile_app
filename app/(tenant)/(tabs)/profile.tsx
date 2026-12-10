import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Modal,
  TextInput,
  Alert,
  Switch,
  Linking,
  Image,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { useAuthStore } from '../../../src/store/authStore';
import { useRouter } from 'expo-router';
import {
  LogOut,
  Phone,
  Mail,
  ShieldCheck,
  ChevronRight,
  CalendarClock,
  Heart,
  Lock,
  Gift,
  Edit3,
  X,
  Bell,
  IndianRupee,
  MessageSquareWarning,
  BadgeCheck,
  Info,
  FileText,
  Trash2,
  Camera,
} from 'lucide-react-native';
import { updateAccountProfile, uploadProfilePhoto } from '../../../src/services/listingService';
import { extractErrorMessage, resolveImageUrl, WEB_URL } from '../../../src/services/api';
import { BrandLogo } from '../../../src/components';
import { COLORS, SHADOWS } from '../../../src/theme/tokens';

const MAX_PROFILE_PHOTO_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGE_MIME_TYPES = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp']);
const ALLOWED_IMAGE_EXTENSIONS = new Set(['jpg', 'jpeg', 'png', 'webp']);

interface SelectedPhotoAsset {
  uri: string;
  mimeType?: string | null;
  fileName?: string | null;
}

export default function TenantProfile() {
  const { user, isAuthenticated, logout, updateUser } = useAuthStore();
  const router = useRouter();

  const [editModal, setEditModal] = useState(false);
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [whatsappNumber, setWhatsappNumber] = useState(
    String(user?.whatsappNumber || user?.phone || '').replace(/\D/g, '').slice(-10)
  );
  const [whatsappOptIn, setWhatsappOptIn] = useState(Boolean(user?.whatsappOptIn ?? true));
  const [draftAvatar, setDraftAvatar] = useState<string | null>(
    user?.avatar ? resolveImageUrl(user.avatar, '') || null : null
  );
  const [selectedPhotoAsset, setSelectedPhotoAsset] = useState<SelectedPhotoAsset | null>(null);
  const [photoError, setPhotoError] = useState('');
  const [avatarLoadError, setAvatarLoadError] = useState(false);
  const [modalAvatarError, setModalAvatarError] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setWhatsappOptIn(Boolean(user?.whatsappOptIn ?? true));
  }, [user?.whatsappOptIn]);

  useEffect(() => {
    setAvatarLoadError(false);
  }, [user?.avatar]);

  const handleLogout = async () => {
    await logout();
    router.replace('/(auth)/welcome');
  };

  const toggleWhatsappOptIn = async (nextVal: boolean) => {
    setWhatsappOptIn(nextVal);
    try {
      const res = await updateAccountProfile({ whatsappOptIn: nextVal });
      if (res.success && res.data) await updateUser(res.data);
    } catch (err: any) {
      setWhatsappOptIn(!nextVal);
      Alert.alert('Error', extractErrorMessage(err, 'Could not update WhatsApp preference'));
    }
  };

  const openEditModal = () => {
    setName(user?.name || '');
    setEmail(user?.email || '');
    setWhatsappNumber(String(user?.whatsappNumber || user?.phone || '').replace(/\D/g, '').slice(-10));
    setDraftAvatar(user?.avatar ? resolveImageUrl(user.avatar, '') || null : null);
    setSelectedPhotoAsset(null);
    setPhotoError('');
    setModalAvatarError(false);
    setEditModal(true);
  };

  const handlePickProfilePhoto = async () => {
    if (saving) return;
    setPhotoError('');

    if (Platform.OS !== 'web') {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        return Alert.alert('Permission Needed', 'Please allow photo library access to upload a profile photo.');
      }
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (result.canceled || !result.assets?.[0]?.uri) return;

    const asset = result.assets[0];
    const mime = asset.mimeType?.toLowerCase();
    const candidateName = (asset.fileName || asset.uri.split('?')[0] || '').toLowerCase();
    const extMatch = /\.(\w+)$/.exec(candidateName);
    const ext = extMatch?.[1];

    const dataUriMimeMatch = asset.uri.startsWith('data:')
      ? /^data:(image\/[a-z0-9.+-]+);/i.exec(asset.uri)?.[1]?.toLowerCase()
      : undefined;
    const effectiveMime = mime || dataUriMimeMatch;

    if (effectiveMime) {
      if (!ALLOWED_IMAGE_MIME_TYPES.has(effectiveMime)) {
        const msg = 'Unsupported image format. Please choose a JPG, JPEG, PNG, or WEBP photo.';
        setPhotoError(msg);
        Alert.alert('Invalid File Format', msg);
        return;
      }
    } else if (!ext || !ALLOWED_IMAGE_EXTENSIONS.has(ext)) {
      const msg = 'Unsupported image format. Please choose a JPG, JPEG, PNG, or WEBP photo.';
      setPhotoError(msg);
      Alert.alert('Invalid File Format', msg);
      return;
    }

    let sizeBytes = typeof asset.fileSize === 'number' ? asset.fileSize : undefined;
    if (sizeBytes === undefined) {
      try {
        const resp = await fetch(asset.uri);
        const blob = await resp.blob();
        sizeBytes = blob.size;
      } catch {
        // Fallback if platform URI cannot be inspected via fetch
      }
    }

    if (typeof sizeBytes === 'number' && sizeBytes > MAX_PROFILE_PHOTO_BYTES) {
      const msg = 'Profile photo must be 5 MB or smaller.';
      setPhotoError(msg);
      Alert.alert('File Too Large', msg);
      return;
    }

    setDraftAvatar(asset.uri);
    setSelectedPhotoAsset({
      uri: asset.uri,
      mimeType: effectiveMime || null,
      fileName: asset.fileName || null,
    });
    setModalAvatarError(false);
  };

  const handleRemoveProfilePhoto = () => {
    if (saving) return;
    setDraftAvatar(null);
    setSelectedPhotoAsset(null);
    setPhotoError('');
    setModalAvatarError(false);
  };

  const handleSaveProfile = async () => {
    const cleanName = name.trim();
    const cleanEmail = email.trim();
    const cleanWa = whatsappNumber.replace(/\D/g, '').slice(-10);

    if (cleanName.length < 2) {
      return Alert.alert('Invalid Name', 'Please enter at least 2 characters for your name.');
    }
    if (whatsappNumber.trim().length > 0 && cleanWa.length !== 10) {
      return Alert.alert('Invalid WhatsApp Number', 'Enter a 10-digit WhatsApp number or leave blank.');
    }

    setSaving(true);
    setPhotoError('');
    try {
      let nextAvatar: string | null | undefined;
      if (selectedPhotoAsset) {
        const uploaded = await uploadProfilePhoto(selectedPhotoAsset);
        nextAvatar = uploaded.url;
      } else if (draftAvatar === null && Boolean(user?.avatar)) {
        nextAvatar = null;
      }

      const payload: {
        name: string;
        email?: string;
        whatsappNumber: string;
        avatar?: string | null;
      } = {
        name: cleanName,
        email: cleanEmail || undefined,
        whatsappNumber: cleanWa,
      };
      if (nextAvatar !== undefined) {
        payload.avatar = nextAvatar;
      }

      const res = await updateAccountProfile(payload);
      if (res?.success === false) {
        throw new Error(res?.message || 'Failed to update profile');
      }

      if (res?.data) {
        await updateUser({
          ...res.data,
          ...(nextAvatar !== undefined && res.data.avatar === undefined ? { avatar: nextAvatar } : {}),
        });
      } else {
        await updateUser({
          name: cleanName,
          email: cleanEmail || null,
          whatsappNumber: cleanWa,
          ...(nextAvatar !== undefined ? { avatar: nextAvatar } : {}),
        });
      }

      setSelectedPhotoAsset(null);
      setAvatarLoadError(false);
      setEditModal(false);
      Alert.alert('Saved', 'Profile updated successfully.');
    } catch (err: any) {
      const message = extractErrorMessage(err, 'Failed to update profile');
      if (selectedPhotoAsset) {
        setPhotoError(message);
      }
      Alert.alert('Error', message);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      'Delete Account',
      'For security, tenant account deletion is verified via support@pgsathi.in to protect active rent receipts.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Email Support',
          onPress: () => Linking.openURL('mailto:support@pgsathi.in?subject=Account%20Deletion%20Request'),
        },
      ]
    );
  };

  if (!isAuthenticated) {
    return (
      <SafeAreaView className="flex-1 bg-canvas justify-center px-6" edges={['top']}>
        <View className="bg-white rounded-3xl p-6 border border-neutral-200/80 items-center" style={SHADOWS.card}>
          <View className="mb-4">
            <BrandLogo variant="horizontal" width={160} height={42} />
          </View>
          <Text className="text-xl font-black text-neutral-900 mb-1.5 text-center">
            Tenants Portal
          </Text>
          <Text className="text-xs text-neutral-500 text-center leading-5 mb-5">
            Register once to contact PG owners, book vacant rooms, pay rent, and sync your wishlist.
          </Text>

          <TouchableOpacity
            onPress={() => router.push('/(auth)/register?role=TENANT')}
            className="w-full bg-primary-600 rounded-2xl items-center justify-center mb-2.5"
            style={{ height: 48 }}
            activeOpacity={0.85}
          >
            <Text className="text-white font-bold text-sm">Create Free Tenant Account</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => router.push('/(auth)/login?role=TENANT')}
            className="w-full bg-primary-50 border border-primary-200 rounded-2xl items-center justify-center mb-4"
            style={{ height: 46 }}
            activeOpacity={0.85}
          >
            <Text className="text-primary-700 font-bold text-sm">Already Registered? Sign In</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => router.replace('/(auth)/welcome')}
            className="pt-3 border-t border-neutral-100 w-full items-center"
          >
            <Text className="text-xs font-bold text-neutral-600">
              Switch Role (PG Owner / Manager / Partner) →
            </Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const memberSince = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
    : 'Verified Member';
  const profileAvatarUrl = !avatarLoadError ? resolveImageUrl(user?.avatar, '') : '';
  const modalPreviewUrl = !modalAvatarError && draftAvatar ? draftAvatar : '';

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top']}>
      <View className="px-4 pt-2.5 pb-2.5 bg-white border-b border-neutral-100 flex-row items-center justify-between">
        <View className="flex-row items-center gap-2">
          <BrandLogo variant="icon" width={32} height={32} />
          <Text className="text-[17px] font-black text-neutral-900">My Profile</Text>
        </View>
        <TouchableOpacity onPress={openEditModal} className="w-8 h-8 bg-neutral-100 rounded-full items-center justify-center">
          <Edit3 size={15} color={COLORS.neutral[700]} />
        </TouchableOpacity>
      </View>

      <ScrollView className="flex-1 px-3.5 pt-3" showsVerticalScrollIndicator={false}>
        {/* Hero Card */}
        <View className="bg-white rounded-2xl p-3.5 mb-3 border border-neutral-200/80" style={SHADOWS.card}>
          <View className="flex-row items-center mb-2.5">
            <TouchableOpacity
              onPress={openEditModal}
              activeOpacity={0.85}
              className="w-14 h-14 rounded-full border-2 border-primary-600 bg-primary-50 items-center justify-center mr-3 overflow-hidden"
            >
              {profileAvatarUrl ? (
                <Image
                  source={{ uri: profileAvatarUrl }}
                  className="w-full h-full"
                  resizeMode="cover"
                  onError={() => setAvatarLoadError(true)}
                />
              ) : (
                <Text className="text-lg font-black text-primary-700">
                  {(user?.name || 'U').charAt(0).toUpperCase()}
                </Text>
              )}
            </TouchableOpacity>
            <View className="flex-1">
              <Text className="text-base font-black text-neutral-900" numberOfLines={1}>
                {user?.name || 'Tenant'}
              </Text>
              <Text className="text-xs text-neutral-500 font-medium">
                {user?.phone ? `+91 ${String(user.phone).slice(-10)}` : 'No phone'}
              </Text>
              <View className="flex-row items-center gap-1.5 mt-1.5">
                <View className="bg-primary-50 border border-primary-200 px-2 py-0.5 rounded-full">
                  <Text className="text-[9px] font-black text-primary-700 uppercase">
                    {user?.role || 'TENANT'}
                  </Text>
                </View>
                <View className="bg-green-50 border border-green-200 px-2 py-0.5 rounded-full">
                  <Text className="text-[9px] font-black text-green-700 uppercase">VERIFIED</Text>
                </View>
              </View>
            </View>
          </View>
          <View className="flex-row items-center justify-between pt-2 border-t border-neutral-100">
            <TouchableOpacity onPress={openEditModal}>
              <Text className="text-[11px] font-bold text-primary-700">Edit Personal Details</Text>
            </TouchableOpacity>
            <Text className="text-[11px] text-neutral-400">{memberSince}</Text>
          </View>
        </View>

        {/* Personal Info */}
        <View className="bg-white rounded-2xl p-3.5 mb-3 border border-neutral-200/80" style={SHADOWS.card}>
          <Text className="text-xs font-black uppercase tracking-wider text-neutral-500 mb-2">
            Account Information
          </Text>
          <View className="flex-row items-center py-2 border-b border-neutral-100">
            <View className="w-8 h-8 rounded-lg bg-primary-50 items-center justify-center mr-2.5">
              <BadgeCheck size={15} color={COLORS.primary[600]} />
            </View>
            <View className="flex-1">
              <Text className="text-[10px] text-neutral-400 font-semibold">Full Name</Text>
              <Text className="text-[13px] font-bold text-neutral-900">{user?.name || 'Not set'}</Text>
            </View>
          </View>
          <View className="flex-row items-center py-2 border-b border-neutral-100">
            <View className="w-8 h-8 rounded-lg bg-primary-50 items-center justify-center mr-2.5">
              <Phone size={15} color={COLORS.primary[600]} />
            </View>
            <View className="flex-1">
              <Text className="text-[10px] text-neutral-400 font-semibold">Phone / WhatsApp</Text>
              <Text className="text-[13px] font-bold text-neutral-900">
                {user?.phone || 'Not set'} {user?.whatsappNumber ? `(WA: ${user.whatsappNumber})` : ''}
              </Text>
            </View>
          </View>
          <View className="flex-row items-center pt-2">
            <View className="w-8 h-8 rounded-lg bg-primary-50 items-center justify-center mr-2.5">
              <Mail size={15} color={COLORS.primary[600]} />
            </View>
            <View className="flex-1">
              <Text className="text-[10px] text-neutral-400 font-semibold">Email</Text>
              <Text className={`text-[13px] font-bold ${user?.email ? 'text-neutral-900' : 'text-neutral-400'}`}>
                {user?.email || 'Add email via Edit Profile'}
              </Text>
            </View>
          </View>
        </View>

        {/* Preferences */}
        <View className="bg-white rounded-2xl border border-neutral-200/80 overflow-hidden mb-3" style={SHADOWS.card}>
          <View className="px-3.5 py-2.5 flex-row items-center justify-between">
            <View className="flex-1 pr-3">
              <Text className="text-[13px] font-bold text-neutral-900">WhatsApp Rent &amp; Receipt Alerts</Text>
              <Text className="text-[11px] text-neutral-500">Receive rent reminders &amp; confirmations on WhatsApp</Text>
            </View>
            <Switch
              value={whatsappOptIn}
              onValueChange={toggleWhatsappOptIn}
              trackColor={{ false: COLORS.neutral[200], true: COLORS.primary[600] }}
            />
          </View>
        </View>

        {/* Activity & Stays */}
        <Text className="text-xs font-black uppercase tracking-wider text-neutral-500 mb-2 px-1">
          My Activity &amp; Stays
        </Text>
        <View className="bg-white rounded-2xl border border-neutral-200/80 overflow-hidden mb-3" style={SHADOWS.card}>
          {[
            { label: 'My Stays & Visits', icon: <CalendarClock size={15} color={COLORS.primary[600]} />, route: '/(tenant)/bookings', bg: 'bg-primary-50' },
            { label: 'Rent & Receipts', icon: <IndianRupee size={15} color="#16a34a" />, route: '/(tenant)/(tabs)/rent', bg: 'bg-green-50' },
            { label: 'Complaints & Issues', icon: <MessageSquareWarning size={15} color="#ea580c" />, route: '/(tenant)/(tabs)/complaints', bg: 'bg-orange-50' },
            { label: 'Saved PGs', icon: <Heart size={15} color="#ef4444" />, route: '/(tenant)/(tabs)/saved', bg: 'bg-red-50' },
            { label: 'Notifications', icon: <Bell size={15} color={COLORS.primary[700]} />, route: '/(tenant)/notifications', bg: 'bg-primary-50' },
            { label: 'Refer & Earn / Partner', icon: <Gift size={15} color="#059669" />, route: '/(tenant)/refer', bg: 'bg-emerald-50' },
          ].map((item, idx, arr) => (
            <TouchableOpacity
              key={item.route}
              onPress={() => router.push(item.route as any)}
              className={`px-3.5 py-2.5 flex-row items-center justify-between ${idx < arr.length - 1 ? 'border-b border-neutral-100' : ''}`}
            >
              <View className="flex-row items-center">
                <View className={`w-8 h-8 rounded-lg items-center justify-center mr-2.5 ${item.bg}`}>
                  {item.icon}
                </View>
                <Text className="text-[13px] font-bold text-neutral-900">{item.label}</Text>
              </View>
              <ChevronRight size={16} color={COLORS.neutral[400]} />
            </TouchableOpacity>
          ))}
        </View>

        {/* Security, Support & Legal */}
        <Text className="text-xs font-black uppercase tracking-wider text-neutral-500 mb-2 px-1">
          Security, Support &amp; About
        </Text>
        <View className="bg-white rounded-2xl border border-neutral-200/80 overflow-hidden mb-3" style={SHADOWS.card}>
          <TouchableOpacity
            onPress={() => router.push('/(auth)/change-password')}
            className="px-3.5 py-2.5 flex-row items-center justify-between border-b border-neutral-100"
          >
            <View className="flex-row items-center">
              <View className="w-8 h-8 rounded-lg bg-blue-50 items-center justify-center mr-2.5">
                <Lock size={15} color="#2563eb" />
              </View>
              <Text className="text-[13px] font-bold text-neutral-900">Change Password</Text>
            </View>
            <ChevronRight size={16} color={COLORS.neutral[400]} />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => Linking.openURL('mailto:support@pgsathi.in')}
            className="px-3.5 py-2.5 flex-row items-center justify-between border-b border-neutral-100"
          >
            <View className="flex-row items-center">
              <View className="w-8 h-8 rounded-lg bg-primary-50 items-center justify-center mr-2.5">
                <Mail size={15} color={COLORS.primary[600]} />
              </View>
              <Text className="text-[13px] font-bold text-neutral-900">Email Support</Text>
            </View>
            <ChevronRight size={16} color={COLORS.neutral[400]} />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => Linking.openURL(`${WEB_URL}/privacy`)}
            className="px-3.5 py-2.5 flex-row items-center justify-between border-b border-neutral-100"
          >
            <View className="flex-row items-center">
              <View className="w-8 h-8 rounded-lg bg-primary-50 items-center justify-center mr-2.5">
                <ShieldCheck size={15} color={COLORS.primary[600]} />
              </View>
              <Text className="text-[13px] font-bold text-neutral-900">Privacy Policy</Text>
            </View>
            <ChevronRight size={16} color={COLORS.neutral[400]} />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => Linking.openURL(`${WEB_URL}/terms`)}
            className="px-3.5 py-2.5 flex-row items-center justify-between border-b border-neutral-100"
          >
            <View className="flex-row items-center">
              <View className="w-8 h-8 rounded-lg bg-primary-50 items-center justify-center mr-2.5">
                <FileText size={15} color={COLORS.primary[600]} />
              </View>
              <Text className="text-[13px] font-bold text-neutral-900">Terms of Service</Text>
            </View>
            <ChevronRight size={16} color={COLORS.neutral[400]} />
          </TouchableOpacity>
          <View className="px-3.5 py-2.5 flex-row items-center">
            <View className="w-8 h-8 rounded-lg bg-primary-50 items-center justify-center mr-2.5">
              <Info size={15} color={COLORS.primary[600]} />
            </View>
            <View>
              <Text className="text-[13px] font-bold text-neutral-900">App Version</Text>
              <Text className="text-[11px] text-neutral-500">PG Sathi Mobile 2.0.0</Text>
            </View>
          </View>
        </View>

        <View className="bg-white rounded-2xl border border-neutral-200/80 overflow-hidden mb-8" style={SHADOWS.card}>
          <TouchableOpacity
            onPress={handleDeleteAccount}
            className="px-3.5 py-2.5 border-b border-neutral-100 flex-row items-center justify-between"
          >
            <View className="flex-row items-center">
              <View className="w-8 h-8 rounded-lg bg-red-50 items-center justify-center mr-2.5">
                <Trash2 size={15} color={COLORS.error} />
              </View>
              <Text className="text-[13px] font-bold text-red-600">Delete Account</Text>
            </View>
            <ChevronRight size={16} color={COLORS.neutral[400]} />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handleLogout}
            className="px-3.5 py-2.5 flex-row items-center justify-between"
          >
            <View className="flex-row items-center">
              <View className="w-8 h-8 rounded-lg bg-red-50 items-center justify-center mr-2.5">
                <LogOut size={15} color={COLORS.error} />
              </View>
              <Text className="text-[13px] font-bold text-red-600">Sign Out</Text>
            </View>
            <ChevronRight size={16} color={COLORS.error} />
          </TouchableOpacity>
        </View>
      </ScrollView>

      <Modal
        visible={editModal}
        animationType="slide"
        transparent
        onRequestClose={() => {
          if (!saving) setEditModal(false);
        }}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          className="flex-1 bg-black/50 justify-end"
        >
          <View className="bg-white rounded-t-3xl px-6 pt-6 pb-8 max-h-[90%]">
            <View className="flex-row justify-between items-center mb-4">
              <Text className="text-lg font-black text-neutral-900">Edit Profile</Text>
              <TouchableOpacity
                onPress={() => !saving && setEditModal(false)}
                disabled={saving}
                className="w-8 h-8 bg-neutral-100 rounded-full items-center justify-center"
              >
                <X size={18} color="#171717" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              {/* Profile Photo Upload Section */}
              <View className="items-center mb-5 pb-4 border-b border-neutral-100">
                <TouchableOpacity
                  onPress={handlePickProfilePhoto}
                  disabled={saving}
                  activeOpacity={0.85}
                  className="relative mb-3"
                  accessibilityLabel="Upload Profile Photo"
                >
                  <View className="w-24 h-24 rounded-full border-2 border-primary-600 bg-primary-50 items-center justify-center overflow-hidden">
                    {modalPreviewUrl ? (
                      <Image
                        source={{ uri: modalPreviewUrl }}
                        className="w-full h-full"
                        resizeMode="cover"
                        onError={() => setModalAvatarError(true)}
                      />
                    ) : (
                      <Text className="text-2xl font-black text-primary-700">
                        {(name.trim() || user?.name || 'U').charAt(0).toUpperCase()}
                      </Text>
                    )}
                  </View>
                  <View
                    className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-primary-600 border-2 border-white items-center justify-center"
                    style={SHADOWS.card}
                  >
                    <Camera size={14} color="#FFFFFF" />
                  </View>
                </TouchableOpacity>

                <View className="flex-row items-center gap-2.5">
                  <TouchableOpacity
                    onPress={handlePickProfilePhoto}
                    disabled={saving}
                    activeOpacity={0.85}
                    className="bg-primary-50 border border-primary-200 px-3.5 py-1.5 rounded-full"
                  >
                    <Text className="text-xs font-bold text-primary-700">
                      {modalPreviewUrl ? 'Change Photo' : 'Upload Profile Photo'}
                    </Text>
                  </TouchableOpacity>
                  {modalPreviewUrl ? (
                    <TouchableOpacity
                      onPress={handleRemoveProfilePhoto}
                      disabled={saving}
                      activeOpacity={0.85}
                      className="bg-red-50 border border-red-200 px-3 py-1.5 rounded-full flex-row items-center gap-1"
                    >
                      <Trash2 size={12} color={COLORS.error} />
                      <Text className="text-xs font-bold text-red-600">Remove</Text>
                    </TouchableOpacity>
                  ) : null}
                </View>

                <Text className="text-xs text-neutral-500 text-center mt-2">
                  Upload a clear profile picture
                </Text>
                {photoError ? (
                  <Text className="text-xs font-semibold text-red-600 text-center mt-1.5">
                    {photoError}
                  </Text>
                ) : null}
              </View>

              <Text className="text-xs font-bold text-neutral-600 mb-1">Full Name *</Text>
              <TextInput
                value={name}
                onChangeText={setName}
                className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 h-11 mb-3 text-neutral-900 font-semibold"
              />
              <Text className="text-xs font-bold text-neutral-600 mb-1">Email</Text>
              <TextInput
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                keyboardType="email-address"
                placeholder="Optional email address"
                className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 h-11 mb-3 text-neutral-900"
              />
              <Text className="text-xs font-bold text-neutral-600 mb-1">WhatsApp Number (10 digits)</Text>
              <TextInput
                value={whatsappNumber}
                onChangeText={(v) => setWhatsappNumber(v.replace(/\D/g, '').slice(0, 10))}
                maxLength={10}
                keyboardType="numeric"
                placeholder="10-digit WhatsApp number"
                className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 h-11 mb-5 text-neutral-900 font-semibold"
              />
              <TouchableOpacity
                onPress={handleSaveProfile}
                disabled={saving}
                className="bg-primary-600 py-3.5 rounded-xl items-center flex-row justify-center gap-2"
              >
                {saving ? <ActivityIndicator size="small" color="#FFFFFF" /> : null}
                <Text className="text-white font-bold">
                  {saving ? (selectedPhotoAsset ? 'Uploading & Saving...' : 'Saving...') : 'Save Changes'}
                </Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}
