import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import {
  Phone,
  Lock,
  Mail,
  Eye,
  EyeOff,
  AlertCircle,
  KeyRound,
  ArrowLeft,
  ArrowRight,
  Building2,
  BedDouble,
  Handshake,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { api, extractErrorMessage } from '../../src/services/api';
import { useAuthStore } from '../../src/store/authStore';
import { COLORS, GRADIENTS, SHADOWS } from '../../src/theme/tokens';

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
  const [phone, setPhone] = useState(
    typeof params.phone === 'string' ? params.phone.replace(/\D/g, '').slice(0, 10) : ''
  );
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [managerEmail, setManagerEmail] = useState('');
  const [managerPassword, setManagerPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [suggestRegister, setSuggestRegister] = useState(false);

  const passwordInputRef = useRef<any>(null);
  const otpInputRef = useRef<any>(null);
  const managerPassRef = useRef<any>(null);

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

    if (phone.length !== 10) return setError('Please enter a valid 10-digit mobile number');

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
        const msg = extractErrorMessage(err, 'Login failed. Please check your credentials.');
        setError(msg);
        if (
          err?.response?.status === 404 ||
          msg.toLowerCase().includes('no active account') ||
          msg.toLowerCase().includes('not found')
        ) {
          setSuggestRegister(true);
        }
      } finally {
        setLoading(false);
      }
    } else {
      if (!otpSent) {
        setLoading(true);
        try {
          const res = await api.post('/mobile/auth/send-otp', { phone });
          if (res.data.success) {
            setOtpSent(true);
            setInfo(`6-digit OTP sent to +91 ${phone}`);
            setTimeout(() => otpInputRef.current?.focus(), 150);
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

  const heroTitle =
    tab === 'manager'
      ? 'Manager Portal'
      : requestedRole === 'OWNER'
      ? 'PG Owner Sign In'
      : requestedRole === 'PARTNER'
      ? 'Partner Sign In'
      : requestedRole === 'TENANT'
      ? 'Tenants Sign In'
      : 'Welcome Back';

  const heroSubtitle =
    tab === 'manager'
      ? 'Sign in with your assigned staff credentials'
      : requestedRole === 'OWNER'
      ? 'Manage rooms, beds, rent & booking enquiries'
      : requestedRole === 'PARTNER'
      ? 'Track referred PGs and monthly commissions'
      : requestedRole === 'TENANT'
      ? 'Contact PG owners, schedule visits & track rent'
      : 'Sign in with your mobile number to continue';

  const RoleIcon =
    tab === 'manager'
      ? ShieldCheck
      : requestedRole === 'OWNER'
      ? Building2
      : requestedRole === 'PARTNER'
      ? Handshake
      : BedDouble;

  const targetRegisterRole =
    requestedRole === 'OWNER' || requestedRole === 'PARTNER' ? requestedRole : 'TENANT';

  return (
    <View className="flex-1 bg-white">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        className="flex-1"
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
          {/* Native App Hero Header */}
          <LinearGradient
            colors={GRADIENTS.primary}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{ paddingBottom: 42 }}
          >
            <SafeAreaView edges={['top']}>
              <View className="px-5 pt-2 pb-4">
                {/* Top Navigation Pills */}
                <View className="flex-row items-center justify-between mb-6">
                  <TouchableOpacity
                    onPress={() =>
                      router.canGoBack() ? router.back() : router.replace('/(auth)/welcome')
                    }
                    className="flex-row items-center bg-white/15 border border-white/25 px-3.5 py-2 rounded-full"
                    activeOpacity={0.8}
                  >
                    <ArrowLeft size={15} color="#ffffff" />
                    <Text className="text-xs font-bold text-white ml-1.5">Back</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={() => router.replace('/(tenant)')}
                    className="bg-white/15 border border-white/25 px-3.5 py-2 rounded-full"
                    activeOpacity={0.8}
                  >
                    <Text className="text-xs font-bold text-white">Browse PGs</Text>
                  </TouchableOpacity>
                </View>

                {/* Role Badge & Title */}
                <View className="flex-row items-center gap-3.5">
                  <View className="w-14 h-14 rounded-2xl bg-white/20 border border-white/30 items-center justify-center">
                    <RoleIcon size={26} color="#ffffff" />
                  </View>
                  <View className="flex-1">
                    <Text className="text-2xl font-black text-white tracking-tight">
                      {heroTitle}
                    </Text>
                    <Text className="text-primary-100 text-xs font-medium mt-1 leading-4">
                      {heroSubtitle}
                    </Text>
                  </View>
                </View>
              </View>
            </SafeAreaView>
          </LinearGradient>

          {/* Full-Bleed Sheet Body */}
          <View
            className="flex-1 bg-white rounded-t-[32px] -mt-6 px-6 pt-7 pb-8 justify-between"
            style={{ minHeight: 460 }}
          >
            <View>
              {/* Account Type Switcher */}
              <View className="flex-row bg-neutral-100 rounded-2xl p-1.5 mb-5">
                <TouchableOpacity
                  onPress={() => {
                    Haptics.selectionAsync();
                    setTab('user');
                    clearErrors();
                  }}
                  activeOpacity={0.85}
                  className={`flex-1 py-2.5 items-center rounded-xl ${
                    tab === 'user' ? 'bg-white' : ''
                  }`}
                  style={tab === 'user' ? SHADOWS.card : undefined}
                >
                  <Text
                    className={`text-xs font-extrabold ${
                      tab === 'user' ? 'text-primary-700' : 'text-neutral-500'
                    }`}
                  >
                    {requestedRole === 'OWNER'
                      ? 'PG Owner Login'
                      : requestedRole === 'PARTNER'
                      ? 'Partner Login'
                      : requestedRole === 'TENANT'
                      ? 'Tenant Login'
                      : 'Owner / Tenant'}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => {
                    Haptics.selectionAsync();
                    setTab('manager');
                    clearErrors();
                  }}
                  activeOpacity={0.85}
                  className={`flex-1 py-2.5 items-center rounded-xl ${
                    tab === 'manager' ? 'bg-white' : ''
                  }`}
                  style={tab === 'manager' ? SHADOWS.card : undefined}
                >
                  <Text
                    className={`text-xs font-extrabold ${
                      tab === 'manager' ? 'text-primary-700' : 'text-neutral-500'
                    }`}
                  >
                    Staff / Manager
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Inline Alert Banners */}
              {error ? (
                <View className="bg-red-50 p-3.5 rounded-2xl mb-4 border border-red-200">
                  <View className="flex-row items-center">
                    <AlertCircle size={17} color={COLORS.error} />
                    <Text className="text-xs text-red-700 font-semibold ml-2 flex-1 leading-4">
                      {error}
                    </Text>
                  </View>
                  {suggestRegister && (
                    <TouchableOpacity
                      onPress={() =>
                        router.push({
                          pathname: '/(auth)/register',
                          params: {
                            role: targetRegisterRole,
                            phone,
                            ...(redirectTarget ? { redirect: redirectTarget } : {}),
                          },
                        } as any)
                      }
                      className="mt-2.5 bg-red-600 py-2.5 px-3 rounded-xl items-center flex-row justify-center gap-1.5"
                    >
                      <Text className="text-xs font-bold text-white">
                        {requestedRole === 'OWNER'
                          ? 'Register as PG Owner (Free Trial)'
                          : 'Create Free Account with this Number'}
                      </Text>
                      <ArrowRight size={14} color="#ffffff" />
                    </TouchableOpacity>
                  )}
                </View>
              ) : null}

              {info ? (
                <View className="flex-row items-center bg-emerald-50 p-3.5 rounded-2xl mb-4 border border-emerald-200">
                  <CheckCircle2 size={17} color="#059669" />
                  <Text className="text-xs text-emerald-800 font-semibold ml-2 flex-1">{info}</Text>
                </View>
              ) : null}

              {tab === 'user' ? (
                <View>
                  {/* Password vs OTP Toggle Chips */}
                  <View className="flex-row items-center justify-between mb-4">
                    <Text className="text-xs font-bold text-neutral-500 uppercase tracking-wider">
                      Sign in method
                    </Text>
                    <View className="flex-row bg-primary-50 rounded-full p-0.5 border border-primary-100">
                      <TouchableOpacity
                        onPress={() => {
                          setUserMode('password');
                          setOtpSent(false);
                          setOtp('');
                          clearErrors();
                        }}
                        className={`px-3 py-1 rounded-full ${
                          userMode === 'password' ? 'bg-primary-600' : ''
                        }`}
                      >
                        <Text
                          className={`text-[11px] font-bold ${
                            userMode === 'password' ? 'text-white' : 'text-primary-700'
                          }`}
                        >
                          Password
                        </Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() => {
                          setUserMode('otp');
                          setOtpSent(false);
                          setOtp('');
                          clearErrors();
                        }}
                        className={`px-3 py-1 rounded-full ${
                          userMode === 'otp' ? 'bg-primary-600' : ''
                        }`}
                      >
                        <Text
                          className={`text-[11px] font-bold ${
                            userMode === 'otp' ? 'text-white' : 'text-primary-700'
                          }`}
                        >
                          Mobile OTP
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </View>

                  {/* Phone Field */}
                  <View className="mb-4">
                    <View className="flex-row items-center justify-between mb-1.5">
                      <Text className="text-xs font-bold text-neutral-700">Mobile Number</Text>
                      <Text
                        className={`text-[11px] font-bold ${
                          phone.length === 10 ? 'text-emerald-600' : 'text-neutral-400'
                        }`}
                      >
                        {phone.length}/10
                      </Text>
                    </View>
                    <View
                      className={`h-[54px] rounded-2xl border-2 px-3.5 flex-row items-center ${
                        focusedField === 'phone'
                          ? 'border-primary-600 bg-white'
                          : 'border-neutral-200 bg-neutral-50'
                      }`}
                    >
                      <View className="flex-row items-center bg-white border border-neutral-200 px-2.5 py-1.5 rounded-xl mr-2.5">
                        <Phone size={13} color={COLORS.primary[700]} />
                        <Text className="text-xs font-extrabold text-neutral-800 ml-1">+91</Text>
                      </View>
                      <TextInput
                        keyboardType="phone-pad"
                        maxLength={10}
                        returnKeyType={userMode === 'password' ? 'next' : 'done'}
                        value={phone}
                        onFocus={() => setFocusedField('phone')}
                        onBlur={() => setFocusedField(null)}
                        onSubmitEditing={() => {
                          if (userMode === 'password') passwordInputRef.current?.focus();
                          else handleUserLogin();
                        }}
                        onChangeText={(t) => {
                          setPhone(t.replace(/\D/g, ''));
                          setOtpSent(false);
                        }}
                        className="flex-1 text-base font-bold text-neutral-900"
                        placeholder="10-digit mobile number"
                        placeholderTextColor={COLORS.neutral[400]}
                      />
                      {phone.length === 10 && <CheckCircle2 size={18} color="#16a34a" />}
                    </View>
                  </View>

                  {userMode === 'password' ? (
                    <>
                      {/* Password Field */}
                      <View className="mb-2.5">
                        <Text className="text-xs font-bold text-neutral-700 mb-1.5">Password</Text>
                        <View
                          className={`h-[54px] rounded-2xl border-2 px-4 flex-row items-center ${
                            focusedField === 'password'
                              ? 'border-primary-600 bg-white'
                              : 'border-neutral-200 bg-neutral-50'
                          }`}
                        >
                          <Lock size={17} color={COLORS.neutral[500]} />
                          <TextInput
                            ref={passwordInputRef}
                            secureTextEntry={!showPass}
                            returnKeyType="done"
                            value={password}
                            onFocus={() => setFocusedField('password')}
                            onBlur={() => setFocusedField(null)}
                            onSubmitEditing={handleUserLogin}
                            onChangeText={setPassword}
                            className="flex-1 text-base font-semibold text-neutral-900 ml-3"
                            placeholder="Enter your password"
                            placeholderTextColor={COLORS.neutral[400]}
                          />
                          <TouchableOpacity
                            onPress={() => setShowPass(!showPass)}
                            className="p-1.5"
                            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                          >
                            {showPass ? (
                              <EyeOff size={19} color={COLORS.neutral[500]} />
                            ) : (
                              <Eye size={19} color={COLORS.neutral[500]} />
                            )}
                          </TouchableOpacity>
                        </View>
                      </View>

                      <View className="flex-row justify-end mb-6">
                        <TouchableOpacity onPress={() => router.push('/(auth)/forgot-password')}>
                          <Text className="text-xs font-bold text-primary-600">
                            Forgot password?
                          </Text>
                        </TouchableOpacity>
                      </View>
                    </>
                  ) : (
                    otpSent && (
                      <View className="mb-6">
                        <Text className="text-xs font-bold text-neutral-700 mb-1.5">
                          Enter 6-Digit OTP
                        </Text>
                        <View
                          className={`h-[54px] rounded-2xl border-2 px-4 flex-row items-center ${
                            focusedField === 'otp'
                              ? 'border-primary-600 bg-white'
                              : 'border-neutral-200 bg-neutral-50'
                          }`}
                        >
                          <KeyRound size={17} color={COLORS.neutral[500]} />
                          <TextInput
                            ref={otpInputRef}
                            keyboardType="number-pad"
                            maxLength={6}
                            returnKeyType="done"
                            value={otp}
                            onFocus={() => setFocusedField('otp')}
                            onBlur={() => setFocusedField(null)}
                            onSubmitEditing={handleUserLogin}
                            onChangeText={(t) => setOtp(t.replace(/\D/g, ''))}
                            className="flex-1 text-lg font-black tracking-[6px] text-neutral-900 ml-3"
                            placeholder="• • • • • •"
                            placeholderTextColor={COLORS.neutral[400]}
                          />
                        </View>
                      </View>
                    )
                  )}

                  {/* Primary CTA */}
                  <TouchableOpacity
                    onPress={handleUserLogin}
                    disabled={loading}
                    activeOpacity={0.85}
                    className={`w-full h-[54px] rounded-2xl flex-row items-center justify-center gap-2 ${
                      loading ? 'bg-primary-400' : 'bg-primary-600'
                    }`}
                    style={SHADOWS.elevated}
                  >
                    {loading ? (
                      <ActivityIndicator size="small" color="#ffffff" />
                    ) : (
                      <>
                        <Text className="text-white font-black text-base">
                          {userMode === 'password'
                            ? 'Sign In'
                            : otpSent
                            ? 'Verify & Continue'
                            : 'Send 6-Digit OTP'}
                        </Text>
                        <ArrowRight size={18} color="#ffffff" />
                      </>
                    )}
                  </TouchableOpacity>
                </View>
              ) : (
                <View>
                  {/* Manager Email */}
                  <View className="mb-4">
                    <Text className="text-xs font-bold text-neutral-700 mb-1.5">Manager Email</Text>
                    <View
                      className={`h-[54px] rounded-2xl border-2 px-4 flex-row items-center ${
                        focusedField === 'mgrEmail'
                          ? 'border-neutral-900 bg-white'
                          : 'border-neutral-200 bg-neutral-50'
                      }`}
                    >
                      <Mail size={17} color={COLORS.neutral[500]} />
                      <TextInput
                        keyboardType="email-address"
                        autoCapitalize="none"
                        returnKeyType="next"
                        value={managerEmail}
                        onFocus={() => setFocusedField('mgrEmail')}
                        onBlur={() => setFocusedField(null)}
                        onSubmitEditing={() => managerPassRef.current?.focus()}
                        onChangeText={setManagerEmail}
                        className="flex-1 text-base font-semibold text-neutral-900 ml-3"
                        placeholder="manager@yourpg.in"
                        placeholderTextColor={COLORS.neutral[400]}
                      />
                    </View>
                  </View>

                  {/* Manager Password */}
                  <View className="mb-6">
                    <Text className="text-xs font-bold text-neutral-700 mb-1.5">Password</Text>
                    <View
                      className={`h-[54px] rounded-2xl border-2 px-4 flex-row items-center ${
                        focusedField === 'mgrPass'
                          ? 'border-neutral-900 bg-white'
                          : 'border-neutral-200 bg-neutral-50'
                      }`}
                    >
                      <Lock size={17} color={COLORS.neutral[500]} />
                      <TextInput
                        ref={managerPassRef}
                        secureTextEntry={!showPass}
                        returnKeyType="done"
                        value={managerPassword}
                        onFocus={() => setFocusedField('mgrPass')}
                        onBlur={() => setFocusedField(null)}
                        onSubmitEditing={handleManagerLogin}
                        onChangeText={setManagerPassword}
                        className="flex-1 text-base font-semibold text-neutral-900 ml-3"
                        placeholder="Enter password"
                        placeholderTextColor={COLORS.neutral[400]}
                      />
                      <TouchableOpacity
                        onPress={() => setShowPass(!showPass)}
                        className="p-1.5"
                      >
                        {showPass ? (
                          <EyeOff size={19} color={COLORS.neutral[500]} />
                        ) : (
                          <Eye size={19} color={COLORS.neutral[500]} />
                        )}
                      </TouchableOpacity>
                    </View>
                  </View>

                  <TouchableOpacity
                    onPress={handleManagerLogin}
                    disabled={loading}
                    activeOpacity={0.85}
                    className={`w-full h-[54px] rounded-2xl flex-row items-center justify-center gap-2 ${
                      loading ? 'bg-neutral-700' : 'bg-neutral-900'
                    }`}
                    style={SHADOWS.card}
                  >
                    {loading ? (
                      <ActivityIndicator size="small" color="#ffffff" />
                    ) : (
                      <>
                        <Text className="text-white font-black text-base">Sign In as Manager</Text>
                        <ArrowRight size={18} color="#ffffff" />
                      </>
                    )}
                  </TouchableOpacity>
                </View>
              )}
            </View>

            {/* Footer CTA to Register */}
            {tab === 'user' && (
              <View className="mt-7 pt-5 border-t border-neutral-100 items-center">
                <Text className="text-xs text-neutral-500 font-medium mb-2.5">
                  {requestedRole === 'OWNER'
                    ? 'New PG Owner on PGSathi?'
                    : "Don't have an account yet?"}
                </Text>
                <TouchableOpacity
                  onPress={() =>
                    router.push({
                      pathname: '/(auth)/register',
                      params: {
                        role: targetRegisterRole,
                        ...(phone ? { phone } : {}),
                        ...(redirectTarget ? { redirect: redirectTarget } : {}),
                      },
                    } as any)
                  }
                  className="w-full py-3.5 rounded-2xl bg-primary-50 border border-primary-200 items-center justify-center"
                >
                  <Text className="text-sm font-extrabold text-primary-700">
                    {requestedRole === 'OWNER'
                      ? 'Create PG Owner Account (15-Day Trial)'
                      : 'Create Free Account'}
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}
