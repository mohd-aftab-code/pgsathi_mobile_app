import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Modal, TextInput, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuthStore } from '../../../src/store/authStore';
import { useRouter } from 'expo-router';
import {
  User,
  LogOut,
  Phone,
  Mail,
  Shield,
  ChevronRight,
  CalendarClock,
  Heart,
  Lock,
  Gift,
  Edit3,
  X,
} from 'lucide-react-native';
import { updateAccountProfile } from '../../../src/services/listingService';
import { extractErrorMessage } from '../../../src/services/api';
import { SHADOWS } from '../../../src/theme/tokens';

export default function TenantProfile() {
  const { user, isAuthenticated, logout, updateUser } = useAuthStore();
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

  const handleSaveProfile = async () => {
    setSaving(true);
    try {
      const res = await updateAccountProfile({
        name: name.trim() || undefined,
        email: email.trim() || undefined,
        whatsappNumber: whatsappNumber.trim(),
      });
      if (res.success && res.data) {
        await updateUser(res.data);
      }
      setEditModal(false);
      Alert.alert('Saved', 'Profile updated successfully.');
    } catch (err: any) {
      Alert.alert('Error', extractErrorMessage(err, 'Failed to update profile'));
    } finally {
      setSaving(false);
    }
  };

  const renderMenuItem = (icon: any, title: string, color: string, onPress: () => void) => (
    <TouchableOpacity
      className="flex-row items-center justify-between py-4 border-b border-neutral-100"
      onPress={onPress}
    >
      <View className="flex-row items-center gap-3">
        <View className="w-10 h-10 rounded-full items-center justify-center" style={{ backgroundColor: `${color}15` }}>
          {icon}
        </View>
        <Text className="font-bold text-neutral-900 text-base">{title}</Text>
      </View>
      <ChevronRight size={20} color="#a3a3a3" />
    </TouchableOpacity>
  );

  if (!isAuthenticated) {
    return (
      <SafeAreaView className="flex-1 bg-canvas justify-center items-center px-6" edges={['top']}>
        <View className="w-20 h-20 rounded-full bg-primary-100 items-center justify-center mb-4">
          <User size={36} color="#7c3aed" />
        </View>
        <Text className="text-xl font-black text-neutral-900 mb-2">Guest Mode</Text>
        <Text className="text-sm text-neutral-500 text-center mb-6">
          Log in to manage your PG stay, pay rent, raise complaints, and save PGs.
        </Text>
        <TouchableOpacity
          onPress={() => router.push('/(auth)/login')}
          className="bg-primary-600 px-8 py-3.5 rounded-xl"
        >
          <Text className="text-white font-bold text-base">Login / Sign Up</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top']}>
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        <View className="px-5 pt-8 pb-6">
          <View className="bg-white rounded-3xl p-6 border border-neutral-200/80 items-center relative" style={SHADOWS.card}>
            <TouchableOpacity
              onPress={() => {
                setName(user?.name || '');
                setEmail(user?.email || '');
                setWhatsappNumber(user?.whatsappNumber || user?.phone || '');
                setEditModal(true);
              }}
              className="absolute top-4 right-4 bg-neutral-100 p-2 rounded-full"
            >
              <Edit3 size={16} color="#52525b" />
            </TouchableOpacity>

            <View className="w-20 h-20 rounded-full bg-violet-100 items-center justify-center mb-3 border-2 border-violet-200">
              <Text className="text-2xl font-black text-violet-700">
                {(user?.name || 'U').charAt(0).toUpperCase()}
              </Text>
            </View>
            <Text className="text-2xl font-black text-neutral-900 mb-1">{user?.name || 'Tenant'}</Text>
            <Text className="text-neutral-500 font-medium">{user?.phone || 'No phone'}</Text>

            <View className="flex-row items-center gap-2 mt-3 bg-green-50 px-3 py-1 rounded-full border border-green-100">
              <Shield size={14} color="#16a34a" />
              <Text className="text-green-700 font-bold text-xs uppercase tracking-wider">{user?.role || 'TENANT'}</Text>
            </View>
          </View>
        </View>

        <View className="px-5 mb-6">
          <Text className="text-lg font-black text-neutral-900 mb-3 ml-1">Account Info</Text>
          <View className="bg-white rounded-2xl p-4 border border-neutral-200/80" style={SHADOWS.card}>
            <View className="flex-row items-center gap-3 py-2">
              <Phone size={18} color="#737373" />
              <Text className="text-neutral-900 font-medium flex-1">{user?.phone || 'Not set'}</Text>
            </View>
            <View className="h-px bg-neutral-100 my-2" />
            <View className="flex-row items-center gap-3 py-2">
              <Mail size={18} color="#737373" />
              <Text className="text-neutral-900 font-medium flex-1">{user?.email || 'No email set'}</Text>
            </View>
          </View>
        </View>

        <View className="px-5 mb-6">
          <Text className="text-lg font-black text-neutral-900 mb-3 ml-1">My Activity</Text>
          <View className="bg-white rounded-2xl px-4 py-1 border border-neutral-200/80" style={SHADOWS.card}>
            {renderMenuItem(<CalendarClock size={20} color="#7c3aed" />, 'My Stays & Visits', '#7c3aed', () => router.push('/(tenant)/bookings'))}
            {renderMenuItem(<Heart size={20} color="#ef4444" />, 'Saved PGs', '#ef4444', () => router.push('/(tenant)/(tabs)/saved'))}
            {renderMenuItem(<Gift size={20} color="#16a34a" />, 'Refer & Earn / Partner', '#16a34a', () => router.push('/(tenant)/refer'))}
          </View>
        </View>

        <View className="px-5 mb-10">
          <Text className="text-lg font-black text-neutral-900 mb-3 ml-1">Security & Session</Text>
          <View className="bg-white rounded-2xl px-4 py-1 border border-neutral-200/80" style={SHADOWS.card}>
            {renderMenuItem(<Lock size={20} color="#3b82f6" />, 'Change Password', '#3b82f6', () => router.push('/(auth)/change-password'))}
            <TouchableOpacity className="flex-row items-center justify-between py-4" onPress={handleLogout}>
              <View className="flex-row items-center gap-3">
                <View className="w-10 h-10 rounded-full bg-red-50 items-center justify-center">
                  <LogOut size={20} color="#dc2626" />
                </View>
                <Text className="font-bold text-red-600 text-base">Logout</Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      <Modal visible={editModal} animationType="slide" transparent>
        <View className="flex-1 bg-black/50 justify-end">
          <View className="bg-white rounded-t-3xl p-6">
            <View className="flex-row justify-between items-center mb-4">
              <Text className="text-lg font-black text-neutral-900">Edit Profile</Text>
              <TouchableOpacity onPress={() => setEditModal(false)}><X size={22} color="#171717" /></TouchableOpacity>
            </View>
            <Text className="text-xs font-bold text-neutral-600 mb-1">Full Name</Text>
            <TextInput value={name} onChangeText={setName} className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 mb-3" />
            <Text className="text-xs font-bold text-neutral-600 mb-1">Email</Text>
            <TextInput value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 mb-3" />
            <Text className="text-xs font-bold text-neutral-600 mb-1">WhatsApp Number</Text>
            <TextInput value={whatsappNumber} onChangeText={setWhatsappNumber} maxLength={10} keyboardType="numeric" className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 mb-5" />
            <TouchableOpacity onPress={handleSaveProfile} disabled={saving} className="bg-violet-600 py-3.5 rounded-xl items-center">
              <Text className="text-white font-bold">{saving ? 'Saving...' : 'Save Changes'}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
