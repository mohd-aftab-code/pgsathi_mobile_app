import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Phone, Lock, Mail, Eye, EyeOff, AlertCircle, KeyRound, ArrowLeft } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { api, extractErrorMessage } from '../../src/services/api';
import { useAuthStore } from '../../src/store/authStore';
import { BrandLogo } from '../../src/components';
import { COLORS, SHADOWS } from '../../src/theme/tokens';

type Tab = 'user' | 'manager';
type UserLoginMode = 'password' | 'otp';

export default function LoginScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ role?: string; redirect?: string; phone?: string }>();
  const requestedRole = String(params.role || '').toUpperCase();
  const redirectTarget = typeof params.redirect === 'string' ? params.redirect : '';
  const login = useAuthStore((state) => state.login);
  const [tab, setTab] = useState<Tab>(requestedRole === 'MANAGER' ? 'manager' : 'user');
  const [userMode, setUserMode] = useState<UserLoginMode>('password');
  const [phone, setPhone] = useState(typeof params.phone === 'string' ? params.phone.replace(/\D/g, '').slice(0, 10) : '');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [managerEmail, setManagerEmail] = useState('');
  const [managerPassword, setManagerPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [suggestRegister, setSuggestRegister] = useState(false);

  const clearErrors = () => {
    setError('');
    setInfo('');
    setSuggestRegister(false);
  };

  const navigateByUser = (user: any) => {
    if (user.mustChangePassword) {
      router.replace('/(auth)/change-password');
      return;
    }
    if (user.role === 'OWNER') router.replace('/(owner)');
    else if (user.role === 'PARTNER') router.replace('/(partner)');
    else if (user.role === 'MANAGER' || user.isManager) router.replace('/(manager)');
    else if (redirectTarget) router.replace(redirectTarget as any);
    else router.replace('/(tenant)');
  };

  const handleUserLogin = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    clearErrors();

    if (phone.length !== 10) return setError('Please enter a valid 10-digit phone number');

    if (userMode === 'password') {
      if (!password) return setError('Please enter your password');
      setLoading(true);
      try {
        const response = await api.post('/mobile/auth/login', { phone, password });
        if (response.data.success) {
          const { user, token } = response.data;
          await login(user, token);
          navigateByUser(user);
        }
      } catch (err: any) {
        const msg = extractErrorMessage(err, 'Login failed. Please try again.');
        setError(msg);
        if (err?.response?.status === 404 || msg.toLowerCase().includes('no active account') || msg.toLowerCase().includes('not found')) {
          setSuggestRegister(true);
        }
      } finally {
        setLoading(false);
      }
    } else {
      // OTP mode
      if (!otpSent) {
        setLoading(true);
        try {
          const res = await api.post('/mobile/auth/send-otp', { phone });
          if (res.data.success) {
            setOtpSent(true);
            setInfo('6-digit OTP sent to your mobile number.');
          }
        } catch (err: any) {
          const msg = extractErrorMessage(err, 'Failed to send OTP.');
          setError(msg);
          if (err?.response?.status === 404 || msg.toLowerCase().includes('no active account')) {
            setSuggestRegister(true);
          }
        } finally {
          setLoading(false);
        }
      } else {
        if (otp.length !== 6) return setError('Please enter the 6-digit OTP');
        setLoading(true);
        try {
          const res = await api.post('/mobile/auth/verify', { phone, otp });
          if (res.data.success) {
            const { user, token } = res.data;
            await login(user, token);
            navigateByUser(user);
          }
        } catch (err: any) {
          setError(extractErrorMessage(err, 'Invalid or expired OTP.'));
        } finally {
          setLoading(false);
        }
      }
    }
  };

  const handleManagerLogin = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    clearErrors();

    if (!managerEmail.trim()) return setError('Please enter your manager email');
    if (!managerPassword) return setError('Please enter your password');

    setLoading(true);
    try {
      const response = await api.post('/mobile/auth/manager-login', {
        email: managerEmail.trim(),
        password: managerPassword,
      });

      if (response.data.success) {
        const { user, token } = response.data;
        await login(user, token);
        router.replace('/(manager)');
      }
    } catch (err: any) {
      setError(extractErrorMessage(err, 'Manager login failed.'));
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
        <ScrollView contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 22, paddingTop: 16, paddingBottom: 28, justifyContent: 'center' }}>
          <View className="mb-7 items-center">
            <BrandLogo variant="horizontal" width={180} height={54} />
          </View>

          <View className="bg-white rounded-3xl p-6 border border-neutral-200/80" style={SHADOWS.card}>
            <View className="mb-5">
              <Text className="text-[26px] font-black text-neutral-900 tracking-tight mb-1">
                {requestedRole === 'OWNER'
                  ? 'PG Owner Sign In'
                  : requestedRole === 'PARTNER'
                  ? 'Partner Sign In'
                  : requestedRole === 'MANAGER'
                  ? 'Manager Sign In'
                  : 'Welcome back'}
              </Text>
              <Text className="text-sm text-neutral-500 font-medium">
                {requestedRole === 'OWNER'
                  ? 'Sign in to open your PG Owner dashboard'
                  : requestedRole === 'TENANT'
                  ? 'Sign in to contact owners, book rooms & manage stays'
                  : 'Sign in as Tenant, Owner, Partner or PG Manager'}
              </Text>
            </View>

            {/* Segmented Control Tabs */}
            <View className="flex-row bg-neutral-100 rounded-2xl p-1 mb-5 border border-neutral-200/70">
              <TouchableOpacity
                onPress={() => {
                  Haptics.selectionAsync();
                  setTab('user');
                  clearErrors();
                }}
                activeOpacity={0.8}
                className={`flex-1 py-2.5 items-center rounded-xl ${tab === 'user' ? 'bg-white' : ''}`}
                style={tab === 'user' ? SHADOWS.card : undefined}
              >
                <Text className={`text-xs font-bold ${tab === 'user' ? 'text-primary-700' : 'text-neutral-500'}`}>
                  User / Owner / Partner
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => {
                  Haptics.selectionAsync();
                  setTab('manager');
                  clearErrors();
                }}
                activeOpacity={0.8}
                className={`flex-1 py-2.5 items-center rounded-xl ${tab === 'manager' ? 'bg-white' : ''}`}
                style={tab === 'manager' ? SHADOWS.card : undefined}
              >
                <Text className={`text-xs font-bold ${tab === 'manager' ? 'text-primary-700' : 'text-neutral-500'}`}>
                  Staff / Manager
                </Text>
              </TouchableOpacity>
            </View>

            {error ? (
              <View className="bg-red-50 p-3.5 rounded-xl mb-5 border border-red-200">
                <View className="flex-row items-center">
                  <AlertCircle size={18} color={COLORS.error} />
                  <Text className="text-xs text-red-700 font-semibold ml-2 flex-1">{error}</Text>
                </View>
                {suggestRegister && (
                  <TouchableOpacity
                    onPress={() =>
                      router.push({
                        pathname: '/(auth)/register',
                        params: {
                          role: requestedRole === 'OWNER' || requestedRole === 'PARTNER' ? requestedRole : 'TENANT',
                          phone,
                          ...(redirectTarget ? { redirect: redirectTarget } : {}),
                        },
                      } as any)
                    }
                    className="mt-2.5 bg-red-600 py-2 px-3 rounded-lg items-center"
                  >
                    <Text className="text-xs font-bold text-white">
                      {requestedRole === 'OWNER' ? 'Create PG Owner Account →' : 'Create Account with this number →'}
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            ) : null}

            {info ? (
              <View className="flex-row items-center bg-green-50 p-3.5 rounded-xl mb-5 border border-green-200">
                <Text className="text-xs text-green-700 font-semibold flex-1">{info}</Text>
              </View>
            ) : null}

            {tab === 'user' && (
              <View>
                <View className="flex-row justify-end mb-3">
                  <TouchableOpacity
                    onPress={() => {
                      setUserMode(userMode === 'password' ? 'otp' : 'password');
                      setOtpSent(false);
                      setOtp('');
                      clearErrors();
                    }}
                  >
                    <Text className="text-xs font-bold text-primary-600">
                      {userMode === 'password' ? 'Login with OTP instead →' : 'Login with Password instead →'}
                    </Text>
                  </TouchableOpacity>
                </View>

                <View className="mb-4">
                  <Text className="text-xs font-bold text-neutral-700 uppercase tracking-wider mb-1.5">Phone number</Text>
                  <View className="flex-row items-center bg-neutral-50 border border-neutral-200 rounded-xl h-13 px-4 py-3">
                    <Phone size={18} color={COLORS.neutral[500]} />
                    <Text className="font-bold ml-2 mr-1 text-sm text-neutral-500">+91</Text>
                    <View className="w-[1px] h-5 mx-2 bg-neutral-300" />
                    <TextInput
                      keyboardType="numeric"
                      maxLength={10}
                      value={phone}
                      onChangeText={(t) => {
                        setPhone(t.replace(/\D/g, ''));
                        setOtpSent(false);
                      }}
                      className="flex-1 text-base text-neutral-900 font-semibold"
                      placeholder="10-digit mobile number"
                      placeholderTextColor={COLORS.neutral[400]}
                    />
                  </View>
                </View>

                {userMode === 'password' ? (
                  <>
                    <View className="mb-3">
                      <Text className="text-xs font-bold text-neutral-700 uppercase tracking-wider mb-1.5">Password</Text>
                      <View className="flex-row items-center bg-neutral-50 border border-neutral-200 rounded-xl h-13 px-4 py-3">
                        <Lock size={18} color={COLORS.neutral[500]} />
                        <View className="w-[1px] h-5 mx-3 bg-neutral-300" />
                        <TextInput
                          secureTextEntry={!showPass}
                          value={password}
                          onChangeText={setPassword}
                          className="flex-1 text-base text-neutral-900 font-semibold"
                          placeholder="Enter password"
                          placeholderTextColor={COLORS.neutral[400]}
                        />
                        <TouchableOpacity onPress={() => setShowPass(!showPass)} className="p-1">
                          {showPass ? <EyeOff size={20} color={COLORS.neutral[500]} /> : <Eye size={20} color={COLORS.neutral[500]} />}
                        </TouchableOpacity>
                      </View>
                    </View>

                    <View className="flex-row justify-end mb-5">
                      <TouchableOpacity onPress={() => router.push('/(auth)/forgot-password')}>
                        <Text className="text-xs font-bold text-primary-600">Forgot password?</Text>
                      </TouchableOpacity>
                    </View>
                  </>
                ) : (
                  otpSent && (
                    <View className="mb-5">
                      <Text className="text-xs font-bold text-neutral-700 uppercase tracking-wider mb-1.5">6-Digit OTP</Text>
                      <View className="flex-row items-center bg-neutral-50 border border-neutral-200 rounded-xl h-13 px-4 py-3">
                        <KeyRound size={18} color={COLORS.neutral[500]} />
                        <View className="w-[1px] h-5 mx-3 bg-neutral-300" />
                        <TextInput
                          keyboardType="numeric"
                          maxLength={6}
                          value={otp}
                          onChangeText={(t) => setOtp(t.replace(/\D/g, ''))}
                          className="flex-1 text-base text-neutral-900 font-bold tracking-widest"
                          placeholder="000000"
                          placeholderTextColor={COLORS.neutral[400]}
                        />
                      </View>
                    </View>
                  )
                )}

                <TouchableOpacity
                  onPress={handleUserLogin}
                  disabled={loading}
                  activeOpacity={0.85}
                  className={`w-full h-13 py-3.5 rounded-xl items-center justify-center ${loading ? 'bg-primary-400' : 'bg-primary-600'}`}
                  style={SHADOWS.elevated}
                >
                  <Text className="text-white font-bold text-base">
                    {loading
                      ? 'Please wait...'
                      : userMode === 'password'
                      ? 'Sign in'
                      : otpSent
                      ? 'Verify OTP & Sign in'
                      : 'Send Login OTP'}
                  </Text>
                </TouchableOpacity>

                <View className="flex-row justify-center mt-5 pt-4 border-t border-neutral-100">
                  <Text className="text-sm text-neutral-500">Don't have an account? </Text>
                  <TouchableOpacity
                    onPress={() =>
                      router.push({
                        pathname: '/(auth)/register',
                        params: {
                          role: requestedRole === 'OWNER' || requestedRole === 'PARTNER' ? requestedRole : 'TENANT',
                          ...(phone ? { phone } : {}),
                          ...(redirectTarget ? { redirect: redirectTarget } : {}),
                        },
                      } as any)
                    }
                  >
                    <Text className="text-sm font-bold text-primary-600">
                      {requestedRole === 'OWNER' ? 'Register as PG Owner' : 'Sign up'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}

            {tab === 'manager' && (
              <View>
                <View className="mb-4">
                  <Text className="text-xs font-bold text-neutral-700 uppercase tracking-wider mb-1.5">Manager Email</Text>
                  <View className="flex-row items-center bg-neutral-50 border border-neutral-200 rounded-xl h-13 px-4 py-3">
                    <Mail size={18} color={COLORS.neutral[500]} />
                    <View className="w-[1px] h-5 mx-3 bg-neutral-300" />
                    <TextInput
                      keyboardType="email-address"
                      autoCapitalize="none"
                      value={managerEmail}
                      onChangeText={setManagerEmail}
                      className="flex-1 text-base text-neutral-900 font-semibold"
                      placeholder="manager@yourpg.in"
                      placeholderTextColor={COLORS.neutral[400]}
                    />
                  </View>
                </View>

                <View className="mb-6">
                  <Text className="text-xs font-bold text-neutral-700 uppercase tracking-wider mb-1.5">Password</Text>
                  <View className="flex-row items-center bg-neutral-50 border border-neutral-200 rounded-xl h-13 px-4 py-3">
                    <Lock size={18} color={COLORS.neutral[500]} />
                    <View className="w-[1px] h-5 mx-3 bg-neutral-300" />
                    <TextInput
                      secureTextEntry={!showPass}
                      value={managerPassword}
                      onChangeText={setManagerPassword}
                      className="flex-1 text-base text-neutral-900 font-semibold"
                      placeholder="Enter password"
                      placeholderTextColor={COLORS.neutral[400]}
                    />
                    <TouchableOpacity onPress={() => setShowPass(!showPass)} className="p-1">
                      {showPass ? <EyeOff size={20} color={COLORS.neutral[500]} /> : <Eye size={20} color={COLORS.neutral[500]} />}
                    </TouchableOpacity>
                  </View>
                </View>

                <TouchableOpacity
                  onPress={handleManagerLogin}
                  disabled={loading}
                  activeOpacity={0.85}
                  className={`w-full h-13 py-3.5 rounded-xl items-center justify-center ${loading ? 'bg-neutral-700' : 'bg-neutral-900'}`}
                  style={SHADOWS.card}
                >
                  <Text className="text-white font-bold text-base">
                    {loading ? 'Signing in...' : 'Sign in as Manager'}
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
