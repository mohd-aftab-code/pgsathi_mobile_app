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
  StyleSheet,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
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
import { BrandLogo } from '../../src/components';
import { COLORS, SHADOWS } from '../../src/theme/tokens';

type Tab = 'user' | 'manager';
type UserLoginMode = 'password' | 'otp';

export default function LoginScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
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

  const roleLabel =
    tab === 'manager'
      ? 'Manager Portal'
      : requestedRole === 'OWNER'
      ? 'PG Owner Sign In'
      : requestedRole === 'PARTNER'
      ? 'Partner Sign In'
      : requestedRole === 'TENANT'
      ? 'Tenants Sign In'
      : 'Welcome Back';

  const roleSubtitle =
    tab === 'manager'
      ? 'Use the email & password given by your PG Owner'
      : requestedRole === 'OWNER'
      ? 'Sign in to access your PG Owner Dashboard'
      : requestedRole === 'PARTNER'
      ? 'Sign in to track PGs and partner earnings'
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
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        {/* Top Bar */}
        <View style={styles.topBar}>
          <TouchableOpacity
            onPress={() =>
              router.canGoBack() ? router.back() : router.replace('/(auth)/welcome')
            }
            activeOpacity={0.75}
            style={styles.backBtn}
          >
            <ArrowLeft size={20} color={COLORS.neutral[900]} />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => router.replace('/(tenant)')}
            activeOpacity={0.75}
            style={styles.browsePill}
          >
            <Text style={styles.browsePillText}>Browse PGs</Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: Math.max(insets.bottom, 24) },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Role Title Section */}
          <View style={styles.headerBlock}>
            <View style={styles.roleBadgeRow}>
              <View style={styles.brandIconCircle}>
                <BrandLogo variant="icon" width={28} height={28} />
              </View>
              <View style={styles.roleChip}>
                <RoleIcon size={13} color={COLORS.primary[700]} />
                <Text style={styles.roleChipText}>
                  {tab === 'manager'
                    ? 'STAFF / MANAGER'
                    : requestedRole === 'OWNER'
                    ? 'PG OWNER'
                    : requestedRole === 'PARTNER'
                    ? 'PARTNER'
                    : requestedRole === 'TENANT'
                    ? 'TENANTS'
                    : 'PGSATHI ACCOUNT'}
                </Text>
              </View>
            </View>

            <Text style={styles.title}>{roleLabel}</Text>
            <Text style={styles.subtitle}>{roleSubtitle}</Text>
          </View>

          {/* Segmented Mode Control */}
          {tab === 'user' ? (
            <View style={styles.segmentContainer}>
              <TouchableOpacity
                onPress={() => {
                  Haptics.selectionAsync();
                  setUserMode('password');
                  setOtpSent(false);
                  setOtp('');
                  clearErrors();
                }}
                activeOpacity={0.85}
                style={[styles.segmentBtn, userMode === 'password' && styles.segmentBtnActive]}
              >
                <Text
                  style={[
                    styles.segmentText,
                    userMode === 'password' && styles.segmentTextActive,
                  ]}
                >
                  Password
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => {
                  Haptics.selectionAsync();
                  setUserMode('otp');
                  setOtpSent(false);
                  setOtp('');
                  clearErrors();
                }}
                activeOpacity={0.85}
                style={[styles.segmentBtn, userMode === 'otp' && styles.segmentBtnActive]}
              >
                <Text
                  style={[styles.segmentText, userMode === 'otp' && styles.segmentTextActive]}
                >
                  Mobile OTP
                </Text>
              </TouchableOpacity>
            </View>
          ) : null}

          {/* Error / Info Alerts */}
          {error ? (
            <View style={styles.errorBox}>
              <View style={styles.errorRow}>
                <AlertCircle size={18} color={COLORS.error} />
                <Text style={styles.errorText}>{error}</Text>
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
                  activeOpacity={0.85}
                  style={styles.errorActionBtn}
                >
                  <Text style={styles.errorActionText}>
                    {requestedRole === 'OWNER'
                      ? 'Register as PG Owner (Free Trial)'
                      : 'Create Free Account with this Number'}
                  </Text>
                  <ArrowRight size={15} color="#ffffff" />
                </TouchableOpacity>
              )}
            </View>
          ) : null}

          {info ? (
            <View style={styles.infoBox}>
              <CheckCircle2 size={18} color="#059669" />
              <Text style={styles.infoText}>{info}</Text>
            </View>
          ) : null}

          {/* Form Body */}
          {tab === 'user' ? (
            <View style={styles.formSection}>
              {/* Phone Number */}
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
                    <Phone size={13} color={COLORS.primary[700]} />
                    <Text style={styles.countryCode}>+91</Text>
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
                    style={styles.textInput}
                    placeholder="10-digit mobile number"
                    placeholderTextColor={COLORS.neutral[400]}
                  />
                  {phone.length === 10 && <CheckCircle2 size={18} color={COLORS.success} />}
                </View>
              </View>

              {userMode === 'password' ? (
                <View style={styles.fieldGroup}>
                  <View style={styles.labelRow}>
                    <Text style={styles.fieldLabel}>Password</Text>
                    <TouchableOpacity
                      onPress={() => router.push('/(auth)/forgot-password')}
                      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    >
                      <Text style={styles.forgotLink}>Forgot password?</Text>
                    </TouchableOpacity>
                  </View>

                  <View
                    style={[
                      styles.inputRow,
                      focusedField === 'password' ? styles.inputFocused : styles.inputIdle,
                    ]}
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
                      style={[styles.textInput, { marginLeft: 10 }]}
                      placeholder="Enter your password"
                      placeholderTextColor={COLORS.neutral[400]}
                    />
                    <TouchableOpacity
                      onPress={() => setShowPass(!showPass)}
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
              ) : (
                otpSent && (
                  <View style={styles.fieldGroup}>
                    <View style={styles.labelRow}>
                      <Text style={styles.fieldLabel}>6-Digit OTP</Text>
                      <TouchableOpacity
                        onPress={() => {
                          setOtpSent(false);
                          setOtp('');
                        }}
                      >
                        <Text style={styles.forgotLink}>Change number</Text>
                      </TouchableOpacity>
                    </View>
                    <View
                      style={[
                        styles.inputRow,
                        focusedField === 'otp' ? styles.inputFocused : styles.inputIdle,
                      ]}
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
                        style={[styles.textInput, { marginLeft: 10, letterSpacing: 6, fontSize: 18 }]}
                        placeholder="000000"
                        placeholderTextColor={COLORS.neutral[400]}
                      />
                    </View>
                  </View>
                )
              )}

              {/* Primary CTA Button */}
              <TouchableOpacity
                onPress={handleUserLogin}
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
                      {userMode === 'password'
                        ? 'Sign In'
                        : otpSent
                        ? 'Verify OTP & Sign In'
                        : 'Send 6-Digit OTP'}
                    </Text>
                    <ArrowRight size={18} color="#ffffff" />
                  </>
                )}
              </TouchableOpacity>

              {/* Register Switch */}
              <View style={styles.switchAccountRow}>
                <Text style={styles.switchMuted}>
                  {requestedRole === 'OWNER'
                    ? 'New PG Owner?'
                    : "Don't have an account?"}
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
                >
                  <Text style={styles.switchAccent}>
                    {requestedRole === 'OWNER' ? 'Register (15-Day Trial)' : 'Create Free Account'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            <View style={styles.formSection}>
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Manager Email</Text>
                <View
                  style={[
                    styles.inputRow,
                    focusedField === 'mgrEmail' ? styles.inputFocused : styles.inputIdle,
                  ]}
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
                    style={[styles.textInput, { marginLeft: 10 }]}
                    placeholder="manager@yourpg.in"
                    placeholderTextColor={COLORS.neutral[400]}
                  />
                </View>
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Password</Text>
                <View
                  style={[
                    styles.inputRow,
                    focusedField === 'mgrPass' ? styles.inputFocused : styles.inputIdle,
                  ]}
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
                    style={[styles.textInput, { marginLeft: 10 }]}
                    placeholder="Enter password"
                    placeholderTextColor={COLORS.neutral[400]}
                  />
                  <TouchableOpacity
                    onPress={() => setShowPass(!showPass)}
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

              <TouchableOpacity
                onPress={handleManagerLogin}
                disabled={loading}
                activeOpacity={0.85}
                style={[
                  styles.primaryBtn,
                  { backgroundColor: loading ? COLORS.neutral[700] : COLORS.neutral[900] },
                  SHADOWS.card,
                ]}
              >
                {loading ? (
                  <ActivityIndicator size="small" color="#ffffff" />
                ) : (
                  <>
                    <Text style={styles.primaryBtnText}>Sign In as Manager</Text>
                    <ArrowRight size={18} color="#ffffff" />
                  </>
                )}
              </TouchableOpacity>
            </View>
          )}

          {/* Bottom Clean Staff/User Toggle */}
          <View style={styles.bottomFooter}>
            <TouchableOpacity
              onPress={() => {
                Haptics.selectionAsync();
                setTab(tab === 'user' ? 'manager' : 'user');
                clearErrors();
              }}
              style={styles.managerTogglePill}
            >
              <ShieldCheck size={14} color={COLORS.neutral[600]} />
              <Text style={styles.managerToggleText}>
                {tab === 'user'
                  ? 'PG Manager / Staff Login →'
                  : 'Back to Owner / Tenant Login →'}
              </Text>
            </TouchableOpacity>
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
    backgroundColor: '#FFFFFF',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 6,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.neutral[100],
    alignItems: 'center',
    justifyContent: 'center',
  },
  browsePill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: COLORS.primary[50],
    borderWidth: 1,
    borderColor: COLORS.primary[100],
  },
  browsePillText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary[700],
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 22,
    paddingTop: 16,
  },
  headerBlock: {
    marginBottom: 24,
  },
  roleBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 14,
  },
  brandIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: COLORS.primary[100],
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.card,
  },
  roleChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: COLORS.primary[50],
    borderWidth: 1,
    borderColor: COLORS.primary[100],
  },
  roleChipText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: COLORS.primary[700],
    letterSpacing: 0.7,
  },
  title: {
    fontSize: 27,
    fontWeight: '900',
    color: COLORS.neutral[900],
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.neutral[500],
    marginTop: 5,
    lineHeight: 20,
  },
  segmentContainer: {
    flexDirection: 'row',
    backgroundColor: COLORS.neutral[100],
    borderRadius: 14,
    padding: 4,
    marginBottom: 20,
  },
  segmentBtn: {
    flex: 1,
    height: 40,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentBtnActive: {
    backgroundColor: '#FFFFFF',
    ...SHADOWS.card,
  },
  segmentText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.neutral[500],
  },
  segmentTextActive: {
    color: COLORS.primary[700],
    fontWeight: '800',
  },
  errorBox: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 14,
    padding: 13,
    marginBottom: 16,
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  errorText: {
    flex: 1,
    fontSize: 12.5,
    fontWeight: '600',
    color: '#B91C1C',
    lineHeight: 17,
  },
  errorActionBtn: {
    marginTop: 10,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#DC2626',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  errorActionText: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
    borderRadius: 14,
    padding: 13,
    marginBottom: 16,
  },
  infoText: {
    flex: 1,
    fontSize: 12.5,
    fontWeight: '600',
    color: '#065F46',
  },
  formSection: {
    flex: 1,
  },
  fieldGroup: {
    marginBottom: 18,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 7,
  },
  fieldLabel: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.neutral[700],
    marginBottom: 7,
  },
  counterText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: COLORS.neutral[400],
  },
  forgotLink: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary[600],
  },
  inputRow: {
    height: 54,
    borderRadius: 14,
    borderWidth: 1.5,
    paddingHorizontal: 14,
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
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    marginRight: 10,
    gap: 4,
  },
  countryCode: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.neutral[800],
  },
  textInput: {
    flex: 1,
    height: '100%',
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.neutral[900],
    paddingVertical: 0,
    textAlignVertical: 'center',
    includeFontPadding: false,
  },
  primaryBtn: {
    width: '100%',
    height: 54,
    minHeight: 54,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    gap: 8,
    marginTop: 6,
  },
  primaryBtnText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  switchAccountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 20,
  },
  switchMuted: {
    fontSize: 13.5,
    fontWeight: '500',
    color: COLORS.neutral[500],
  },
  switchAccent: {
    fontSize: 13.5,
    fontWeight: '800',
    color: COLORS.primary[600],
  },
  bottomFooter: {
    marginTop: 28,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: COLORS.neutral[100],
    alignItems: 'center',
  },
  managerTogglePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 12,
    backgroundColor: COLORS.neutral[100],
  },
  managerToggleText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.neutral[700],
  },
});
