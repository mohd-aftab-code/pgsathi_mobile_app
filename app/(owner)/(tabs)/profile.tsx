import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Modal, TextInput, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuthStore } from '../../../src/store/authStore';
import { useRouter } from 'expo-router';
import {
  TrendingUp,
  Zap,
  Star,
  LogOut,
  ChevronRight,
  UserCircle,
  ShieldCheck,
  Lock,
  Edit3,
  X,
  Building2,
  Gift,
  Bell,
  AlertCircle,
  Plus,
} from 'lucide-react-native';
import { updateAccountProfile } from '../../../src/services/listingService';
import { extractErrorMessage } from '../../../src/services/api';
import { COLORS, SHADOWS } from '../../../src/theme/tokens';

export default function OwnerProfile() {
  const { user, logout, updateUser } = useAuthStore();
  const router = useRouter();
  const [editModal, setEditModal] = useState(false);
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [whatsappNumber, setWhatsappNumber] = useState(user?.whatsappNumber || user?.phone || '');
  const [saving, setSaving] = useState(false);

  const handleLogout = async () => {
    await logout();
    router.replace('/(auth)/login');
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await updateAccountProfile({
        name: name.trim() || undefined,
        email: email.trim() || undefined,
        whatsappNumber: whatsappNumber.trim(),
      });
      if (res.success && res.data) await updateUser(res.data);
      setEditModal(false);
      Alert.alert('Saved', 'Profile updated.');
    } catch (err: any) {
      Alert.alert('Error', extractErrorMessage(err, 'Failed to update'));
    } finally {
      setSaving(false);
    }
  };

  const sections = [
    {
      title: 'Daily Operations',
      items: [
        { label: 'My PG Listings', icon: <Building2 size={19} color={COLORS.primary[600]} />, route: '/(owner)/listings', bg: 'bg-primary-50' },
        { label: 'List New PG', icon: <Plus size={19} color={COLORS.success} />, route: '/(owner)/add-pg', bg: 'bg-green-50' },
        { label: 'Complaints & Issues', icon: <AlertCircle size={19} color={COLORS.accent} />, route: '/(owner)/complaints', bg: 'bg-orange-50' },
        { label: 'Police & KYC Verification', icon: <ShieldCheck size={19} color="#2563eb" />, route: '/(owner)/verification', bg: 'bg-blue-50' },
      ],
    },
    {
      title: 'Marketplace & Growth',
      items: [
        { label: 'Performance Analytics', icon: <TrendingUp size={19} color={COLORS.primary[600]} />, route: '/(owner)/analytics', bg: 'bg-primary-50' },
        { label: 'Tenant Reviews', icon: <Star size={19} color={COLORS.success} />, route: '/(owner)/reviews', bg: 'bg-green-50' },
        { label: 'Refer & Earn', icon: <Gift size={19} color={COLORS.secondary} />, route: '/(owner)/refer', bg: 'bg-orange-50' },
      ],
    },
    {
      title: 'Management & Account',
      items: [
        { label: 'Subscription & Plans', icon: <Zap size={19} color={COLORS.warning} />, route: '/(owner)/subscription', bg: 'bg-amber-50' },
        { label: 'Notifications', icon: <Bell size={19} color={COLORS.primary[700]} />, route: '/(owner)/notifications', bg: 'bg-primary-50' },
        { label: 'Change Password', icon: <Lock size={19} color={COLORS.neutral[700]} />, route: '/(auth)/change-password', bg: 'bg-neutral-100' },
      ],
    },
  ];

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top']}>
      <View className="px-5 pt-5 pb-4 bg-white border-b border-neutral-200">
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center flex-1">
            <View className="w-14 h-14 bg-primary-100 rounded-full items-center justify-center mr-3.5 border border-primary-200">
              <UserCircle size={30} color={COLORS.primary[700]} />
            </View>
            <View className="flex-1">
              <Text className="text-xl font-black text-neutral-900" numberOfLines={1}>{user?.name || 'Owner'}</Text>
              <Text className="text-xs font-bold text-neutral-500 uppercase tracking-wider mt-0.5">
                {user?.phone || user?.role || 'OWNER'}
              </Text>
            </View>
          </View>
          <TouchableOpacity
            onPress={() => {
              setName(user?.name || '');
              setEmail(user?.email || '');
              setWhatsappNumber(user?.whatsappNumber || user?.phone || '');
              setEditModal(true);
            }}
            className="bg-neutral-100 p-2.5 rounded-full"
          >
            <Edit3 size={18} color={COLORS.neutral[600]} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView className="flex-1 px-5 pt-5" showsVerticalScrollIndicator={false}>
        {sections.map((section) => (
          <View key={section.title} className="mb-5">
            <Text className="text-xs font-extrabold text-neutral-400 uppercase tracking-wider mb-2.5 px-1">
              {section.title}
            </Text>
            <View className="bg-white rounded-3xl border border-neutral-200/80 overflow-hidden" style={SHADOWS.card}>
              {section.items.map((item, idx) => (
                <TouchableOpacity
                  key={item.route}
                  className={`p-4 flex-row items-center justify-between ${
                    idx < section.items.length - 1 ? 'border-b border-neutral-100' : ''
                  }`}
                  onPress={() => router.push(item.route as any)}
                >
                  <View className="flex-row items-center">
                    <View className={`w-10 h-10 rounded-xl items-center justify-center mr-3.5 ${item.bg}`}>
                      {item.icon}
                    </View>
                    <Text className="text-sm font-bold text-neutral-900">{item.label}</Text>
                  </View>
                  <ChevronRight size={18} color={COLORS.neutral[400]} />
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ))}

        <TouchableOpacity
          onPress={handleLogout}
          className="bg-white p-4 rounded-2xl mb-10 flex-row items-center justify-between border border-red-200"
          style={SHADOWS.card}
        >
          <View className="flex-row items-center">
            <View className="w-10 h-10 rounded-xl bg-red-50 items-center justify-center mr-3.5">
              <LogOut size={20} color={COLORS.error} />
            </View>
            <Text className="text-sm font-bold text-red-600">Sign Out</Text>
          </View>
        </TouchableOpacity>
      </ScrollView>

      <Modal visible={editModal} animationType="slide" transparent>
        <View className="flex-1 bg-black/50 justify-end">
          <View className="bg-white rounded-t-3xl p-6">
            <View className="flex-row justify-between items-center mb-4">
              <Text className="text-lg font-black text-neutral-900">Edit Owner Profile</Text>
              <TouchableOpacity onPress={() => setEditModal(false)}><X size={22} color={COLORS.neutral[900]} /></TouchableOpacity>
            </View>
            <TextInput value={name} onChangeText={setName} placeholder="Full Name" className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 mb-3" />
            <TextInput value={email} onChangeText={setEmail} placeholder="Email" autoCapitalize="none" className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 mb-3" />
            <TextInput value={whatsappNumber} onChangeText={setWhatsappNumber} placeholder="WhatsApp Number" maxLength={10} keyboardType="numeric" className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 mb-5" />
            <TouchableOpacity onPress={handleSave} disabled={saving} className="bg-primary-600 py-3.5 rounded-xl items-center">
              <Text className="text-white font-bold">{saving ? 'Saving...' : 'Save Changes'}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
