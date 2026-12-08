import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import {
  Phone,
  Mail,
  Lock,
  User as UserIcon,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  AlertTriangle,
  Building2,
  Handshake,
  BedDouble,
  Gift,
  Sparkles,
  CheckCircle2,
} from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { api, extractErrorMessage } from '../../src/services/api';
import { useAuthStore } from '../../src/store/authStore';
import { COLORS, GRADIENTS, SHADOWS } from '../../src/theme/tokens';

type Role = 'TENANT' | 'OWNER' | 'PARTNER';

export default function RegisterScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ role?: string; redirect?: string; phone?: string }>();
  const initialRole = (
    String(params.role || '').toUpperCase() === 'OWNER'
      ? 'OWNER'
      : String(params.role || '').toUpperCase() === 'PARTNER'
      ? 'PARTNER'
      : 'TENANT'
  ) as Role;
  const redirectTarget = typeof params.redirect === 'string' ? params.redirect : '';
  const login = useAuthStore((state) => state.login);

  const [role, setRole] = useState<Role>(initialRole);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState(
    typeof params.phone === 'string' ? params.phone.replace(/\D/g, '').slice(0, 10) : ''
  );
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [referralCode, setReferralCode] = useState('');
  const [showReferral, setShowReferral] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const phoneRef = useRef<any>(null);
  const emailRef = useRef<any>(null);
  const passwordRef = useRef<any>(null);

  const handleRegister = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (name.trim().length < 2) return setError('Please enter your full name');
    if (phone.length !== 10) return setError('Please enter a valid 10-digit mobile number');
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim())) {
      return setError('Please enter a valid email address');
    }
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

  const heroTitle =
    role === 'OWNER'
      ? 'Start 15-Day Free Trial'
      : role === 'PARTNER'
      ? 'Join as Partner'
      : 'Create Tenant Account';

  const heroSubtitle =
    role === 'OWNER'
      ? 'List your PG, manage rooms, collect rent & receive tenant enquiries.'
      : role === 'PARTNER'
      ? 'Refer PG owners and earn recurring monthly commissions.'
      : 'Call or WhatsApp PG owners directly — zero brokerage.';

  const HeroIcon = role === 'OWNER' ? Building2 : role === 'PARTNER' ? Handshake : BedDouble;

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
          {/* Native Hero Header */}
          <LinearGradient
            colors={GRADIENTS.primary}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{ paddingBottom: 42 }}
          >
            <SafeAreaView edges={['top']}>
              <View className="px-5 pt-2 pb-4">
                <View className="flex-row items-center justify-between mb-5">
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

                  {role === 'OWNER' ? (
                    <View className="bg-emerald-400/25 border border-emerald-200/40 px-3 py-1.5 rounded-full flex-row items-center gap-1">
                      <Sparkles size={12} color="#ecfdf5" />
                      <Text className="text-[11px] font-black text-emerald-50">
                        15 DAYS FREE TRIAL
                      </Text>
                    </View>
                  ) : (
                    <TouchableOpacity
                      onPress={() => router.replace('/(tenant)')}
                      className="bg-white/15 border border-white/25 px-3.5 py-2 rounded-full"
                    >
                      <Text className="text-xs font-bold text-white">Browse PGs</Text>
                    </TouchableOpacity>
                  )}
                </View>

                <View className="flex-row items-center gap-3.5">
                  <View className="w-14 h-14 rounded-2xl bg-white/20 border border-white/30 items-center justify-center">
                    <HeroIcon size={26} color="#ffffff" />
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

          {/* Full-Bleed White Sheet */}
          <View className="flex-1 bg-white rounded-t-[32px] -mt-6 px-6 pt-6 pb-8">
            {/* Role Selector Pills */}
            <View className="flex-row bg-neutral-100 rounded-2xl p-1.5 mb-5">
              {(
                [
                  { id: 'TENANT', label: 'Tenants', icon: BedDouble },
                  { id: 'OWNER', label: 'PG Owner', icon: Building2 },
                  { id: 'PARTNER', label: 'Partner', icon: Handshake },
                ] as const
              ).map((item) => {
                const Icon = item.icon;
                const active = role === item.id;
                return (
                  <TouchableOpacity
                    key={item.id}
                    onPress={() => {
                      Haptics.selectionAsync();
                      setRole(item.id);
                    }}
                    activeOpacity={0.85}
                    className={`flex-1 flex-row items-center justify-center py-2.5 rounded-xl gap-1.5 ${
                      active ? 'bg-white' : ''
                    }`}
                    style={active ? SHADOWS.card : undefined}
                  >
                    <Icon
                      size={14}
                      color={active ? COLORS.primary[700] : COLORS.neutral[500]}
                    />
                    <Text
                      className={`text-xs font-extrabold ${
                        active ? 'text-primary-700' : 'text-neutral-500'
                      }`}
                    >
                      {item.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {error ? (
              <View className="flex-row items-center bg-red-50 border border-red-200 p-3.5 rounded-2xl mb-4">
                <AlertTriangle size={17} color={COLORS.error} />
                <Text className="text-xs font-semibold text-red-700 ml-2 flex-1 leading-4">
                  {error}
                </Text>
              </View>
            ) : null}

            {/* Full Name */}
            <View className="mb-3.5">
              <Text className="text-xs font-bold text-neutral-700 mb-1.5">Full Name</Text>
              <View
                className={`h-[52px] rounded-2xl border-2 px-4 flex-row items-center ${
                  focusedField === 'name'
                    ? 'border-primary-600 bg-white'
                    : 'border-neutral-200 bg-neutral-50'
                }`}
              >
                <UserIcon size={17} color={COLORS.neutral[500]} />
                <TextInput
                  value={name}
                  returnKeyType="next"
                  onFocus={() => setFocusedField('name')}
                  onBlur={() => setFocusedField(null)}
                  onSubmitEditing={() => phoneRef.current?.focus()}
                  onChangeText={setName}
                  className="flex-1 text-base font-semibold text-neutral-900 ml-3"
                  placeholder="Enter your full name"
                  placeholderTextColor={COLORS.neutral[400]}
                />
              </View>
            </View>

            {/* Mobile Number */}
            <View className="mb-3.5">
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
                className={`h-[52px] rounded-2xl border-2 px-3.5 flex-row items-center ${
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
                  ref={phoneRef}
                  keyboardType="phone-pad"
                  maxLength={10}
                  returnKeyType="next"
                  value={phone}
                  onFocus={() => setFocusedField('phone')}
                  onBlur={() => setFocusedField(null)}
                  onSubmitEditing={() => emailRef.current?.focus()}
                  onChangeText={(t) => setPhone(t.replace(/\D/g, ''))}
                  className="flex-1 text-base font-bold text-neutral-900"
                  placeholder="10-digit mobile number"
                  placeholderTextColor={COLORS.neutral[400]}
                />
                {phone.length === 10 && <CheckCircle2 size={18} color="#16a34a" />}
              </View>
            </View>

            {/* Email Address */}
            <View className="mb-3.5">
              <Text className="text-xs font-bold text-neutral-700 mb-1.5">Email Address</Text>
              <View
                className={`h-[52px] rounded-2xl border-2 px-4 flex-row items-center ${
                  focusedField === 'email'
                    ? 'border-primary-600 bg-white'
                    : 'border-neutral-200 bg-neutral-50'
                }`}
              >
                <Mail size={17} color={COLORS.neutral[500]} />
                <TextInput
                  ref={emailRef}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  returnKeyType="next"
                  value={email}
                  onFocus={() => setFocusedField('email')}
                  onBlur={() => setFocusedField(null)}
                  onSubmitEditing={() => passwordRef.current?.focus()}
                  onChangeText={setEmail}
                  className="flex-1 text-base font-semibold text-neutral-900 ml-3"
                  placeholder="name@example.com"
                  placeholderTextColor={COLORS.neutral[400]}
                />
              </View>
            </View>

            {/* Password */}
            <View className="mb-3.5">
              <Text className="text-xs font-bold text-neutral-700 mb-1.5">
                Create Password (min 6 chars)
              </Text>
              <View
                className={`h-[52px] rounded-2xl border-2 px-4 flex-row items-center ${
                  focusedField === 'password'
                    ? 'border-primary-600 bg-white'
                    : 'border-neutral-200 bg-neutral-50'
                }`}
              >
                <Lock size={17} color={COLORS.neutral[500]} />
                <TextInput
                  ref={passwordRef}
                  secureTextEntry={!showPass}
                  returnKeyType="done"
                  value={password}
                  onFocus={() => setFocusedField('password')}
                  onBlur={() => setFocusedField(null)}
                  onSubmitEditing={handleRegister}
                  onChangeText={setPassword}
                  className="flex-1 text-base font-semibold text-neutral-900 ml-3"
                  placeholder="Minimum 6 characters"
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

            {/* Collapsible Referral Code */}
            {showReferral || referralCode ? (
              <View className="mb-5">
                <Text className="text-xs font-bold text-neutral-700 mb-1.5">
                  Referral / Partner Code
                </Text>
                <View
                  className={`h-[52px] rounded-2xl border-2 px-4 flex-row items-center ${
                    focusedField === 'referral'
                      ? 'border-primary-600 bg-white'
                      : 'border-neutral-200 bg-neutral-50'
                  }`}
                >
                  <Gift size={17} color={COLORS.primary[600]} />
                  <TextInput
                    autoCapitalize="characters"
                    value={referralCode}
                    onFocus={() => setFocusedField('referral')}
                    onBlur={() => setFocusedField(null)}
                    onChangeText={setReferralCode}
                    className="flex-1 text-base font-bold text-neutral-900 ml-3"
                    placeholder="e.g. PGSATHI10"
                    placeholderTextColor={COLORS.neutral[400]}
                  />
                </View>
              </View>
            ) : (
              <TouchableOpacity
                onPress={() => setShowReferral(true)}
                className="flex-row items-center mb-5 self-start bg-primary-50 border border-primary-100 px-3 py-1.5 rounded-full"
              >
                <Gift size={13} color={COLORS.primary[700]} />
                <Text className="text-xs font-bold text-primary-700 ml-1.5">
                  Have a referral code? + Add
                </Text>
              </TouchableOpacity>
            )}

            {/* Primary CTA */}
            <TouchableOpacity
              onPress={handleRegister}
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
                    {role === 'OWNER'
                      ? 'Create Account & Start Trial'
                      : role === 'PARTNER'
                      ? 'Create Partner Account'
                      : 'Create Free Account'}
                  </Text>
                  <ArrowRight size={18} color="#ffffff" />
                </>
              )}
            </TouchableOpacity>

            {/* Footer Login Prompt */}
            <View className="mt-6 pt-5 border-t border-neutral-100 flex-row justify-center items-center">
              <Text className="text-sm text-neutral-500 font-medium">
                Already have an account?{' '}
              </Text>
              <TouchableOpacity
                onPress={() =>
                  router.push({
                    pathname: '/(auth)/login',
                    params: { role, ...(redirectTarget ? { redirect: redirectTarget } : {}) },
                  } as any)
                }
              >
                <Text className="text-sm font-black text-primary-600">Sign In</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}
