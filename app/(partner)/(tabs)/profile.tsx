import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, TextInput, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuthStore } from '../../../src/store/authStore';
import { useRouter } from 'expo-router';
import {
  LogOut,
  Save,
  Settings,
  Megaphone,
  Users,
  Building2,
  Trophy,
  BadgePercent,
  BarChart3,
  Bell,
  ChevronRight,
} from 'lucide-react-native';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchPartnerProfile, updatePartnerProfile } from '../../../src/services/partnerService';
import { extractErrorMessage } from '../../../src/services/api';
import { ScreenHeader } from '../../../src/components';
import { COLORS, SHADOWS } from '../../../src/theme/tokens';

export default function PartnerProfileScreen() {
  const router = useRouter();
  const { logout, isAuthenticated } = useAuthStore();
  const queryClient = useQueryClient();

  const { data: profile, isLoading } = useQuery({
    queryKey: ['partner-profile'],
    queryFn: fetchPartnerProfile,
    enabled: isAuthenticated,
  });

  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [city, setCity] = useState('');
  const [address, setAddress] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (profile) {
      setName(profile.user?.name || '');
      setCompany(profile.company || '');
      setCity(profile.city || '');
      setAddress(profile.address || '');
    }
  }, [profile]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await updatePartnerProfile('profile', { name, company, city, address });
      queryClient.invalidateQueries({ queryKey: ['partner-profile'] });
      queryClient.invalidateQueries({ queryKey: ['partner-dashboard'] });
      Alert.alert('Saved', 'Partner profile updated.');
    } catch (err: any) {
      Alert.alert('Error', extractErrorMessage(err, 'Failed to save profile'));
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    router.replace('/(auth)/login');
  };

  const moreLinks = [
    { label: 'Marketing & Pitch Kit', icon: <Megaphone size={18} color="#db2777" />, route: '/(partner)/marketing', bg: 'bg-pink-50' },
    { label: 'Referred Owners', icon: <Users size={18} color="#2563eb" />, route: '/(partner)/owners', bg: 'bg-blue-50' },
    { label: 'Referred PGs', icon: <Building2 size={18} color={COLORS.primary[600]} />, route: '/(partner)/pgs', bg: 'bg-primary-50' },
    { label: 'Leaderboard', icon: <Trophy size={18} color="#eab308" />, route: '/(partner)/leaderboard', bg: 'bg-amber-50' },
    { label: 'Plans & Rates', icon: <BadgePercent size={18} color="#059669" />, route: '/(partner)/plans', bg: 'bg-emerald-50' },
    { label: 'Reports & Funnel', icon: <BarChart3 size={18} color="#0284c7" />, route: '/(partner)/reports', bg: 'bg-sky-50' },
    { label: 'Notifications', icon: <Bell size={18} color="#e11d48" />, route: '/(partner)/notifications', bg: 'bg-rose-50' },
    { label: 'Bank & Payout Settings', icon: <Settings size={18} color={COLORS.neutral[700]} />, route: '/(partner)/settings', bg: 'bg-neutral-100' },
  ];

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top']}>
      <ScreenHeader
        title="Partner Menu & Profile"
        subtitle={profile?.partnerCode ? `Code: ${profile.partnerCode} • ${profile.status}` : 'Account & Workspace'}
        showBack={false}
        rightSlot={
          <TouchableOpacity onPress={() => router.push('/(partner)/settings')} className="bg-neutral-100 p-2 rounded-full">
            <Settings size={18} color={COLORS.neutral[700]} />
          </TouchableOpacity>
        }
      />

      {isLoading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color={COLORS.primary[600]} />
        </View>
      ) : (
        <ScrollView className="flex-1 p-5" showsVerticalScrollIndicator={false}>
          <Text className="text-xs font-extrabold text-neutral-400 uppercase tracking-wider mb-2.5 px-1">
            All Partner Sections
          </Text>
          <View className="bg-white rounded-3xl border border-neutral-200/80 overflow-hidden mb-6" style={SHADOWS.card}>
            {moreLinks.map((item, idx) => (
              <TouchableOpacity
                key={item.route}
                onPress={() => router.push(item.route as any)}
                className={`p-3.5 flex-row items-center justify-between ${
                  idx < moreLinks.length - 1 ? 'border-b border-neutral-100' : ''
                }`}
              >
                <View className="flex-row items-center">
                  <View className={`w-9 h-9 rounded-xl items-center justify-center mr-3 ${item.bg}`}>
                    {item.icon}
                  </View>
                  <Text className="text-sm font-bold text-neutral-900">{item.label}</Text>
                </View>
                <ChevronRight size={17} color={COLORS.neutral[400]} />
              </TouchableOpacity>
            ))}
          </View>

          <Text className="text-xs font-extrabold text-neutral-400 uppercase tracking-wider mb-2.5 px-1">
            Partner Details
          </Text>
          <View className="bg-white rounded-3xl p-5 border border-neutral-200/80 mb-5" style={SHADOWS.card}>
            <Text className="text-xs font-bold text-neutral-700 mb-1.5">Full Name</Text>
            <TextInput value={name} onChangeText={setName} className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 h-12 mb-3" />

            <Text className="text-xs font-bold text-neutral-700 mb-1.5">Company / Agency Name</Text>
            <TextInput value={company} onChangeText={setCompany} placeholder="Optional" className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 h-12 mb-3" />

            <Text className="text-xs font-bold text-neutral-700 mb-1.5">City</Text>
            <TextInput value={city} onChangeText={setCity} placeholder="City" className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 h-12 mb-3" />

            <Text className="text-xs font-bold text-neutral-700 mb-1.5">Address</Text>
            <TextInput value={address} onChangeText={setAddress} placeholder="Address" className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 h-12 mb-5" />

            <TouchableOpacity
              onPress={handleSave}
              disabled={saving}
              className="bg-primary-600 py-3.5 rounded-xl flex-row items-center justify-center gap-2"
            >
              <Save size={17} color="#fff" />
              <Text className="text-white font-bold">{saving ? 'Saving...' : 'Save Profile'}</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            onPress={handleLogout}
            className="bg-white border border-red-200 py-3.5 rounded-2xl flex-row items-center justify-center gap-2 mb-10"
            style={SHADOWS.card}
          >
            <LogOut size={18} color={COLORS.error} />
            <Text className="text-red-600 font-bold">Sign Out</Text>
          </TouchableOpacity>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
