import React, { useState } from 'react';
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
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
  AlertTriangle,
  Lock,
  KeyRound,
  CheckCircle2,
} from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { api, extractErrorMessage } from '../../src/services/api';
import { BrandLogo } from '../../src/components';
import { COLORS, SHADOWS } from '../../src/theme/tokens';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [step, setStep] = useState<'send' | 'verify' | 'done'>('send');
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSendOtp = async () => {
    if (phone.length !== 10) return setError('Please enter a valid 10-digit mobile number');
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/auth/forgot-password/send-otp', { phone });
      if (res.data.success) {
        setStep('verify');
      }
    } catch (err: any) {
      setError(extractErrorMessage(err, 'Failed to send OTP'));
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async () => {
    if (otp.length !== 6) return setError('Please enter the 6-digit OTP');
    if (newPassword.length < 6) return setError('New password must be at least 6 characters');
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/auth/forgot-password/reset', {
        phone,
        otp,
        newPassword,
      });
      if (res.data.success) {
        setStep('done');
      }
    } catch (err: any) {
      setError(extractErrorMessage(err, 'Failed to reset password'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <View style={styles.topBar}>
          <TouchableOpacity
            onPress={() =>
              router.canGoBack() ? router.back() : router.replace('/(auth)/login')
            }
            activeOpacity={0.75}
            style={styles.backBtn}
          >
            <ArrowLeft size={20} color={COLORS.neutral[900]} />
          </TouchableOpacity>
          {step !== 'done' && (
            <View style={styles.stepPill}>
              <Text style={styles.stepPillText}>
                {step === 'send' ? 'STEP 1 OF 2' : 'STEP 2 OF 2'}
              </Text>
            </View>
          )}
        </View>

        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: Math.max(insets.bottom, 20) },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.brandHero}>
            <BrandLogo variant="horizontal" width={160} height={44} />
          </View>

          <View style={[styles.formCard, SHADOWS.card]}>
            <View style={styles.headerBlock}>
              <Text style={styles.title}>Reset Password</Text>
              <Text style={styles.subtitle}>
                {step === 'send'
                  ? 'Enter your registered phone number to receive a 6-digit OTP.'
                  : step === 'verify'
                  ? `Enter the 6-digit OTP sent to +91 ${phone} and set a new password.`
                  : 'Your password has been updated successfully.'}
              </Text>
            </View>

          {error ? (
            <View style={styles.errorBox}>
              <AlertTriangle size={17} color={COLORS.error} />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          {step === 'done' ? (
            <View style={styles.doneCard}>
              <View style={styles.doneIconCircle}>
                <ShieldCheck size={38} color={COLORS.success} />
              </View>
              <Text style={styles.doneTitle}>Password Updated</Text>
              <Text style={styles.doneSub}>
                You can now sign in with your new password.
              </Text>
              <TouchableOpacity
                onPress={() => router.replace('/(auth)/login')}
                activeOpacity={0.85}
                style={[styles.primaryBtn, { backgroundColor: COLORS.primary[600] }, SHADOWS.elevated]}
              >
                <Text style={styles.primaryBtnText}>Back to Sign In</Text>
                <ArrowRight size={18} color="#ffffff" />
              </TouchableOpacity>
            </View>
          ) : step === 'send' ? (
            <View>
              <View style={styles.fieldGroup}>
                <View style={styles.labelRow}>
                  <Text style={styles.fieldLabel}>Registered Mobile Number</Text>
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
                    returnKeyType="done"
                    value={phone}
                    onFocus={() => setFocusedField('phone')}
                    onBlur={() => setFocusedField(null)}
                    onSubmitEditing={handleSendOtp}
                    onChangeText={(t) => setPhone(t.replace(/\D/g, ''))}
                    style={styles.textInput}
                    placeholder="10-digit mobile number"
                    placeholderTextColor={COLORS.neutral[400]}
                  />
                  {phone.length === 10 && <CheckCircle2 size={18} color={COLORS.success} />}
                </View>
              </View>

              <TouchableOpacity
                onPress={handleSendOtp}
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
                    <Text style={styles.primaryBtnText}>Send Reset OTP</Text>
                    <ArrowRight size={18} color="#ffffff" />
                  </>
                )}
              </TouchableOpacity>
            </View>
          ) : (
            <View>
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>6-Digit OTP</Text>
                <View
                  style={[
                    styles.inputRow,
                    focusedField === 'otp' ? styles.inputFocused : styles.inputIdle,
                  ]}
                >
                  <KeyRound size={17} color={COLORS.neutral[500]} />
                  <TextInput
                    keyboardType="number-pad"
                    maxLength={6}
                    value={otp}
                    onFocus={() => setFocusedField('otp')}
                    onBlur={() => setFocusedField(null)}
                    onChangeText={(t) => setOtp(t.replace(/\D/g, ''))}
                    style={[styles.textInput, { marginLeft: 10, letterSpacing: 6, fontSize: 18 }]}
                    placeholder="000000"
                    placeholderTextColor={COLORS.neutral[400]}
                  />
                </View>
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>New Password (min 6 chars)</Text>
                <View
                  style={[
                    styles.inputRow,
                    focusedField === 'newPass' ? styles.inputFocused : styles.inputIdle,
                  ]}
                >
                  <Lock size={17} color={COLORS.neutral[500]} />
                  <TextInput
                    secureTextEntry
                    value={newPassword}
                    onFocus={() => setFocusedField('newPass')}
                    onBlur={() => setFocusedField(null)}
                    onSubmitEditing={handleResetPassword}
                    onChangeText={setNewPassword}
                    style={[styles.textInput, { marginLeft: 10 }]}
                    placeholder="Minimum 6 characters"
                    placeholderTextColor={COLORS.neutral[400]}
                  />
                </View>
              </View>

              <TouchableOpacity
                onPress={handleResetPassword}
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
                <Text style={styles.primaryBtnText}>Update Password</Text>
                    <ArrowRight size={18} color="#ffffff" />
                  </>
                )}
              </TouchableOpacity>
            </View>
          )}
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
  stepPill: {
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: COLORS.primary[200],
  },
  stepPillText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: COLORS.primary[700],
    letterSpacing: 0.5,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 18,
    justifyContent: 'center',
  },
  brandHero: {
    alignItems: 'center',
    marginBottom: 14,
  },
  formCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.neutral[200],
  },
  headerBlock: {
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 21,
    fontWeight: '800',
    color: COLORS.neutral[900],
    letterSpacing: -0.3,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 12.5,
    fontWeight: '500',
    color: COLORS.neutral[500],
    marginTop: 4,
    textAlign: 'center',
    lineHeight: 17,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 12,
    padding: 11,
    marginBottom: 14,
  },
  errorText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '600',
    color: '#B91C1C',
  },
  doneCard: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  doneIconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  doneTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: COLORS.neutral[900],
    marginBottom: 4,
  },
  doneSub: {
    fontSize: 13,
    color: COLORS.neutral[500],
    marginBottom: 20,
    textAlign: 'center',
  },
  fieldGroup: {
    marginBottom: 14,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 5,
  },
  fieldLabel: {
    fontSize: 11.5,
    fontWeight: '700',
    color: COLORS.neutral[700],
    marginBottom: 5,
  },
  counterText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.neutral[400],
  },
  inputRow: {
    height: 46,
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
    paddingVertical: 4,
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
    marginTop: 4,
  },
  primaryBtnText: {
    fontSize: 14.5,
    fontWeight: '800',
    color: '#FFFFFF',
  },
});
