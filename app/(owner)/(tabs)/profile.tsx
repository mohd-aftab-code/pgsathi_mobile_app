import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Modal,
  TextInput,
  Alert,
  Linking,
  Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuthStore } from '../../../src/store/authStore';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import {
  TrendingUp,
  Zap,
  Star,
  LogOut,
  ChevronRight,
  ShieldCheck,
  Lock,
  Edit3,
  X,
  Building2,
  Gift,
  Bell,
  AlertCircle,
  Plus,
  Phone,
  Calendar,
  BadgeCheck,
  Mail,
  FileText,
  Info,
  ArrowRight,
  Trash2,
} from 'lucide-react-native';
import { updateAccountProfile } from '../../../src/services/listingService';
import { fetchOwnerListings, updateAccountPreferences } from '../../../src/services/ownerService';
import { extractErrorMessage, WEB_URL } from '../../../src/services/api';
import { BrandLogo, PropertySwitcher } from '../../../src/components';
import { COLORS, SHADOWS } from '../../../src/theme/tokens';
import { useOwnerStore } from '../../../src/store/ownerStore';

export default function OwnerProfile() {
  const { user, logout, updateUser } = useAuthStore();
  const router = useRouter();
  const [editModal, setEditModal] = useState(false);
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [whatsappNumber, setWhatsappNumber] = useState(user?.whatsappNumber || user?.phone || '');
  const [saving, setSaving] = useState(false);
  const [messEnabled, setMessEnabled] = useState(Boolean((user as any)?.messMenuEnabled));
  const [expensesEnabled, setExpensesEnabled] = useState(Boolean((user as any)?.expensesEnabled ?? true));
  const [whatsappOptIn, setWhatsappOptIn] = useState(Boolean((user as any)?.whatsappOptIn ?? true));

  const togglePref = async (key: 'messMenuEnabled' | 'expensesEnabled', nextVal: boolean) => {
    if (key === 'messMenuEnabled') setMessEnabled(nextVal);
    else setExpensesEnabled(nextVal);
    try {
      await updateAccountPreferences({ [key]: nextVal });
      await updateUser({ [key]: nextVal } as any);
    } catch (err: any) {
      if (key === 'messMenuEnabled') setMessEnabled(!nextVal);
      else setExpensesEnabled(!nextVal);
      Alert.alert('Error', extractErrorMessage(err, 'Could not update preference'));
    }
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

  const { data: listings } = useQuery({
    queryKey: ['owner-listings'],
    queryFn: fetchOwnerListings,
  });

  const { selectedListingId } = useOwnerStore();
  const activeListing = (listings || []).find((l: any) => l.id === selectedListingId) || listings?.[0];
  const fieldsCompleted = [user?.name, user?.phone, user?.email, user?.whatsappNumber].filter(Boolean).length;
  const completionPct = Math.round((fieldsCompleted / 4) * 100);

  const handleLogout = async () => {
    await logout();
    router.replace('/(auth)/login');
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      'Delete Account',
      'For security, permanent account deletion requests are processed via support@pgsathi.in. Would you like to contact support?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Email Support', onPress: () => Linking.openURL('mailto:support@pgsathi.in?subject=Account%20Deletion%20Request') },
      ]
    );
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

  const openEditModal = () => {
    setName(user?.name || '');
    setEmail(user?.email || '');
    setWhatsappNumber(user?.whatsappNumber || user?.phone || '');
    setEditModal(true);
  };

  const memberSince = (user as any)?.createdAt
    ? new Date((user as any).createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
    : 'Verified Partner';

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top']}>
      {/* Top Bar with PG Sathi Logo & Edit Trigger */}
      <View className="px-5 pt-4 pb-3.5 bg-white border-b border-neutral-200 flex-row items-center justify-between">
        <View className="flex-row items-center gap-2.5">
          <BrandLogo variant="icon" width={30} height={30} />
          <Text className="text-xl font-black text-neutral-900">My Profile</Text>
        </View>
        <TouchableOpacity onPress={openEditModal} className="w-10 h-10 bg-neutral-100 rounded-full items-center justify-center">
          <Edit3 size={17} color={COLORS.neutral[700]} />
        </TouchableOpacity>
      </View>

      <ScrollView className="flex-1 px-4 pt-4" showsVerticalScrollIndicator={false}>
        {/* Hero Owner Card matching Screenshot 4 */}
        <View className="bg-white rounded-3xl p-5 mb-4 border border-neutral-200/80" style={SHADOWS.card}>
          <View className="flex-row items-center mb-3.5">
            <View className="w-20 h-20 rounded-full border-4 border-primary-600 bg-primary-50 items-center justify-center mr-4">
              <Text className="text-2xl font-black text-primary-700">
                {(user?.name || 'O').charAt(0).toUpperCase()}
              </Text>
            </View>
            <View className="flex-1">
              <Text className="text-xl font-black text-neutral-900" numberOfLines={1}>
                {user?.name || 'PG Owner'}
              </Text>
              {activeListing && (
                <Text className="text-xs text-neutral-500 font-medium mt-0.5" numberOfLines={1}>
                  {activeListing.title}
                </Text>
              )}
              <Text className="text-xs text-neutral-600 font-semibold mt-0.5">
                {user?.phone ? `+91 ${String(user.phone).slice(-10)}` : 'Phone verified'}
              </Text>
              <View className="flex-row items-center gap-2 mt-2">
                <View className="bg-primary-50 border border-primary-200 px-2.5 py-0.5 rounded-full">
                  <Text className="text-[10px] font-black text-primary-700 uppercase">PG OWNER</Text>
                </View>
                <View className="bg-green-50 border border-green-200 px-2.5 py-0.5 rounded-full">
                  <Text className="text-[10px] font-black text-green-700 uppercase">VERIFIED</Text>
                </View>
              </View>
            </View>
          </View>
          <View className="flex-row items-center justify-between pt-3 border-t border-neutral-100">
            <Text className="text-xs font-semibold text-primary-700">Profile {completionPct}% complete</Text>
            <Text className="text-xs text-neutral-400">{memberSince}</Text>
          </View>
        </View>

        {/* Complete Profile Nudge Banner */}
        {completionPct < 100 && (
          <TouchableOpacity
            onPress={openEditModal}
            className="bg-white rounded-3xl p-4 mb-4 border border-neutral-200/80 flex-row items-center justify-between"
            style={SHADOWS.card}
          >
            <View className="flex-row items-center flex-1 pr-3">
              <View className="w-11 h-11 rounded-2xl bg-primary-50 items-center justify-center mr-3">
                <Edit3 size={18} color={COLORS.primary[600]} />
              </View>
              <View className="flex-1">
                <Text className="text-sm font-black text-neutral-900">Complete your profile</Text>
                <Text className="text-xs text-neutral-500 mt-0.5">Add your full details so residents can recognise your PG</Text>
              </View>
            </View>
            <View className="w-9 h-9 rounded-full bg-primary-600 items-center justify-center">
              <ArrowRight size={16} color="#fff" />
            </View>
          </TouchableOpacity>
        )}

        {/* Personal Information Card matching Screenshot 4-5 */}
        <View className="bg-white rounded-3xl p-4 mb-5 border border-neutral-200/80" style={SHADOWS.card}>
          <View className="flex-row items-center justify-between mb-3">
            <Text className="text-sm font-black text-neutral-900">Personal Information</Text>
            <TouchableOpacity onPress={openEditModal}>
              <Edit3 size={15} color={COLORS.neutral[500]} />
            </TouchableOpacity>
          </View>

          <View className="flex-row items-center py-2.5 border-b border-neutral-100">
            <View className="w-10 h-10 rounded-xl bg-primary-50 items-center justify-center mr-3">
              <BadgeCheck size={18} color={COLORS.primary[600]} />
            </View>
            <View className="flex-1">
              <Text className="text-[11px] text-neutral-400 font-semibold">Full Name</Text>
              <Text className={`text-sm font-bold ${user?.name ? 'text-neutral-900' : 'text-neutral-400'}`}>
                {user?.name || 'Not set'}
              </Text>
            </View>
          </View>

          <View className="flex-row items-center py-2.5 border-b border-neutral-100">
            <View className="w-10 h-10 rounded-xl bg-primary-50 items-center justify-center mr-3">
              <Phone size={18} color={COLORS.primary[600]} />
            </View>
            <View className="flex-1">
              <Text className="text-[11px] text-neutral-400 font-semibold">Phone Number</Text>
              <Text className="text-sm font-bold text-neutral-900">{user?.phone || 'Not linked'}</Text>
            </View>
          </View>

          <View className="flex-row items-center py-2.5 border-b border-neutral-100">
            <View className="w-10 h-10 rounded-xl bg-primary-50 items-center justify-center mr-3">
              <Mail size={18} color={COLORS.primary[600]} />
            </View>
            <View className="flex-1">
              <Text className="text-[11px] text-neutral-400 font-semibold">Email</Text>
              <Text className={`text-sm font-bold ${user?.email ? 'text-neutral-900' : 'text-neutral-400'}`}>
                {user?.email || 'Not set'}
              </Text>
            </View>
          </View>

          <View className="flex-row items-center pt-2.5">
            <View className="w-10 h-10 rounded-xl bg-primary-50 items-center justify-center mr-3">
              <Calendar size={18} color={COLORS.primary[600]} />
            </View>
            <View className="flex-1">
              <Text className="text-[11px] text-neutral-400 font-semibold">Member Since</Text>
              <Text className="text-sm font-bold text-neutral-900">{memberSince}</Text>
            </View>
          </View>
        </View>

        {/* My PG */}
        <View className="flex-row items-center justify-between mb-2.5 px-1">
          <Text className="text-sm font-black text-neutral-900">My PG</Text>
          {(listings || []).length > 1 && <PropertySwitcher variant="pill" allowAll={false} />}
        </View>
        <View className="bg-white rounded-3xl border border-neutral-200/80 overflow-hidden mb-5" style={SHADOWS.card}>
          <TouchableOpacity
            onPress={() => router.push((activeListing ? `/(owner)/edit-pg?listingId=${activeListing.id}` : '/(owner)/add-pg') as any)}
            className="p-4 flex-row items-center justify-between border-b border-neutral-100"
          >
            <View className="flex-row items-center flex-1 pr-2">
              <View className="w-10 h-10 rounded-xl bg-primary-50 items-center justify-center mr-3">
                <Building2 size={18} color={COLORS.primary[600]} />
              </View>
              <View className="flex-1">
                <Text className="text-sm font-bold text-neutral-900">PG details</Text>
                <Text className="text-xs text-neutral-500 mt-0.5" numberOfLines={1}>
                  {activeListing ? `${activeListing.title} · photos, amenities & rent` : 'Set up your first PG listing'}
                </Text>
              </View>
            </View>
            <ChevronRight size={17} color={COLORS.neutral[400]} />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => router.push('/(owner)/add-pg')}
            className="p-4 flex-row items-center justify-between border-b border-neutral-100"
          >
            <View className="flex-row items-center">
              <View className="w-10 h-10 rounded-xl bg-green-50 items-center justify-center mr-3">
                <Plus size={18} color={COLORS.success} />
              </View>
              <Text className="text-sm font-bold text-neutral-900">Add New PG / Branch</Text>
            </View>
            <ChevronRight size={17} color={COLORS.neutral[400]} />
          </TouchableOpacity>

          {activeListing && (
            <TouchableOpacity
              onPress={() => router.push(`/(owner)/manage/${activeListing.id}/staff` as any)}
              className="p-4 flex-row items-center justify-between"
            >
              <View className="flex-row items-center">
                <View className="w-10 h-10 rounded-xl bg-blue-50 items-center justify-center mr-3">
                  <ShieldCheck size={18} color="#2563eb" />
                </View>
                <View>
                  <Text className="text-sm font-bold text-neutral-900">PG Managers & Staff</Text>
                  <Text className="text-xs text-neutral-500 mt-0.5">{activeListing.title} · branch access &amp; salaries</Text>
                </View>
              </View>
              <ChevronRight size={17} color={COLORS.neutral[400]} />
            </TouchableOpacity>
          )}
        </View>

        {/* CRM Modules & Automation matching Reference Screenshots 5-6 & Web Settings */}
        <Text className="text-sm font-black text-neutral-900 mb-2.5 px-1">CRM Modules &amp; Alerts</Text>
        <View className="bg-white rounded-3xl border border-neutral-200/80 overflow-hidden mb-5" style={SHADOWS.card}>
          <View className="p-4 flex-row items-center justify-between border-b border-neutral-100">
            <View className="flex-1 pr-3">
              <Text className="text-sm font-bold text-neutral-900">WhatsApp Alerts &amp; Updates</Text>
              <Text className="text-xs text-neutral-500 mt-0.5">Receive inquiry alerts and rent updates on WhatsApp</Text>
            </View>
            <Switch
              value={whatsappOptIn}
              onValueChange={toggleWhatsappOptIn}
              trackColor={{ false: COLORS.neutral[200], true: COLORS.primary[600] }}
            />
          </View>
          <View className="p-4 flex-row items-center justify-between border-b border-neutral-100">
            <View className="flex-1 pr-3">
              <Text className="text-sm font-bold text-neutral-900">Mess Menu Planner</Text>
              <Text className="text-xs text-neutral-500 mt-0.5">Enable weekly food &amp; meal schedule module</Text>
            </View>
            <Switch
              value={messEnabled}
              onValueChange={(v) => togglePref('messMenuEnabled', v)}
              trackColor={{ false: COLORS.neutral[200], true: COLORS.primary[600] }}
            />
          </View>
          <View className="p-4 flex-row items-center justify-between">
            <View className="flex-1 pr-3">
              <Text className="text-sm font-bold text-neutral-900">Expenses Ledger</Text>
              <Text className="text-xs text-neutral-500 mt-0.5">Track electricity, grocery &amp; maintenance expenses</Text>
            </View>
            <Switch
              value={expensesEnabled}
              onValueChange={(v) => togglePref('expensesEnabled', v)}
              trackColor={{ false: COLORS.neutral[200], true: COLORS.primary[600] }}
            />
          </View>
        </View>

        {/* Growth, Subscription & Security */}
        <Text className="text-sm font-black text-neutral-900 mb-2.5 px-1">Growth & Plan</Text>
        <View className="bg-white rounded-3xl border border-neutral-200/80 overflow-hidden mb-5" style={SHADOWS.card}>
          {[
            { label: 'Performance Analytics', icon: <TrendingUp size={18} color={COLORS.primary[600]} />, route: '/(owner)/analytics', bg: 'bg-primary-50' },
            { label: 'Subscription & Plans', icon: <Zap size={18} color={COLORS.warning} />, route: '/(owner)/subscription', bg: 'bg-amber-50' },
            { label: 'Police & KYC Verification', icon: <ShieldCheck size={18} color="#2563eb" />, route: '/(owner)/verification', bg: 'bg-blue-50' },
            { label: 'Tenant Reviews', icon: <Star size={18} color={COLORS.success} />, route: '/(owner)/reviews', bg: 'bg-green-50' },
            { label: 'Complaints & Issues', icon: <AlertCircle size={18} color={COLORS.accent} />, route: '/(owner)/complaints', bg: 'bg-orange-50' },
            { label: 'Notifications', icon: <Bell size={18} color={COLORS.primary[700]} />, route: '/(owner)/notifications', bg: 'bg-primary-50' },
            { label: 'Refer & Earn', icon: <Gift size={18} color={COLORS.secondary} />, route: '/(owner)/refer', bg: 'bg-orange-50' },
            { label: 'Change Password', icon: <Lock size={18} color={COLORS.neutral[700]} />, route: '/(auth)/change-password', bg: 'bg-neutral-100' },
          ].map((item, idx, arr) => (
            <TouchableOpacity
              key={item.route}
              className={`p-4 flex-row items-center justify-between ${idx < arr.length - 1 ? 'border-b border-neutral-100' : ''}`}
              onPress={() => router.push(item.route as any)}
            >
              <View className="flex-row items-center">
                <View className={`w-10 h-10 rounded-xl items-center justify-center mr-3 ${item.bg}`}>
                  {item.icon}
                </View>
                <Text className="text-sm font-bold text-neutral-900">{item.label}</Text>
              </View>
              <ChevronRight size={17} color={COLORS.neutral[400]} />
            </TouchableOpacity>
          ))}
        </View>

        {/* Danger Zone matching Screenshot 8 */}
        <Text className="text-sm font-black text-neutral-900 mb-2.5 px-1">Danger zone</Text>
        <TouchableOpacity
          onPress={handleDeleteAccount}
          className="bg-white p-4 rounded-3xl mb-3 border border-neutral-200/80 flex-row items-center justify-between"
          style={SHADOWS.card}
        >
          <View className="flex-row items-center flex-1 pr-2">
            <View className="w-10 h-10 rounded-xl bg-red-50 items-center justify-center mr-3">
              <Trash2 size={18} color={COLORS.error} />
            </View>
            <View className="flex-1">
              <Text className="text-sm font-bold text-red-600">Delete Account</Text>
              <Text className="text-xs text-neutral-500 mt-0.5">Permanently remove your account from PG Sathi</Text>
            </View>
          </View>
          <ChevronRight size={17} color={COLORS.neutral[400]} />
        </TouchableOpacity>

        <TouchableOpacity
          onPress={handleLogout}
          className="bg-white p-4 rounded-3xl mb-5 border border-red-200 flex-row items-center justify-between"
          style={SHADOWS.card}
        >
          <View className="flex-row items-center">
            <View className="w-10 h-10 rounded-xl bg-red-50 items-center justify-center mr-3">
              <LogOut size={18} color={COLORS.error} />
            </View>
            <Text className="text-sm font-bold text-red-600">Sign Out</Text>
          </View>
          <ChevronRight size={17} color={COLORS.error} />
        </TouchableOpacity>

        {/* About & Need Help matching Screenshot 9 */}
        <Text className="text-sm font-black text-neutral-900 mb-2.5 px-1">About</Text>
        <View className="bg-white rounded-3xl border border-neutral-200/80 overflow-hidden mb-5" style={SHADOWS.card}>
          <View className="p-4 flex-row items-center border-b border-neutral-100">
            <View className="w-10 h-10 rounded-xl bg-primary-50 items-center justify-center mr-3">
              <Info size={18} color={COLORS.primary[600]} />
            </View>
            <View>
              <Text className="text-sm font-bold text-neutral-900">App Version</Text>
              <Text className="text-xs text-neutral-500">PG Sathi Mobile 2.0.0</Text>
            </View>
          </View>
          <TouchableOpacity
            onPress={() => Linking.openURL(`${WEB_URL}/privacy`)}
            className="p-4 flex-row items-center justify-between border-b border-neutral-100"
          >
            <View className="flex-row items-center">
              <View className="w-10 h-10 rounded-xl bg-primary-50 items-center justify-center mr-3">
                <ShieldCheck size={18} color={COLORS.primary[600]} />
              </View>
              <Text className="text-sm font-bold text-neutral-900">Privacy Policy</Text>
            </View>
            <ChevronRight size={17} color={COLORS.neutral[400]} />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => Linking.openURL(`${WEB_URL}/terms`)}
            className="p-4 flex-row items-center justify-between"
          >
            <View className="flex-row items-center">
              <View className="w-10 h-10 rounded-xl bg-primary-50 items-center justify-center mr-3">
                <FileText size={18} color={COLORS.primary[600]} />
              </View>
              <Text className="text-sm font-bold text-neutral-900">Terms of Service</Text>
            </View>
            <ChevronRight size={17} color={COLORS.neutral[400]} />
          </TouchableOpacity>
        </View>

        <Text className="text-sm font-black text-neutral-900 mb-2.5 px-1">Need help?</Text>
        <View className="bg-white rounded-3xl border border-neutral-200/80 overflow-hidden mb-5" style={SHADOWS.card}>
          <TouchableOpacity
            onPress={() => Linking.openURL('mailto:support@pgsathi.in')}
            className="p-4 flex-row items-center justify-between border-b border-neutral-100"
          >
            <View className="flex-row items-center">
              <View className="w-10 h-10 rounded-xl bg-primary-50 items-center justify-center mr-3">
                <Mail size={18} color={COLORS.primary[600]} />
              </View>
              <View>
                <Text className="text-sm font-bold text-neutral-900">Email support</Text>
                <Text className="text-xs text-neutral-500">support@pgsathi.in</Text>
              </View>
            </View>
            <ChevronRight size={17} color={COLORS.neutral[400]} />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => Linking.openURL(`${WEB_URL}/contact`)}
            className="p-4 flex-row items-center justify-between"
          >
            <View className="flex-row items-center">
              <View className="w-10 h-10 rounded-xl bg-primary-50 items-center justify-center mr-3">
                <Phone size={18} color={COLORS.primary[600]} />
              </View>
              <View>
                <Text className="text-sm font-bold text-neutral-900">Help & Contact Center</Text>
                <Text className="text-xs text-neutral-500">pgsathi.in/contact</Text>
              </View>
            </View>
            <ChevronRight size={17} color={COLORS.neutral[400]} />
          </TouchableOpacity>
        </View>

        <Text className="text-center text-xs text-neutral-400 font-medium mb-10">
          PG Sathi · made for smarter PG management
        </Text>
      </ScrollView>

      {/* Edit Profile Modal matching Screenshot 10 */}
      <Modal visible={editModal} animationType="slide" transparent>
        <View className="flex-1 bg-black/50 justify-end">
          <View className="bg-white rounded-t-3xl p-6">
            <View className="flex-row justify-between items-center mb-4">
              <View>
                <Text className="text-lg font-black text-neutral-900">Edit Profile</Text>
                <Text className="text-xs text-neutral-500">Keep your details fresh</Text>
              </View>
              <TouchableOpacity onPress={() => setEditModal(false)} className="w-9 h-9 bg-neutral-100 rounded-full items-center justify-center">
                <X size={20} color={COLORS.neutral[900]} />
              </TouchableOpacity>
            </View>

            <Text className="text-xs font-bold text-neutral-600 mb-1.5">Full Name</Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Full Name"
              placeholderTextColor={COLORS.neutral[400]}
              className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 mb-3 text-neutral-900"
            />
            <Text className="text-xs font-bold text-neutral-600 mb-1.5">Email Address</Text>
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="Email"
              placeholderTextColor={COLORS.neutral[400]}
              autoCapitalize="none"
              keyboardType="email-address"
              className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 mb-3 text-neutral-900"
            />
            <Text className="text-xs font-bold text-neutral-600 mb-1.5">WhatsApp Number</Text>
            <TextInput
              value={whatsappNumber}
              onChangeText={setWhatsappNumber}
              placeholder="10-digit WhatsApp number"
              placeholderTextColor={COLORS.neutral[400]}
              maxLength={10}
              keyboardType="numeric"
              className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 mb-5 text-neutral-900"
            />

            <View className="flex-row gap-3">
              <TouchableOpacity
                onPress={() => setEditModal(false)}
                className="flex-1 bg-white border border-neutral-200 py-3.5 rounded-xl items-center"
              >
                <Text className="text-neutral-700 font-bold">Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleSave}
                disabled={saving}
                className="flex-[1.6] bg-primary-600 py-3.5 rounded-xl items-center"
              >
                <Text className="text-white font-bold">{saving ? 'Saving...' : 'Save Changes'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
