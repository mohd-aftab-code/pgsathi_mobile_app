import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Phone, Mail, Lock, User as UserIcon, Eye, EyeOff, ArrowRight, ArrowLeft, AlertTriangle, Building2, Handshake, Gift } from 'lucide-react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { api, extractErrorMessage } from '../../src/services/api';
import { useAuthStore } from '../../src/store/authStore';
import { BrandLogo } from '../../src/components';
import { COLORS, SHADOWS } from '../../src/theme/tokens';

type Role = 'TENANT' | 'OWNER' | 'PARTNER';

export default function RegisterScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ role?: string; redirect?: string; phone?: string }>();
  const initialRole = (String(params.role || '').toUpperCase() === 'OWNER'
    ? 'OWNER'
    : String(params.role || '').toUpperCase() === 'PARTNER'
    ? 'PARTNER'
    : 'TENANT') as Role;
  const redirectTarget = typeof params.redirect === 'string' ? params.redirect : '';
  const login = useAuthStore((state) => state.login);
  const [role, setRole] = useState<Role>(initialRole);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState(typeof params.phone === 'string' ? params.phone.replace(/\D/g, '').slice(0, 10) : '');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [referralCode, setReferralCode] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleRegister = async () => {
    if (name.trim().length < 2) return setError('Please enter your full name');
    if (phone.length !== 10) return setError('Please enter a valid 10-digit phone number');
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim())) return setError('Please enter a valid email address');
    if (password.length < 6) return setError('Password must be at least 6 characters');

    setError('');
    setLoading(true);
    try {
      const response = await api.post('/auth/register', {
        name: name.trim(),
        phone,
        email: email.trim().toLowerCase(),
        password,
        role,
        referralCode: referralCode.trim() ? referralCode.trim().toUpperCase() : null,
      });

      if (response.data?.success && response.data?.token && response.data?.user) {
        await login(response.data.user, response.data.token);
        if (role === 'OWNER') router.replace('/(owner)');
        else if (role === 'PARTNER') router.replace('/(partner)');
        else if (redirectTarget) router.replace(redirectTarget as any);
        else router.replace('/(tenant)');
      } else {
        Alert.alert('Account Created', 'Registration successful! Please log in.', [
          {
            text: 'OK',
            onPress: () =>
              router.replace({
                pathname: '/(auth)/login',
                params: { role, ...(redirectTarget ? { redirect: redirectTarget } : {}) },
              } as any),
          },
        ]);
      }
    } catch (err: any) {
      setError(extractErrorMessage(err, 'Registration failed. Please try again.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-canvas">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        <View className="px-5 pt-2 flex-row items-center justify-between">
          <TouchableOpacity
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/(auth)/welcome'))}
            className="flex-row items-center bg-white border border-neutral-200 px-3 py-1.5 rounded-full"
          >
            <ArrowLeft size={15} color={COLORS.neutral[800]} />
            <Text className="text-xs font-bold text-neutral-800 ml-1">Back</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => router.replace('/(tenant)')}
            className="px-3 py-1.5 rounded-full bg-primary-50 border border-primary-100"
          >
            <Text className="text-xs font-bold text-primary-700">Browse PGs</Text>
          </TouchableOpacity>
        </View>
        <ScrollView contentContainerStyle={{ flexGrow: 1, padding: 20, justifyContent: 'center' }}>
          <View className="mb-5 items-center mt-2">
            <BrandLogo variant="horizontal" width={170} height={50} />
          </View>

          <View className="bg-white rounded-3xl p-6 border border-neutral-200/80" style={SHADOWS.card}>
            <View className="mb-5">
              <Text className="text-2xl font-black text-neutral-900 tracking-tight mb-1">Create Account</Text>
              <Text className="text-sm text-neutral-500">
                {role === 'OWNER'
                  ? 'List & manage your PG with a 15-day free trial.'
                  : role === 'PARTNER'
                  ? 'Earn recurring commission by onboarding PG owners.'
                  : 'Join PGSathi to find your perfect stay.'}
              </Text>
            </View>

            {error ? (
              <View className="flex-row items-start bg-red-50 border border-red-200 p-3.5 rounded-xl mb-5">
                <AlertTriangle size={16} color={COLORS.error} />
                <Text className="text-sm font-medium text-red-700 ml-2 flex-1">{error}</Text>
              </View>
            ) : null}

            <View className="flex-row bg-neutral-100 rounded-2xl p-1 mb-5 border border-neutral-200/70">
              <TouchableOpacity
                onPress={() => setRole('TENANT')}
                className={`flex-1 flex-col items-center py-2.5 px-1 rounded-xl ${role === 'TENANT' ? 'bg-white' : ''}`}
                style={role === 'TENANT' ? SHADOWS.card : undefined}
              >
                <UserIcon size={16} color={role === 'TENANT' ? COLORS.primary[600] : COLORS.neutral[500]} />
                <Text className={`text-xs font-bold mt-1 ${role === 'TENANT' ? 'text-primary-700' : 'text-neutral-500'}`}>Tenant</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => setRole('OWNER')}
                className={`flex-1 flex-col items-center py-2.5 px-1 rounded-xl ${role === 'OWNER' ? 'bg-white' : ''}`}
                style={role === 'OWNER' ? SHADOWS.card : undefined}
              >
                <Building2 size={16} color={role === 'OWNER' ? COLORS.primary[600] : COLORS.neutral[500]} />
                <Text className={`text-xs font-bold mt-1 ${role === 'OWNER' ? 'text-primary-700' : 'text-neutral-500'}`}>Owner</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => setRole('PARTNER')}
                className={`flex-1 flex-col items-center py-2.5 px-1 rounded-xl ${role === 'PARTNER' ? 'bg-white' : ''}`}
                style={role === 'PARTNER' ? SHADOWS.card : undefined}
              >
                <Handshake size={16} color={role === 'PARTNER' ? COLORS.primary[600] : COLORS.neutral[500]} />
                <Text className={`text-xs font-bold mt-1 ${role === 'PARTNER' ? 'text-primary-700' : 'text-neutral-500'}`}>Partner</Text>
              </TouchableOpacity>
            </View>

            <View className="mb-3.5">
              <Text className="text-xs font-bold text-neutral-700 uppercase tracking-wider mb-1.5">Full Name</Text>
              <View className="relative justify-center">
                <View className="absolute left-4 z-10">
                  <UserIcon size={15} color={COLORS.neutral[400]} />
                </View>
                <TextInput
                  value={name}
                  onChangeText={setName}
                  className="w-full h-12 pl-11 pr-4 bg-neutral-50 border border-neutral-200 rounded-xl text-sm font-medium text-neutral-900"
                  placeholder="John Doe"
                  placeholderTextColor={COLORS.neutral[400]}
                />
              </View>
            </View>

            <View className="mb-3.5">
              <Text className="text-xs font-bold text-neutral-700 uppercase tracking-wider mb-1.5">Phone Number</Text>
              <View className="relative justify-center">
                <View className="absolute left-4 z-10 flex-row items-center border-r border-neutral-300 pr-2">
                  <Phone size={15} color={COLORS.neutral[400]} />
                  <Text className="text-neutral-500 text-sm font-semibold ml-1">+91</Text>
                </View>
                <TextInput
                  keyboardType="numeric"
                  maxLength={10}
                  value={phone}
                  onChangeText={(t) => setPhone(t.replace(/\D/g, ''))}
                  className="w-full h-12 pl-[84px] pr-4 bg-neutral-50 border border-neutral-200 rounded-xl text-sm font-medium text-neutral-900"
                  placeholder="Enter 10-digit number"
                  placeholderTextColor={COLORS.neutral[400]}
                />
              </View>
            </View>

            <View className="mb-3.5">
              <Text className="text-xs font-bold text-neutral-700 uppercase tracking-wider mb-1.5">Email Address</Text>
              <View className="relative justify-center">
                <View className="absolute left-4 z-10">
                  <Mail size={15} color={COLORS.neutral[400]} />
                </View>
                <TextInput
                  keyboardType="email-address"
                  autoCapitalize="none"
                  value={email}
                  onChangeText={setEmail}
                  className="w-full h-12 pl-11 pr-4 bg-neutral-50 border border-neutral-200 rounded-xl text-sm font-medium text-neutral-900"
                  placeholder="name@example.com"
                  placeholderTextColor={COLORS.neutral[400]}
                />
              </View>
            </View>

            <View className="mb-3.5">
              <Text className="text-xs font-bold text-neutral-700 uppercase tracking-wider mb-1.5">Password (min 6 chars)</Text>
              <View className="relative justify-center">
                <View className="absolute left-4 z-10">
                  <Lock size={15} color={COLORS.neutral[400]} />
                </View>
                <TextInput
                  secureTextEntry={!showPass}
                  value={password}
                  onChangeText={setPassword}
                  className="w-full h-12 pl-11 pr-12 bg-neutral-50 border border-neutral-200 rounded-xl text-sm font-medium text-neutral-900"
                  placeholder="Create password"
                  placeholderTextColor={COLORS.neutral[400]}
                />
                <TouchableOpacity onPress={() => setShowPass(!showPass)} className="absolute right-4 z-10">
                  {showPass ? <EyeOff size={16} color={COLORS.neutral[400]} /> : <Eye size={16} color={COLORS.neutral[400]} />}
                </TouchableOpacity>
              </View>
            </View>

            <View className="mb-5">
              <Text className="text-xs font-bold text-neutral-700 uppercase tracking-wider mb-1.5">Referral Code (Optional)</Text>
              <View className="relative justify-center">
                <View className="absolute left-4 z-10">
                  <Gift size={15} color={COLORS.neutral[400]} />
                </View>
                <TextInput
                  autoCapitalize="characters"
                  value={referralCode}
                  onChangeText={setReferralCode}
                  className="w-full h-12 pl-11 pr-4 bg-neutral-50 border border-neutral-200 rounded-xl text-sm font-medium text-neutral-900"
                  placeholder="e.g. PGSATHI10"
                  placeholderTextColor={COLORS.neutral[400]}
                />
              </View>
            </View>

            <TouchableOpacity
              onPress={handleRegister}
              disabled={loading}
              activeOpacity={0.85}
              className={`w-full h-13 py-3.5 rounded-xl flex-row items-center justify-center mb-4 ${loading ? 'bg-primary-400' : 'bg-primary-600'}`}
              style={SHADOWS.elevated}
            >
              <Text className="text-white font-bold text-base mr-2">
                {loading ? 'Creating account...' : 'Create Account'}
              </Text>
              {!loading && <ArrowRight size={16} color="white" />}
            </TouchableOpacity>

            <View className="flex-row justify-center pt-3 border-t border-neutral-100">
              <Text className="text-sm text-neutral-500">Already have an account? </Text>
              <TouchableOpacity
                onPress={() =>
                  router.push({
                    pathname: '/(auth)/login',
                    params: { role, ...(redirectTarget ? { redirect: redirectTarget } : {}) },
                  } as any)
                }
              >
                <Text className="text-sm font-bold text-primary-600">Login</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
