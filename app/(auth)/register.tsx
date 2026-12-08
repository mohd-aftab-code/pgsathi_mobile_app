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
  StyleSheet,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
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
import { BrandLogo } from '../../src/components';
import { COLORS, SHADOWS } from '../../src/theme/tokens';

type Role = 'TENANT' | 'OWNER' | 'PARTNER';

export default function RegisterScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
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
        Alert.alert('Account Created', 'Registration successful! Please sign in.', [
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

  const titleText =
    role === 'OWNER'
      ? 'Register as PG Owner'
      : role === 'PARTNER'
      ? 'Join Partner Program'
      : 'Create Tenant Account';

  const subtitleText =
    role === 'OWNER'
      ? 'List your PG, track beds & rent with a 15-day free trial.'
      : role === 'PARTNER'
      ? 'Onboard PG owners and earn monthly commissions.'
      : 'Call or WhatsApp PG owners directly — zero brokerage.';

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        {/* Clean Top Navigation Bar */}
        <View style={styles.topBar}>
          <TouchableOpacity
            onPress={() =>
              router.canGoBack() ? router.back() : router.replace('/(auth)/welcome')
            }
            activeOpacity={0.75}
            style={styles.backBtn}
          >
            <ArrowLeft size={18} color={COLORS.neutral[900]} />
          </TouchableOpacity>

          {role === 'OWNER' ? (
            <View style={styles.trialBadge}>
              <Sparkles size={11} color="#047857" />
              <Text style={styles.trialBadgeText}>15 DAYS FREE TRIAL</Text>
            </View>
          ) : (
            <TouchableOpacity
              onPress={() => router.replace('/(tenant)')}
              activeOpacity={0.75}
              style={styles.browsePill}
            >
              <Text style={styles.browsePillText}>Browse PGs</Text>
            </TouchableOpacity>
          )}
        </View>

        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: Math.max(insets.bottom, 18) },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.centerWrapper}>
            {/* Bigger Centered Brand Logo */}
            <View style={styles.brandHero}>
              <BrandLogo variant="horizontal" width={160} height={44} />
            </View>

            {/* Form Card */}
            <View style={[styles.formCard, SHADOWS.card]}>
              <View style={styles.headerBlock}>
                <Text style={styles.title}>{titleText}</Text>
                <Text style={styles.subtitle}>{subtitleText}</Text>
              </View>

              <View style={styles.segmentContainer}>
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
                      style={[styles.segmentBtn, active && styles.segmentBtnActive]}
                    >
                      <Icon
                        size={13}
                        color={active ? COLORS.primary[700] : COLORS.neutral[500]}
                      />
                      <Text
                        style={[styles.segmentText, active && styles.segmentTextActive]}
                      >
                        {item.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {error ? (
                <View style={styles.errorBox}>
                  <AlertTriangle size={16} color={COLORS.error} />
                  <Text style={styles.errorText}>{error}</Text>
                </View>
              ) : null}

              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Full Name</Text>
                <View
                  style={[
                    styles.inputRow,
                    focusedField === 'name' ? styles.inputFocused : styles.inputIdle,
                  ]}
                >
                  <UserIcon size={16} color={COLORS.neutral[500]} />
                  <TextInput
                    value={name}
                    returnKeyType="next"
                    onFocus={() => setFocusedField('name')}
                    onBlur={() => setFocusedField(null)}
                    onSubmitEditing={() => phoneRef.current?.focus()}
                    onChangeText={setName}
                    style={[styles.textInput, { marginLeft: 10 }]}
                    placeholder="Enter your full name"
                    placeholderTextColor={COLORS.neutral[400]}
                  />
                </View>
              </View>

              <View style={styles.fieldGroup}>
                <View style={styles.labelRow}>
                  <Text style={styles.fieldLabel}>Mobile Number</Text>
                  <Text
                    style={[
                      styles.counterText,
                      phone.length === 10 && { color: COLORS.success },
                    ]}
                  >
                    {phone.length}/10
                  </Text>
                </View>
                <View
                  style={[
                    styles.inputRow,
                    focusedField === 'phone' ? styles.inputFocused : styles.inputIdle,
                  ]}
                >
                  <View style={styles.countryBadge}>
                    <Phone size={12} color={COLORS.primary[700]} />
                    <Text style={styles.countryCode}>+91</Text>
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
                    style={styles.textInput}
                    placeholder="10-digit mobile number"
                    placeholderTextColor={COLORS.neutral[400]}
                  />
                  {phone.length === 10 && <CheckCircle2 size={17} color={COLORS.success} />}
                </View>
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Email Address</Text>
                <View
                  style={[
                    styles.inputRow,
                    focusedField === 'email' ? styles.inputFocused : styles.inputIdle,
                  ]}
                >
                  <Mail size={16} color={COLORS.neutral[500]} />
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
                    style={[styles.textInput, { marginLeft: 10 }]}
                    placeholder="name@example.com"
                    placeholderTextColor={COLORS.neutral[400]}
                  />
                </View>
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Create Password (min 6 chars)</Text>
                <View
                  style={[
                    styles.inputRow,
                    focusedField === 'password' ? styles.inputFocused : styles.inputIdle,
                  ]}
                >
                  <Lock size={16} color={COLORS.neutral[500]} />
                  <TextInput
                    ref={passwordRef}
                    secureTextEntry={!showPass}
                    returnKeyType="done"
                    value={password}
                    onFocus={() => setFocusedField('password')}
                    onBlur={() => setFocusedField(null)}
                    onSubmitEditing={handleRegister}
                    onChangeText={setPassword}
                    style={[styles.textInput, { marginLeft: 10 }]}
                    placeholder="Minimum 6 characters"
                    placeholderTextColor={COLORS.neutral[400]}
                  />
                  <TouchableOpacity
                    onPress={() => setShowPass(!showPass)}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  >
                    {showPass ? (
                      <EyeOff size={18} color={COLORS.neutral[500]} />
                    ) : (
                      <Eye size={18} color={COLORS.neutral[500]} />
                    )}
                  </TouchableOpacity>
                </View>
              </View>

              {showReferral || referralCode ? (
                <View style={styles.fieldGroup}>
                  <Text style={styles.fieldLabel}>Referral / Partner Code</Text>
                  <View
                    style={[
                      styles.inputRow,
                      focusedField === 'referral' ? styles.inputFocused : styles.inputIdle,
                    ]}
                  >
                    <Gift size={16} color={COLORS.primary[600]} />
                    <TextInput
                      autoCapitalize="characters"
                      value={referralCode}
                      onFocus={() => setFocusedField('referral')}
                      onBlur={() => setFocusedField(null)}
                      onChangeText={setReferralCode}
                      style={[styles.textInput, { marginLeft: 10 }]}
                      placeholder="e.g. PGSATHI10"
                      placeholderTextColor={COLORS.neutral[400]}
                    />
                  </View>
                </View>
              ) : (
                <TouchableOpacity
                  onPress={() => setShowReferral(true)}
                  style={styles.referralChip}
                  activeOpacity={0.8}
                >
                  <Gift size={13} color={COLORS.primary[700]} />
                  <Text style={styles.referralChipText}>Have a referral code? + Add</Text>
                </TouchableOpacity>
              )}

              <TouchableOpacity
                onPress={handleRegister}
                disabled={loading}
                activeOpacity={0.85}
                style={[
                  styles.primaryBtn,
                  { backgroundColor: loading ? COLORS.primary[400] : COLORS.primary[600] },
                  SHADOWS.elevated,
                ]}
              >
                {loading ? (
                  <ActivityIndicator size="small" color="#ffffff" />
                ) : (
                  <>
                    <Text style={styles.primaryBtnText}>
                      {role === 'OWNER'
                        ? 'Create Account & Start Trial'
                        : role === 'PARTNER'
                        ? 'Create Partner Account'
                        : 'Create Free Account'}
                    </Text>
                    <ArrowRight size={17} color="#ffffff" />
                  </>
                )}
              </TouchableOpacity>

              <View style={styles.switchAccountRow}>
                <Text style={styles.switchMuted}>Already have an account?</Text>
                <TouchableOpacity
                  onPress={() =>
                    router.push({
                      pathname: '/(auth)/login',
                      params: { role, ...(redirectTarget ? { redirect: redirectTarget } : {}) },
                    } as any)
                  }
                >
                  <Text style={styles.switchAccent}>Sign In</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  screen: {
    flex: 1,
    backgroundColor: COLORS.canvas,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingTop: 8,
    paddingBottom: 6,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: COLORS.neutral[200],
    alignItems: 'center',
    justifyContent: 'center',
  },
  trialBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 18,
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  trialBadgeText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#047857',
  },
  browsePill: {
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: COLORS.primary[200],
  },
  browsePillText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary[700],
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 18,
    justifyContent: 'center',
  },
  centerWrapper: {
    justifyContent: 'center',
    paddingVertical: 8,
  },
  brandHero: {
    alignItems: 'center',
    marginBottom: 12,
  },
  formCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.neutral[200],
  },
  headerBlock: {
    alignItems: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.neutral[900],
    letterSpacing: -0.3,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.neutral[500],
    marginTop: 3,
    textAlign: 'center',
    lineHeight: 16.5,
  },
  segmentContainer: {
    flexDirection: 'row',
    backgroundColor: COLORS.neutral[100],
    borderRadius: 12,
    padding: 3,
    marginBottom: 13,
  },
  segmentBtn: {
    flex: 1,
    height: 35,
    borderRadius: 9,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  segmentBtnActive: {
    backgroundColor: '#FFFFFF',
    ...SHADOWS.card,
  },
  segmentText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.neutral[500],
  },
  segmentTextActive: {
    color: COLORS.primary[700],
    fontWeight: '800',
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 12,
    padding: 10,
    marginBottom: 11,
  },
  errorText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '600',
    color: '#B91C1C',
    lineHeight: 16,
  },
  fieldGroup: {
    marginBottom: 10,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  fieldLabel: {
    fontSize: 11.5,
    fontWeight: '700',
    color: COLORS.neutral[700],
    marginBottom: 4,
  },
  counterText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.neutral[400],
  },
  inputRow: {
    height: 44,
    borderRadius: 12,
    borderWidth: 1.25,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  inputIdle: {
    backgroundColor: COLORS.neutral[50],
    borderColor: COLORS.neutral[200],
  },
  inputFocused: {
    backgroundColor: '#FFFFFF',
    borderColor: COLORS.primary[600],
  },
  countryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: COLORS.neutral[200],
    paddingHorizontal: 8,
    paddingVertical: 3.5,
    borderRadius: 8,
    marginRight: 9,
    gap: 4,
  },
  countryCode: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.neutral[800],
  },
  textInput: {
    flex: 1,
    height: '100%',
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.neutral[900],
    paddingVertical: 0,
    textAlignVertical: 'center',
    includeFontPadding: false,
  },
  referralChip: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 5,
    backgroundColor: COLORS.primary[50],
    borderWidth: 1,
    borderColor: COLORS.primary[100],
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 16,
    marginBottom: 12,
    marginTop: 2,
  },
  referralChipText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: COLORS.primary[700],
  },
  primaryBtn: {
    width: '100%',
    height: 48,
    minHeight: 48,
    borderRadius: 13,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    gap: 7,
    marginTop: 2,
  },
  primaryBtnText: {
    fontSize: 14.5,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  switchAccountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    marginTop: 12,
  },
  switchMuted: {
    fontSize: 12.5,
    fontWeight: '500',
    color: COLORS.neutral[500],
  },
  switchAccent: {
    fontSize: 12.5,
    fontWeight: '800',
    color: COLORS.primary[600],
  },
});
