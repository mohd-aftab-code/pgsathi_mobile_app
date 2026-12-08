import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Linking,
} from 'react-native';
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
  Lock,
  Mail,
  ShieldCheck,
  FileText,
  Info,
} from 'lucide-react-native';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchPartnerProfile, updatePartnerProfile } from '../../../src/services/partnerService';
import { extractErrorMessage, WEB_URL } from '../../../src/services/api';
import { BrandLogo, ScreenHeader } from '../../../src/components';
import { COLORS, SHADOWS } from '../../../src/theme/tokens';

export default function PartnerProfileScreen() {
  const router = useRouter();
  const { user, logout, isAuthenticated, updateUser } = useAuthStore();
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
      setName(profile.user?.name || user?.name || '');
      setCompany(profile.company || '');
      setCity(profile.city || '');
      setAddress(profile.address || '');
    }
  }, [profile]);

  const handleSave = async () => {
    const cleanName = name.trim();
    if (cleanName.length < 2) {
      return Alert.alert('Invalid Name', 'Please enter at least 2 characters for your full name.');
    }
    setSaving(true);
    try {
      await updatePartnerProfile('profile', {
        name: cleanName,
        company: company.trim(),
        city: city.trim(),
        address: address.trim(),
      });
      await updateUser({ name: cleanName });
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
    router.replace('/(auth)/welcome');
  };

  const moreLinks = [
    { label: 'Marketing & Pitch Kit', icon: <Megaphone size={16} color="#db2777" />, route: '/(partner)/marketing', bg: 'bg-pink-50' },
    { label: 'Referred Owners', icon: <Users size={16} color="#2563eb" />, route: '/(partner)/owners', bg: 'bg-blue-50' },
    { label: 'Referred PGs', icon: <Building2 size={16} color={COLORS.primary[600]} />, route: '/(partner)/pgs', bg: 'bg-primary-50' },
    { label: 'Leaderboard', icon: <Trophy size={16} color="#eab308" />, route: '/(partner)/leaderboard', bg: 'bg-amber-50' },
    { label: 'Plans & Rates', icon: <BadgePercent size={16} color="#059669" />, route: '/(partner)/plans', bg: 'bg-emerald-50' },
    { label: 'Reports & Funnel', icon: <BarChart3 size={16} color="#0284c7" />, route: '/(partner)/reports', bg: 'bg-sky-50' },
    { label: 'Notifications', icon: <Bell size={16} color="#e11d48" />, route: '/(partner)/notifications', bg: 'bg-rose-50' },
    { label: 'Bank & Payout Settings', icon: <Settings size={16} color={COLORS.neutral[700]} />, route: '/(partner)/settings', bg: 'bg-neutral-100' },
  ];

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top']}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} className="flex-1">
        <ScreenHeader
          title="Partner Profile"
          subtitle={profile?.partnerCode ? `Code: ${profile.partnerCode} • ${profile.status}` : 'Account & Workspace'}
          showBack={false}
          rightSlot={
            <TouchableOpacity onPress={() => router.push('/(partner)/settings')} className="bg-neutral-100 p-2 rounded-full">
              <Settings size={17} color={COLORS.neutral[700]} />
            </TouchableOpacity>
          }
        />

        {isLoading ? (
          <View className="flex-1 justify-center items-center">
            <ActivityIndicator size="large" color={COLORS.primary[600]} />
          </View>
        ) : (
          <ScrollView className="flex-1 px-3.5 pt-3" showsVerticalScrollIndicator={false}>
            {/* Partner Hero Card */}
            <View className="bg-white rounded-2xl p-3.5 mb-3 border border-neutral-200/80" style={SHADOWS.card}>
              <View className="flex-row items-center">
                <View className="w-13 h-13 w-12 h-12 rounded-full border-2 border-primary-600 bg-primary-50 items-center justify-center mr-3">
                  <Text className="text-lg font-black text-primary-700">
                    {(name || user?.name || 'P').charAt(0).toUpperCase()}
                  </Text>
                </View>
                <View className="flex-1">
                  <Text className="text-base font-black text-neutral-900" numberOfLines={1}>
                    {name || user?.name || 'PG Sathi Partner'}
                  </Text>
                  <Text className="text-xs text-neutral-500 font-medium" numberOfLines={1}>
                    {profile?.user?.phone || user?.phone || user?.email || 'Verified Partner'}
                  </Text>
                  <View className="flex-row items-center gap-1.5 mt-1">
                    {profile?.partnerCode ? (
                      <View className="bg-primary-50 border border-primary-200 px-2 py-0.5 rounded-full">
                        <Text className="text-[9px] font-black text-primary-700 uppercase">
                          {profile.partnerCode}
                        </Text>
                      </View>
                    ) : null}
                    {profile?.status ? (
                      <View className="bg-green-50 border border-green-200 px-2 py-0.5 rounded-full">
                        <Text className="text-[9px] font-black text-green-700 uppercase">
                          {profile.status}
                        </Text>
                      </View>
                    ) : null}
                  </View>
                </View>
                <BrandLogo variant="icon" width={28} height={28} />
              </View>
            </View>

            <Text className="text-xs font-black text-neutral-500 uppercase tracking-wider mb-2 px-1">
              Partner Sections
            </Text>
            <View className="bg-white rounded-2xl border border-neutral-200/80 overflow-hidden mb-3.5" style={SHADOWS.card}>
              {moreLinks.map((item, idx) => (
                <TouchableOpacity
                  key={item.route}
                  onPress={() => router.push(item.route as any)}
                  className={`px-3.5 py-2.5 flex-row items-center justify-between ${
                    idx < moreLinks.length - 1 ? 'border-b border-neutral-100' : ''
                  }`}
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

            <Text className="text-xs font-black text-neutral-500 uppercase tracking-wider mb-2 px-1">
              Partner Details
            </Text>
            <View className="bg-white rounded-2xl p-4 border border-neutral-200/80 mb-3.5" style={SHADOWS.card}>
              <Text className="text-[11px] font-bold text-neutral-600 mb-1">Full Name *</Text>
              <TextInput
                value={name}
                onChangeText={setName}
                className="bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 h-11 mb-2.5 text-neutral-900 font-semibold"
              />

              <Text className="text-[11px] font-bold text-neutral-600 mb-1">Company / Agency Name</Text>
              <TextInput
                value={company}
                onChangeText={setCompany}
                placeholder="Optional"
                className="bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 h-11 mb-2.5 text-neutral-900"
              />

              <Text className="text-[11px] font-bold text-neutral-600 mb-1">City</Text>
              <TextInput
                value={city}
                onChangeText={setCity}
                placeholder="City"
                className="bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 h-11 mb-2.5 text-neutral-900"
              />

              <Text className="text-[11px] font-bold text-neutral-600 mb-1">Address</Text>
              <TextInput
                value={address}
                onChangeText={setAddress}
                placeholder="Address"
                className="bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 h-11 mb-4 text-neutral-900"
              />

              <TouchableOpacity
                onPress={handleSave}
                disabled={saving}
                className="bg-primary-600 py-3 rounded-xl flex-row items-center justify-center gap-2"
              >
                <Save size={16} color="#fff" />
                <Text className="text-white font-bold text-sm">{saving ? 'Saving...' : 'Save Profile'}</Text>
              </TouchableOpacity>
            </View>

            <Text className="text-xs font-black text-neutral-500 uppercase tracking-wider mb-2 px-1">
              Security &amp; About
            </Text>
            <View className="bg-white rounded-2xl border border-neutral-200/80 overflow-hidden mb-3.5" style={SHADOWS.card}>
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
                  <Text className="text-[13px] font-bold text-neutral-900">Email Partner Support</Text>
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

            <TouchableOpacity
              onPress={handleLogout}
              className="bg-white border border-red-200 px-3.5 py-3 rounded-2xl flex-row items-center justify-between mb-8"
              style={SHADOWS.card}
            >
              <View className="flex-row items-center">
                <View className="w-8 h-8 rounded-lg bg-red-50 items-center justify-center mr-2.5">
                  <LogOut size={15} color={COLORS.error} />
                </View>
                <Text className="text-[13px] font-bold text-red-600">Sign Out</Text>
              </View>
              <ChevronRight size={16} color={COLORS.error} />
            </TouchableOpacity>
          </ScrollView>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
